# Vercel + Railway + Supabase staging — final deployment plan

Status: **approved by the owner for implementation (2026-12-02); not yet deployed.** It replaces the terminated Hostinger VPS and the expired Render preview as the staging target. `render.yaml`, `compose.vps.yaml` and their runbooks stay in the repository as history and fallback. Step 1 records this hosting change as ADR 0004, because `AGENTS.md` fixes the deployment stack.

## 1. Decisions

| # | Decision | Choice |
| --- | --- | --- |
| D1 | Railway plan | **Trial** ($5 or 30 days, expires about **2027-01-01**). Then Free ($1/month) unless upgraded to Hobby. No upgrade is approved. |
| D2 | Database | **Supabase Free**, Singapore, in the existing "Capstone2026Team's Org" (free plan) |
| D3 | Queue | A **resident queue worker** in the API container |
| D4 | Realtime | **Reverb inside the API container** behind nginx; no second Railway service |
| D5 | Data | **Restore the verified 2026-11-12 staging recovery set** (section 3) |
| — | Mobile | Buyer app is distributed as an **APK**, rebuilt against the Railway API URL |

## 2. Target architecture

```
Buyer APK ───────────────────────────────► Railway  materyalph-api  (Singapore, ONE service)
Vendor  ─► Vercel static  ─ /api/v1/* rewrite ─►  nginx :$PORT
Admin   ─► Vercel static  ─ /api/v1/* rewrite ─►   ├─ php-fpm (Laravel API, 2 workers)
Portals/Buyer ─ wss://<api>/app ─────────────────►   ├─ Reverb 127.0.0.1:8080 (/app, /apps)
                                                     ├─ queue:work (database driver)
                                                     └─ schedule:work
                                                            │
     Supabase Postgres (PostGIS, pg_trgm, pgcrypto) ◄───────┤ session pooler, IPv4, TLS
     Backblaze B2 private bucket (existing) ◄───────────────┤
     Cloudinary public media (existing) ◄───────────────────┤
     Bouncer malware scanning (existing adapter) ◄──────────┤
     Brevo HTTPS mail API (new transport) ◄─────────────────┘
```

| Resource | Provider / plan | Name |
| --- | --- | --- |
| API + worker + scheduler + Reverb | Railway Trial → Free | project `materyalph-staging`, service `materyalph-api` |
| Database | Supabase Free | project `materyalph-staging`, region `ap-southeast-1` |
| Vendor portal | Vercel Hobby | project `materyalph-vendor` |
| Admin portal | Vercel Hobby | project `materyalph-admin` |
| Private files, mail, scanning, media, maps, OAuth, reCAPTCHA, Xendit TEST, FCM | Existing accounts | unchanged |

No Redis, no Railway database, no Railway volume, and no second Railway service.

## 3. Data recovery (D5 result)

Checked on 2026-12-02 without printing any secret:

- The **offsite restic repository** (Backblaze B2) has 11 snapshots from the VPS. The newest is **2026-11-12 00:34 UTC**. No later backup exists, so data written on the VPS after that time is lost.
- The matching local recovery bundle is `.tmp/hostinger-deployment/private-draft/wallet-recovery-20261123/recovery/bundle-xxp8El87`:
  - Source `staging`, commit `3d25bad4`, Postgres 16.
  - Database about 191 MB, which fits the Supabase Free 500 MB limit with about 300 MB headroom.
  - Database checksum ✅. 271/271 file objects present and uncorrupted ✅.
  - Extensions: postgis 3.5.2, pg_trgm, pgcrypto.
- The saved staging `APP_KEY` in `.tmp/hostinger-deployment/private-draft/api.env` **matches the bundle's key hash** ✅. The Passport pair matches `.tmp/staging-deployment/passport.env` ✅. The Reverb identity is consistent ✅.
  - The local development `.env` key does **not** match. Never use it for staging.
- Eight additive migrations were added after `3d25bad4` (2026-11-18 to 2026-11-30). The release step applies them after the restore.

The restore must go through the existing `vps-transfer.php` restore path, which checks hashes, object counts, encrypted-history readability and the key match. It runs as a one-off operator container pointed at Supabase. Do not use a hand-run `pg_restore` that skips those checks.

