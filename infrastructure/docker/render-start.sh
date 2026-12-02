#!/bin/sh
# Free preview: the API supervises HTTP, queue and scheduler. Reverb runs separately on
# Render/VPS and inside this container on Railway (RUN_REVERB=true).
set -eu

cd /app/services/api

# Keep Render's supervised preview by default; VPS roles run independently.
export RUN_QUEUE="${RUN_QUEUE:-true}"
export RUN_SCHEDULER="${RUN_SCHEDULER:-true}"
export RUN_REVERB="${RUN_REVERB:-false}"
export DEPLOYMENT_STANDBY="${DEPLOYMENT_STANDBY:-false}"
export PHP_FPM_CONFIG=/usr/local/etc/php-fpm.conf
if [ "${VPS_RUNTIME:-false}" = true ]; then
    export PHP_FPM_CONFIG=/app/infrastructure/vps-php-fpm.conf
fi
for value in "$RUN_QUEUE" "$RUN_SCHEDULER" "$RUN_REVERB" "$DEPLOYMENT_STANDBY"; do
    case "$value" in true|false) ;; *) echo 'Runtime switches must be true or false.' >&2; exit 1 ;; esac
done
if [ "$DEPLOYMENT_STANDBY" = true ]; then
    export RUN_QUEUE=false RUN_SCHEDULER=false RUN_REVERB=false
fi

# The supervised worker follows Laravel's configured connection (Redis on Render/VPS,
# database on Railway). Database polling backs off further to limit idle queries.
export QUEUE_WORKER_CONNECTION="${QUEUE_CONNECTION:-database}"
case "$QUEUE_WORKER_CONNECTION" in
    ''|*[!a-z_]*) echo 'Invalid QUEUE_CONNECTION.' >&2; exit 1 ;;
    database) export QUEUE_WORKER_SLEEP=5 ;;
    *) export QUEUE_WORKER_SLEEP=2 ;;
esac

# Render's generateValue produces a base64-encoded 256-bit key. Laravel needs its prefix.
if [ -n "${APP_KEY:-}" ]; then
    case "$APP_KEY" in
        base64:*) ;;
        ???????????????????????????????????????????=) export APP_KEY="base64:$APP_KEY" ;;
    esac
fi

# Only public deployment addresses are derived here; provider credentials stay in Render secrets.
if [ -n "${RENDER_EXTERNAL_URL:-}" ] && [ -z "${APP_URL:-}" ]; then
    export APP_URL="$RENDER_EXTERNAL_URL"
fi
if [ -n "${RAILWAY_PUBLIC_DOMAIN:-}" ]; then
    case "$RAILWAY_PUBLIC_DOMAIN" in
        *[!a-zA-Z0-9.-]*) echo 'Invalid Railway public domain.' >&2; exit 1 ;;
    esac
    if [ -z "${APP_URL:-}" ]; then
        export APP_URL="https://$RAILWAY_PUBLIC_DOMAIN"
    fi
fi
# Colocated Reverb: Laravel publishes over loopback and clients use the API's public host on 443.
if [ "$RUN_REVERB" = true ]; then
    export REVERB_SERVER_HOST=127.0.0.1 REVERB_SERVER_PORT=8080
    export REVERB_HOST=127.0.0.1 REVERB_PORT=8080 REVERB_SCHEME=http
    export REVERB_PUBLIC_HOST="${REVERB_PUBLIC_HOST:-${RAILWAY_PUBLIC_DOMAIN:-}}"
    export REVERB_PUBLIC_PORT=443 REVERB_PUBLIC_SCHEME=https
fi
if [ -n "${FRONTEND_VENDOR_HOST:-}" ] && [ -n "${FRONTEND_ADMIN_HOST:-}" ]; then
    case "$FRONTEND_VENDOR_HOST$FRONTEND_ADMIN_HOST" in
        *[!a-zA-Z0-9.-]*) echo 'Invalid portal hostname.' >&2; exit 1 ;;
    esac
    export FRONTEND_VENDOR_URL="https://$FRONTEND_VENDOR_HOST"
    export FRONTEND_ADMIN_URL="https://$FRONTEND_ADMIN_HOST"
    export CORS_ALLOWED_ORIGINS="$FRONTEND_VENDOR_URL,$FRONTEND_ADMIN_URL"
    export REVERB_ALLOWED_ORIGINS="$FRONTEND_VENDOR_HOST,$FRONTEND_ADMIN_HOST"
    export RECAPTCHA_VENDOR_WEB_ALLOWED_HOSTNAMES="$FRONTEND_VENDOR_HOST"
    export RECAPTCHA_ADMIN_WEB_ALLOWED_HOSTNAMES="$FRONTEND_ADMIN_HOST"
    export GOOGLE_OIDC_REDIRECT_URI="$FRONTEND_VENDOR_URL/api/v1/auth/google/callback"
fi

role="${MATERYALPH_SERVICE_ROLE:-${1:-api}}"
if [ "$#" -gt 0 ]; then
    shift
fi

if [ "$DEPLOYMENT_STANDBY" = true ]; then
    case "$role" in worker|scheduler|scheduler-loop|release) echo 'Standby cannot execute background work or releases.' >&2; exit 1 ;; esac
fi

if [ "$role" = api ] && [ "${FREE_STAGING_PREVIEW:-false}" = true ] && [ "$DEPLOYMENT_STANDBY" = false ]; then
    # Free compute has no pre-deploy command. Only this role releases before supervised jobs start.
    php /app/infrastructure/staging-release.php
fi

case "$role" in
    release)
        exec php /app/infrastructure/staging-release.php
        ;;
    api|worker|reverb|scheduler|scheduler-loop)
        echo 'Render startup: caching configuration.'
        php artisan config:cache
        echo 'Render startup: caching routes.'
        php artisan route:cache
        echo 'Render startup: caching events.'
        php artisan event:cache
        ;;
    *)
        exec "$role" "$@"
        ;;
esac

case "$role" in
    api)
        case "${PORT:-10000}" in
            ''|*[!0-9]*) echo 'PORT must be a numeric TCP port.' >&2; exit 1 ;;
        esac
        if [ "$RUN_REVERB" = true ] && { [ -z "$REVERB_PUBLIC_HOST" ] || [ "${PORT:-10000}" = 8080 ]; }; then
            echo 'Colocated Reverb needs a public host and an HTTP PORT other than its loopback 8080.' >&2
            exit 1
        fi
        mkdir -p /tmp/nginx
        php /app/infrastructure/prepare-nginx.php
        sed "s/listen 10000;/listen ${PORT:-10000};/" /app/infrastructure/nginx.conf > /tmp/nginx/nginx.conf
        exec supervisord -c /app/infrastructure/supervisord.conf
        ;;
    worker)
        # Finish within Free compute's default shutdown window; Redis retries after 120 seconds.
        exec php artisan queue:work redis --queue=default --sleep=2 --tries=3 --timeout=20 --memory=128 --no-interaction
        ;;
    reverb)
        exec php artisan reverb:start --host=0.0.0.0 --port="${PORT:-10000}" --no-interaction
        ;;
    scheduler)
        exec php artisan schedule:run --no-interaction
        ;;
    scheduler-loop)
        exec php artisan schedule:work --no-interaction
        ;;
esac
