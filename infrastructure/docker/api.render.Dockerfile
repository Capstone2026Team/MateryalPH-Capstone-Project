FROM php:8.4-fpm-alpine AS api-build

RUN apk upgrade --no-cache \
    && apk add --no-cache \
        autoconf \
        curl \
        g++ \
        icu-dev \
        clamav \
        clamav-libunrar \
        ffmpeg \
        font-liberation \
        libpng-dev \
        libjpeg-turbo-dev \
        libwebp-dev \
        libzip-dev \
        linux-headers \
        make \
        nginx \
        oniguruma-dev \
        libpq-dev \
        supervisor \
        tesseract-ocr \
        tesseract-ocr-data-eng \
        tesseract-ocr-data-osd \
        poppler-utils \
        tini \
    && docker-php-ext-configure gd --with-jpeg --with-webp \
    && docker-php-ext-install bcmath gd intl mbstring opcache pcntl pdo_pgsql zip

COPY infrastructure/docker/install-phpredis.sh /usr/local/bin/install-phpredis
RUN sh /usr/local/bin/install-phpredis \
    && apk del autoconf g++ linux-headers make

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY infrastructure/docker/uploads.ini /usr/local/etc/php/conf.d/uploads.ini

WORKDIR /app/services/api

COPY services/api/composer.json services/api/composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist --no-scripts --no-autoloader

COPY services/api ./
COPY infrastructure/docker/render-start.sh /usr/local/bin/render-start
COPY infrastructure/docker/staging-release.php /app/infrastructure/staging-release.php
COPY infrastructure/docker/prepare-render-nginx.php /app/infrastructure/prepare-nginx.php
COPY infrastructure/docker/render-nginx.conf /app/infrastructure/nginx.conf
COPY infrastructure/docker/render-supervisord.conf /app/infrastructure/supervisord.conf
COPY infrastructure/docker/render-freshclam.conf /app/infrastructure/freshclam.conf
COPY infrastructure/docker/vps-clamd.conf /app/infrastructure/clamd.conf
COPY infrastructure/docker/vps-clamav-health.php /app/infrastructure/clamav-health.php
COPY infrastructure/docker/render-php-fpm.conf /usr/local/etc/php-fpm.d/zz-render.conf
COPY infrastructure/docker/vps-php-fpm.conf /app/infrastructure/vps-php-fpm.conf
COPY scripts/deployment/vps-transfer.php /app/infrastructure/vps-transfer.php

RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache /var/lib/clamav /tmp/nginx \
    && composer dump-autoload --no-dev --optimize --no-scripts \
    && php artisan package:discover --ansi \
    && adduser -D -u 10001 app \
    && chmod +x /usr/local/bin/render-start \
    && chown -R app:app storage bootstrap/cache /var/lib/clamav /tmp/nginx /app/infrastructure/nginx.conf

FROM api-build AS api-runtime
# Refresh this final stage on every release without recompiling PHP extensions.
# Supervisor requires Python; fail closed if the CVE-2026-115557 fix is unavailable.
RUN apk upgrade --no-cache \
    && apk add --no-cache 'python3>=3.14.10-r0'

USER app

# Parse both scanner configurations before accepting an image; this uses no network or signatures.
RUN clamd --config-file=/app/infrastructure/clamd.conf --version \
    && freshclam --config-file=/app/infrastructure/freshclam.conf --version

ENV PORT=10000
ENV RUN_FRESHCLAM=false

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["/usr/local/bin/render-start", "api"]