## 4. Code and configuration changes (one reviewed slice)

1. **`infrastructure/docker/api.railway.Dockerfile`**: based on the Render image, with these changes:
   - Without `clamav*`. Keep tesseract and poppler (OCR evidence) and check whether ffmpeg is still used.
   - opcache settings: `memory_consumption=64`, `jit=off`, `validate_timestamps=0`.
2. **Start script**:
   - Use Railway's variables: `RAILWAY_PUBLIC_DOMAIN` → `APP_URL`.
   - Explicit `FRONTEND_VENDOR_HOST` and `FRONTEND_ADMIN_HOST` (`*.vercel.app`) keep deriving CORS, the reCAPTCHA hostnames, the OIDC callback and the Reverb origins. Exact hosts, no wildcards.
   - New role `railway`: supervisord with php-fpm, nginx, queue, scheduler and Reverb.
3. **Supervisor and nginx**:
   - Reverb program on `127.0.0.1:8080`; nginx proxies `/app` and `/apps` WebSocket upgrades.
   - Queue: `queue:work database --sleep=5 --tries=3 --timeout=20 --memory=96 --max-time=3600`.
   - Keep the `/up` FPM ping pool.
4. **Scheduler**: one grouped command runs the existing every-minute sweeps in a single PHP process. Each sweep keeps its `withoutOverlapping` mutex. **Frequencies do not change.**
5. **Mail**: add a Brevo HTTPS API transport (`symfony/brevo-mailer`). Railway blocks outbound SMTP on Trial, Free and Hobby. Add a mailer test with a fake transport.
6. **`railway.json`**:
   - Dockerfile build, `preDeployCommand` = guarded release (`staging-release.php`), `healthcheckPath=/up`, region Singapore, 1 replica, restart on failure.
   - Release no longer runs on every boot.
7. **`apps/vendor-web/vercel.json`, `apps/admin-web/vercel.json`**:
   - Rewrite `/api/v1/:path*` → `https://<api>.up.railway.app/api/v1/:path*`, plus the SPA fallback.
   - Headers: `nosniff`, `Referrer-Policy`, and `/api/*` `private, no-store`.
   - Build with `scripts/deployment/build-portal.sh`.
8. **Free-staging driver choice** (environment only): `CACHE_STORE`, `SESSION_DRIVER` and `QUEUE_CONNECTION` = `database`. The tables `cache`, `cache_locks`, `sessions`, `jobs` and `failed_jobs` already exist.
9. **Docs**:
   - ADR `docs/adr/0004-vercel-railway-supabase-staging.md`.
   - New runbook `docs/deployment/railway-vercel-staging.md`.
   - Update the staging-target line in `AGENTS.md`.
   - CI: add `railway.json` and `vercel.json` validation; keep the existing Render and VPS checks.
10. **Tests**:
    - Start-script tests: hosts, invalid values, role switch.
    - Runtime container test (as `test-render-runtime.py`): `/up` while workers are busy, Reverb upgrade through nginx, 512 MiB memory cap.
    - Mailer adapter test and scheduler group test.
    - Full `AGENTS.md` gate list.

## 5. Execution order

**Phase A: build and verify locally (agent)**

1. Implement section 4 on a branch from `staging` and run every gate:
   - Pint, PHPStan, `php artisan test`
   - Both portals: lint, typecheck, test, build
   - `flutter analyze` and `flutter test`
   - OpenAPI validate, `docker compose config`, gitleaks, `git diff --check`
2. Build the Railway image. Run the runtime test with a 512 MiB cap and record the idle memory.
3. The owner reviews the diff and commits it. CI must pass on that commit before any deploy.

**Phase B: database (agent through the Supabase connector, owner confirms the cost prompt)**

4. Create the Supabase project `materyalph-staging` in Singapore. Enable the `postgis`, `pg_trgm` and `pgcrypto` extensions.
5. **Turn off the Supabase Data API** (or remove `public` from its exposed schemas). Every application table is in `public` without RLS, so the auto-generated REST endpoint would otherwise expose them to anyone holding the publishable key. Do not use Supabase Auth or Storage.
6. Restore the recovery set through `vps-transfer.php` from a local operator container:
   - Use Supabase's **session pooler** (port 5432, `sslmode=require`), not the transaction pooler.
   - Then run the release to apply the 8 newer migrations.
   - Check the table counts against the manifest.

