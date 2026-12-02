# Railway, Vercel and Supabase staging runbook

Decision record: [ADR 0004](../adr/0004-vercel-railway-supabase-staging.md). Plan and status: [vercel-railway-free-plan.md](vercel-railway-free-plan.md).

## Resources

| Resource | Identifier | Notes |
| --- | --- | --- |
| Railway project | `materyalph-staging` (`de52d11f-61dd-460c-8551-b645a3557e8e`) | Personal workspace, Trial plan |
| Railway environment | `staging` (`2d7afa3c-3385-4a62-8429-49c09ce469f7`) | PR environments off |
| Railway service | `materyalph-api` (`fc57e7b0-6b0a-425c-9aff-72a3e609a620`) | One replica, Singapore |
| API host | `https://materyalph-api-staging.up.railway.app` | Domain targets container port **10000** |
| Supabase project | `materyalph-staging` (ref `oncjqrxehtxaodsgdpqv`) | Capstone2026Team's Org, Free, `ap-southeast-1`, Postgres 17.12 |
| Vercel projects | `materyalph-vendor`, `materyalph-admin` | Hobby; root directories `apps/vendor-web`, `apps/admin-web` |

## Railway service settings (applied 2026-12-02)

- **Build:** Dockerfile `infrastructure/docker/api.render.Dockerfile`. The image CMD runs `render-start api`.
- **Pre-deploy:** `/usr/local/bin/render-start release` (guarded migrations), 600 s timeout. `FREE_STAGING_PREVIEW` stays `false`, so containers never migrate on boot.
- **Health:** `/up` (FPM ping pool), 300 s timeout.
- **Restarts and scaling:** restart `ON_FAILURE` ×5, app sleeping off, limits 1 vCPU / 1 GB (Trial ceiling).
- **Source:** GitHub `Capstone2026Team/MateryalPH-Capstone-Project`. Connect it only after the deploy commit has passed CI, with automatic deploys off.

Railway deprecated `railway.json` for new services, so these settings live on the service and in this file.

## Railway variables

Enter values only in the Railway dashboard. Never put them in chat, logs or tracked files.

**Fixed values**

```
APP_ENV=staging  APP_DEBUG=false  APP_TIMEZONE=UTC  BUSINESS_TIMEZONE=Asia/Manila
PORT=10000  RUN_REVERB=true  RUN_QUEUE=true  RUN_SCHEDULER=true  FREE_STAGING_PREVIEW=false
LOG_CHANNEL=stderr  LOG_LEVEL=warning  LOG_REDACT_SENSITIVE=true  TRUSTED_PROXIES=*  HASH_DRIVER=argon2id
DB_CONNECTION=pgsql  DB_PORT=5432  DB_SSLMODE=require
CACHE_STORE=database  SESSION_DRIVER=database  QUEUE_CONNECTION=database  BROADCAST_CONNECTION=reverb
SESSION_SECURE_COOKIE=true  SESSION_SAME_SITE=lax  COOKIE_SECURE=true  COOKIE_SAME_SITE=lax  SESSION_DOMAIN=
FINANCE_MODE=TEST  XENDIT_MODE=TEST  LIVE_COMMERCE_ENABLED=false  PAYMENT_GATEWAY=xendit  PLATFORM_TAX_PROFILE=NON_VAT
FILESYSTEM_DISK=s3  VENDOR_PRIVATE_DISK=s3  AWS_USE_PATH_STYLE_ENDPOINT=true
SCANNER_DRIVER=bouncer  SCANNER_TIMEOUT_SECONDS=50  RUN_FRESHCLAM=false
MAIL_MAILER=brevo  MAIL_FROM_NAME=MateryalPH Staging  MAIL_TIMEOUT_SECONDS=10
RECAPTCHA_ENABLED=true  NOTIFICATION_PUSH_DRIVER=fcm  WEB_PUSH_APPROVED=false
REVERB_APP_ID=materyalph-staging  IMPORTED_DATA_RECOVERY_ENABLED=true
FRONTEND_BUYER_REDIRECT_URI=materyalph://auth/callback
FRONTEND_VENDOR_HOST=<vendor>.vercel.app  FRONTEND_ADMIN_HOST=<admin>.vercel.app
```

**Secrets carried from the staging identity** (in the private `api.env` draft of the Hostinger set)

