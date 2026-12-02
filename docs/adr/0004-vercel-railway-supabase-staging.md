# ADR 0004: Vercel, Railway and Supabase staging

Status: accepted by the owner on 2 December 2026 for implementation. It supersedes ADR 0003's hosting target: the Hostinger subscription ended and the Render Free database expired on 18 November 2026. Deployment remains operator-controlled and gated on CI.

## Decision

- **Portals:** the Vendor and Admin React portals are Vercel Hobby static projects. Each proxies same-origin `/api/v1/*` to the API, so host-only `Secure`/`HttpOnly` cookies and CSRF behave as on Render.
- **Backend:** the Laravel monolith runs as **one** Railway service (`materyalph-api`, Singapore). It contains nginx, PHP-FPM, the queue worker, the scheduler and Reverb. Reverb listens on loopback and nginx proxies only the public `/app/` WebSocket path. The signed `/apps/*` publish API is not exposed.
- **Database:** PostgreSQL with PostGIS, pg_trgm and pgcrypto runs on Supabase Free (Singapore). Connections use the session pooler with TLS.
- **Mobile:** the Buyer app remains a distributed APK built against the Railway API host.

The monolith, provider adapters, API contracts, roles, timers, formulas and commerce rules do not change.

## Deviations from the fixed stack (staging only)

| Fixed stack | Staging on this ADR | Reason |
| --- | --- | --- |
| Render / Hostinger hosting | Vercel + Railway + Supabase | Owner's available free accounts |
| PostgreSQL 16 | Supabase's current major (17) | Supabase Free does not offer 16. The schema uses no 17-only features; migrations stay compatible with 16. |
| Redis cache, sessions, queues | Laravel `database` drivers (`cache`, `cache_locks`, `sessions`, `jobs` tables) | A separate Redis would use the Railway credit. A single Reverb node needs no Redis. |
| SMTP mail | Brevo HTTPS transport (`MAIL_MAILER=brevo`) | Railway blocks outbound SMTP on Trial, Free and Hobby |
| ClamAV scanning | Existing `bouncer` adapter, still fail-closed | ClamAV needs about 2 GB RAM |
| Horizon | Plain supervised `queue:work` | As on Render |

Development and any production environment keep the fixed stack. Changing production hosting needs a new ADR.

## Data and recovery

- **Starting data:** staging starts from the verified recovery set of **2026-11-12 00:34 UTC**. It was taken from the VPS at commit `3d25bad4`, its checksums and 271 private objects are verified, and its key fingerprint matches the staging `APP_KEY`. It is restored through `vps-transfer.php`, never with an unchecked `pg_restore`.
- **Lost data:** anything written on the VPS after that time has no backup.
- **Nightly backups:** Supabase Free has no downloadable backups. A scheduled job writes nightly encrypted dumps to the existing restic repository.
- **Identities:** the staging `APP_KEY`, Passport pair and Reverb identity are retained.

## Consequences

- **Railway credit:** the Trial ($5 or 30 days, ending about 1 January 2027) covers continuous operation. On Free ($1/month) the API is expected to stop partway through each month. Hobby is a separate owner decision based on measured usage.
- **Single failure domain:** one container is still one failure domain. Supabase Free is limited to 500 MB, and Bouncer Free to 500 scans per month.
- **Proxy timeout:** Vercel gives proxied requests 120 seconds to first byte. A long multi-file upload through a portal must be measured before acceptance.
- **Plan terms:** Vercel Hobby is for non-commercial use only. Staging keeps Xendit TEST and live commerce disabled.
- **Fallback files:** `render.yaml` and `compose.vps.yaml` remain as history and fallback.

Runbook: [Railway, Vercel and Supabase staging](../deployment/railway-vercel-staging.md).