**Phase C: API on Railway (agent through the Railway connector)**

7. Create project `materyalph-staging` with one service, `materyalph-api`, in Singapore.
   - Source: the Railway GitHub app on `Capstone2026Team/MateryalPH-Capstone-Project`, branch `staging`, auto-deploy off. An org admin approves the app.
   - Fallback: `railway up` from a clean export of the CI-passed commit, **never from the working folder**, which holds `.tmp/` secrets.
8. Enter variables in the Railway dashboard only (names in section 6), generate the public domain, then deploy.
9. Smoke checks:
   - `/up` and `/api/v1/health`
   - JSON 401 `UNAUTHENTICATED` envelopes
   - CSRF cookie flags
   - WebSocket handshake on `/app`
   - Queue processes a job; scheduler logs every-minute runs

**Phase D: portals on Vercel (needs the Vercel connector working, or the Vercel CLI)**

10. Create `materyalph-vendor` and `materyalph-admin` and set the `VITE_*` public variables.
    - Deploy from a CI-passed commit. Vercel Hobby may refuse Git import of a private organization repo; then use `vercel deploy --prod` from a clean export.
11. Put the assigned `*.vercel.app` hosts into the API's `FRONTEND_VENDOR_HOST` and `FRONTEND_ADMIN_HOST` and redeploy the API.
12. Check portal assets, the same-origin `/api/v1` rewrite, cookie sign-in with MFA, and realtime.

**Phase E: external dashboards (owner, with exact values from the agent)**

13. Google OAuth redirect URI: `https://<vendor>.vercel.app/api/v1/auth/google/callback`.
14. reCAPTCHA Enterprise: one key per exact portal hostname.
15. Maps browser key: both portal origins with `/*`.
16. Xendit **TEST** webhooks: point the existing webhook routes at `https://<api>.up.railway.app` and keep the TEST verification token.
17. Firebase: no change for native push.

**Phase F: Buyer APK**

18. Rebuild with `scripts/deployment/build-buyer-staging.ps1` and API base `https://<api>.up.railway.app/api/v1`. Install it on a device, run the smoke journeys, then distribute.

**Phase G: operate**

19. Watch the Railway usage page and memory for 48 hours and record the real cost per day in the runbook.
20. Set Railway usage alerts.
21. Nightly backup: a GitHub Actions job runs `pg_dump` from Supabase into the existing restic B2 repository (Supabase Free has no downloadable backups).
22. Take a manual backup before every demo.

## 6. Variable names (values only in provider dashboards)

**API (Railway)**