- `APP_KEY`, `PASSPORT_PRIVATE_KEY_BASE64`, `PASSPORT_PUBLIC_KEY_BASE64`
- `REVERB_APP_KEY`, `REVERB_APP_SECRET`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET`, `AWS_ENDPOINT`
- `CLOUDINARY_*`, `BOUNCER_API_KEY`, `MAIL_FROM_ADDRESS`
- `RECAPTCHA_*` (project, Enterprise API key, two site keys)
- `GOOGLE_OIDC_CLIENT_ID`, `GOOGLE_OIDC_CLIENT_SECRET`, `GOOGLE_MAPS_SERVER_API_KEY`
- `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_VERIFICATION_TOKEN`
- `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_JSON_BASE64`
- `PRIVACY_CONTACT_EMAIL`, `MAIL_DELIVERY_NOT_BEFORE`, `OUTBOX_DELIVERY_NOT_BEFORE`

**New secrets**

- `BREVO_API_KEY`: a Brevo **API** key. This is not the SMTP key.
- `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`: the Supabase **session pooler** (port 5432, user `postgres.<ref>`). Do not use the transaction pooler on port 6543.

**Derived by the start script** (do not set): `APP_URL`, CORS, reCAPTCHA hostnames, the OIDC redirect URI, Reverb origins, and the Reverb loopback and public host/port.

## Supabase

- **API access revoked:** done 2026-12-02. `anon` and `authenticated` have no table, sequence or function privileges in `public`, and the default privileges for objects created by `postgres` grant only `postgres` and `service_role`.
- **Data API:** still to be switched off by the owner in the dashboard (**Project Settings → Data API**). Do not use Supabase Auth or Storage.
- **Restore:** run `pg_restore --no-owner --no-privileges` through the session pooler. Every object in the archive is owned by the VPS role `materyalph_app`. The archive creates postgis and pg_trgm, and skips pgcrypto, which already exists.

## Vercel portals

- **Configuration:** each portal's `vercel.json` sets the build command (`scripts/deployment/build-portal.sh`), the output directory `dist`, the `/api/v1/*` rewrite to the Railway host, the SPA fallback and the security headers.
- **Project settings:** Node 24, "Include files outside the root directory" **on** (the build uses `packages/`).
- **Environment variables:**
  - `VITE_APP_ENV=staging`
  - `VITE_API_BASE_URL=/api/v1`
  - `VITE_API_READ_TIMEOUT_MS=90000`
  - `VITE_FIREBASE_PUSH_ENABLED=false`
  - `VITE_RECAPTCHA_SITE_KEY`
  - `VITE_GOOGLE_MAPS_BROWSER_KEY`
- **Proxy limit:** Vercel allows 120 seconds to first byte on proxied requests. Measure a portal document upload before acceptance.

## Data restore (done 2026-12-02)

1. Created `postgis` and `pg_trgm` in `public`; `pgcrypto` stays in Supabase's `extensions` schema. The archive's types are `public.geography`.
2. Ran `pg_restore --no-owner --no-privileges --single-transaction --exit-on-error` through the session pooler, using a TOC list without the three `EXTENSION` entries and without the empty `spatial_ref_sys` data entry. It took about 3 minutes.
3. Ran `RECOVERY_TARGET_PROFILE=supabase php /app/infrastructure/vps-transfer.php restore /recovery` in the committed API image, with the staging variables. Result: `verified: true`. All 296 table counts matched the 2026-11-12 manifest, the 271 private objects matched their checksums in B2, and every encrypted column decrypted with the staging `APP_KEY`.
4. Ran `render-start release` (the guarded release) locally against Supabase. The 8 migrations from 2026-11-18 to 2026-11-30 applied cleanly on Postgres 17.12.
5. Set `OUTBOX_DELIVERY_NOT_BEFORE` and `MAIL_DELIVERY_NOT_BEFORE` to the recovery manifest's values (`2026-10-26T02:35:30.047933Z` and `2026-10-26T02:35:31Z`), not to an older draft's. The first deploy used the 22 October draft values, so 161 events imported on 24–25 October became eligible. They are encrypted with the development key, which never leaves the workstation, so they failed with `The MAC is invalid`. With the manifest values, 0 imported events are eligible and the queued jobs completed as skipped.
6. After the restore, no application table grants anything to `anon`/`authenticated`. The only such grants are on PostGIS's own catalogs (`spatial_ref_sys`, `geometry_columns`, `geography_columns`).

## Deploying the API

Railway's GitHub app could not list the repository for the owner's Railway login, so deployments use the Railway CLI from a clean export of an accepted commit. **Never deploy from the working folder**, which holds `.tmp/` secrets.

```sh
git archive <commit> services/api infrastructure scripts/deployment .dockerignore | tar -x -C <export>
cp <export>/.dockerignore <export>/.railwayignore
cd <export>
railway link --project de52d11f-61dd-460c-8551-b645a3557e8e --environment 2d7afa3c-3385-4a62-8429-49c09ce469f7 --service fc57e7b0-6b0a-425c-9aff-72a3e609a620
railway up --detach -m "Deploy <commit>"
```

The portals deploy with `vercel deploy --prod --archive=tgz` from an export of `apps/vendor-web`, `apps/admin-web`, `packages` and `scripts/deployment/build-portal.sh`. Vercel Hobby rejects uploads of more than 5,000 individual files per day.

## Smoke checks after each deploy

1. `GET` and `HEAD` `/up` return 200 `ok`. `GET /api/v1/health` returns the JSON envelope.
2. Protected routes return JSON 401 `UNAUTHENTICATED`, both directly and through each portal.
3. The portal CSRF cookie is `Secure`, `HttpOnly` where required, and host-only.
4. The WebSocket handshake on `wss://materyalph-api-staging.up.railway.app/app/<key>` succeeds from each portal origin.
5. Logs show `schedule:work` ticking and the database queue processing a job.
6. Railway memory stays below about 400 MB. Record it in the plan file.
