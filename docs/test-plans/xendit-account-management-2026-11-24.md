# Xendit account management — 24 November 2026

The Owner requested a direct Xendit login action, a management popup for changing the connection, and the connected account's actual name/details. When asked which connection model to use, the Owner chose their own independent Xendit business account.

## Result and scope

- Replaced Manage connection with Open Xendit dashboard and Manage Xendit account. The official login opens a separate tab with `noopener noreferrer`.
- The card shows provider-verified business name/email, account type, TEST/PHP context and masked ID. The Owner-only popup shows the full identifier, country, provider status and creation/connection/verification dates. No credentials or raw provider response is exposed. Unavailable metadata remains explicit and can be refreshed.
- The popup explains Xendit's required support-assisted account migration, its irreversible consequences and TEST login limitations. Logging in does not authorize account access or switch the MateryalPH connection.
- An account ID can be verified, reviewed and explicitly confirmed after MateryalPH identity verification. The server rechecks platform access, Philippine MANAGED type, provider readiness and verified Owner/Store Email, plus current/historical Vendor ownership. It never creates a replacement provider account or accepts a standalone account based only on browser input.
- Cancellation, provider rejection, unauthorized/stale requests and validation errors retain the saved connection. Existing payment/refund routing IDs remain immutable; balances are not moved. New payment attempts use the changed current association. Existing pending attempts retain their original account.
- Shared components handle both account displays and the accessible modal. Mobile review focuses the provider-verification heading so the account name remains visible after the form is replaced. Light/Dark tokens, keyboard focus restoration and responsive wrapping are retained.

## Files, migration and contract

Primary UI: `packages/web-ui/src/xendit-account-manager.tsx`, `xendit-wallet.tsx`, `finance-overview.css`, `index.ts`; Vendor `FinancePages.tsx` and `lib/finance-api.ts`.

Backend: `VendorXenditAccountManager.php`, `XenditAccountEligibility.php`, `VendorXenditWallet.php`, the existing account verification gateway/interface, two new Form Requests, `VendorFinanceController.php` and `routes/payments.php`.

Added `2026_11_24_000000_create_vendor_xendit_account_claims.php`. This retains proven current and payment-snapshotted TEST account claims under a permanent unique account identifier. A previous account cannot later be claimed by another Vendor. The migration was applied **only locally**, via its exact path. It retained 24 claims. Before/after hashes confirmed that all `payments` and `vendor_payment_accounts` rows were unchanged. No connection was switched during development or validation.

OpenAPI adds allowlisted `account_details` to `GET /vendor/finance/xendit-wallet`, and:

- `POST /vendor/finance/xendit-account/verify`: read-only eligible-account preview plus current `lock_version`.
- `PUT /vendor/finance/xendit-account`: explicit confirmed change with `Idempotency-Key` and `lock_version`.

Both routes use WEB cookies, CSRF, Owner `vendor.payment.configure`, current PAYMENT_CONFIGURATION authority and six requests/minute. Save additionally requires recent authentication. Provider checks finish before a transaction/lock. Save atomically retains old/new unique claims, updates the current connection, audits only masked suffixes and sends an Owner-only finance notice through the existing post-commit outbox. No provider or Vendor secrets are added. TypeScript and Dart clients/serializers were regenerated, not hand-edited. Workflow/UI planner and onboarding documentation describe the new scope.

## Validation

- `npm.cmd run generate` and generated TypeScript `npm.cmd run build`: passed.
- Generated Dart `dart run build_runner build`: passed. Focused `dart analyze` on account metadata/request and Vendor finance API: no issues.
- `npm.cmd run validate`: passed with nine existing unused-model recommendations. `npm.cmd run test:payments-contract`: 44 operations, transport/auth/CSRF middleware and payment enums passed.
- Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`: passed. Build retains the existing large-chunk advisory.
- Vendor component run for `FinancePages.test.tsx`, `XenditConnection.test.tsx`, `XenditAccountManager.test.tsx`: **61 passed**. The first run overlapped a separate Commission bills rename and had two old-label failures; the subsequent current-file run passed all 61. Existing jsdom navigation warnings remain. Popup focus adjustment was followed by **4 passed** popup tests.
- Isolated API `php vendor/bin/phpunit tests/Unit/XenditTestProvisioningTest.php tests/Unit/XenditAccountEligibilityTest.php tests/Unit/XenditBalanceGatewayTest.php`: **44 tests, 76 assertions passed**. No provider writes occurred.
- Browser run across 320, 1440, 1920 and Dark: **12 passed**, covering Vendor wallet, provider-access failure, account preview/cancellation/focus restoration and existing Admin cash revenue. After the mobile focus adjustment, **4 focused browser checks passed**, including the account name being inside the viewport and the preview heading receiving focus. Screenshots were inspected.
- A read-only call to the saved local account confirmed provider status LIVE, type OWNED, country PH, with name, business email and creation date present. Only availability flags/type/status were printed; no provider payload, identifier, email or credential was logged.
- Focused Pint: passed for the twelve changed PHP implementation/test/migration files. Focused PHPStan: no errors for the changed account/wallet/eligibility services, gateway, controller and Form Requests; the final replay/race adjustment was rechecked without errors.
- Admin `npm.cmd run typecheck` and `npm.cmd run build`: passed against the shared UI/generated client changes. Build retains its existing large-chunk advisory.
- `docker compose config --quiet` and targeted `git diff --check`: passed. Gitleaks source scan: 2.01 MB, no leaks. Staged scan: empty (zero commits/bytes), no leaks; this is not a full repository/history scan.

## Blocked acceptance and setup

The isolated API feature run stopped with **1 setup error, 0 assertions** before account-change tests could execute. The existing `2026_10_18_000000_void_refunded_collections_from_threshold.php` migration references deleted `App\Domain\Finance\RemittanceAssessmentService`. That applied migration and retired workflow were not rewritten or reintroduced, and test isolation was not bypassed. The new feature tests cover Owner-only access, preview versus save, idempotent replay, immutable payment routing, notices/audit, failed verification, recent authentication, stale versions and another Vendor's historical claim, but do not yet have database-feature acceptance.

Xendit must first grant platform access to an independent account using its [documented migration process](https://help.xendit.co/hc/en-us/articles/4407441803417-When-you-need-to-migrate-normal-account-to-be-sub-account). The application remains TEST-only and does not assume that provider status LIVE means live money. [TEST sub-accounts cannot log in directly](https://docs.xendit.co/docs/testing-xenplatform-features). Actual independent-account migration/switching and live-money acceptance were not performed. There is no new key name or secret required by this change; the existing server-side TEST configuration is reused. Other installations need the new migration before enabling the change endpoints:

```powershell
cd services/api
php artisan migrate --path=database/migrations/2026_11_24_000000_create_vendor_xendit_account_claims.php --force
```

Suggested commit: `feat(finance): add verified Xendit account management`