- Carried from the staging identity (`private-draft/api.env`): `APP_KEY`, `PASSPORT_PRIVATE_KEY_BASE64`, `PASSPORT_PUBLIC_KEY_BASE64`, `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET`.
- Supabase: `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT=5432`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSLMODE=require`.
- Drivers: `CACHE_STORE`, `SESSION_DRIVER` and `QUEUE_CONNECTION` = `database`; `BROADCAST_CONNECTION=reverb`.
- Reverb: `REVERB_HOST=127.0.0.1`, `REVERB_PORT=8080`, `REVERB_SCHEME=http`, `REVERB_PUBLIC_HOST=<api domain>`, `REVERB_PUBLIC_PORT=443`, `REVERB_PUBLIC_SCHEME=https`.
- Portals: `FRONTEND_VENDOR_HOST`, `FRONTEND_ADMIN_HOST`, `FRONTEND_BUYER_REDIRECT_URI`.
- Storage: `FILESYSTEM_DISK`, `VENDOR_PRIVATE_DISK`, `AWS_*` (B2).
- Media: `CLOUDINARY_*`.
- Scanning: `SCANNER_DRIVER=bouncer`, `BOUNCER_API_KEY`, `SCANNER_TIMEOUT_SECONDS`.
- Mail: `MAIL_MAILER=brevo`, Brevo API key name (set when the transport lands), `MAIL_FROM_*`.
- Google: `RECAPTCHA_*`, `GOOGLE_OIDC_*`, `GOOGLE_MAPS_SERVER_API_KEY`.
- Payments: `XENDIT_MODE=TEST`, `LIVE_COMMERCE_ENABLED=false`, `FINANCE_MODE=TEST`, `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_VERIFICATION_TOKEN`.
- Push: `FIREBASE_*`.
- Recovery and contact: `IMPORTED_DATA_RECOVERY_ENABLED=true`, `PRIVACY_CONTACT_EMAIL`.
- Fixed values: `APP_ENV=staging`, `APP_DEBUG=false`, `TRUSTED_PROXIES=*`, `LOG_CHANNEL=stderr`, `LOG_REDACT_SENSITIVE=true`.

**Portals (Vercel)**

- `VITE_APP_ENV=staging`, `VITE_API_BASE_URL=/api/v1`, `VITE_API_READ_TIMEOUT_MS=90000`, `VITE_FIREBASE_PUSH_ENABLED=false`.
- `VITE_RECAPTCHA_SITE_KEY`, `VITE_GOOGLE_MAPS_BROWSER_KEY`.
- No backend secret in any `VITE_` variable.

## 7. Limits and risks

- **Railway credit**: the estimated idle cost of one container is about $1.5–3/month. That fits the $5 Trial, but **on Free ($1) the API will stop partway through each month**. Measure in Phase G before 2027-01-01 and decide on Hobby then.
- **Memory**: Trial allows 1 GB; Free allows 0.5 GB per service. The container must stay below about 400 MB, so OCR runs and Reverb connections must be measured.
- **Supabase Free**: 500 MB database, about 300 MB headroom after restore. The project pauses after 7 days without activity (the scheduler prevents this). Postgres is 17 instead of the fixed 16, which ADR 0004 records. There are no downloadable backups, so step 21 is required.
- **Bouncer Free**: 500 scans/month. Upload scanning stays fail-closed when the quota is reached.
- **Brevo Free**: 300 emails/day.
- **Vercel Hobby**: for non-commercial use only. It suits the capstone staging with Xendit TEST, not a live commercial launch.
- **Lost data**: anything written on the VPS after 2026-11-12 00:34 UTC.
- **Rollback**: redeploy the previous Railway deployment and Vercel deployment. The database restore keeps the previous database (the restore creates a new one and switches only after verification).

## Progress (2026-12-02)

- **Phase A code:** done on branch `deploy/railway-vercel-staging`, uncommitted.
  - Includes the Brevo transport, colocated Reverb, the database-driver worker, Vercel configs, ADR 0004 and the runbook.
  - Includes the security update that clears `composer audit`: Laravel 13.45, Symfony 8.2, phpseclib 4.0.4.
  - The scheduler grouping (section 4.4) is deferred until Railway memory and CPU are measured.
- **Resources created, nothing deployed:**
  - Railway project, service, domain and settings.
  - Supabase project, with `anon`/`authenticated` privileges revoked.
  - Vercel projects with Node 24, root directories and build variables.
- **PostgreSQL and PostGIS versions (owner approved, 2026-12-02).** Supabase runs Postgres 17.12 with PostGIS 3.3.7. The recovery tool keeps its strict default. It accepts PostgreSQL 17 and PostGIS ≥ 3.3 only with `RECOVERY_TARGET_PROFILE=supabase`. Every PostGIS function the app calls exists in 3.3.
- **Pre-existing CI failures (owner decision, 2026-12-02): deploy without changing the current implementation.**
  - 12 tests in 5 classes fail at `3f5766d0`; they fail identically on Laravel 13.30.1.
  - The last `staging` CI run also failed in Flutter formatting, Dart contract checks and browser QA.
  - These are known, not fixed by this deployment, and must be resolved before any production acceptance.
- **Google Maps:** the portals use the owner's single existing browser key. Its website restrictions must include both Vercel origins.

## 8. Blocked or pending

- **Vercel connector**: its tools failed to load in this session. Reconnect it with `/mcp`, or install the CLI with `npm i -g vercel` and run `vercel login`.
- **GitHub**: `gh` is not authenticated, so the agent cannot read CI results until `gh auth login` is run.
- **GitHub org admin**: must approve the Railway GitHub app (and Vercel's) on `Capstone2026Team`, or the CLI fallback is used.
