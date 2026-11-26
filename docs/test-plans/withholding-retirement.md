# Xendit cash revenue and retired tax scope

Owner decision: 18 November 2026.

Vendor Finance and Admin Platform Finance show Xendit cash revenue, received payments, completed refunds, dates, calculation help, an accessible trend/table and account connection details. Vendor amounts use verified online principal less completed principal refunds, counted against the original payment date. Buyer-paid processing fees are separate. Admin amounts use verified allocated commission payments less completed commission refunds by their respective event dates. Pending/failed attempts and refunds never establish successful money movement. Commission billing, credits, VAT and invoices retain their existing rules and authorization.

Store Verification retains registration, TIN, BIR COR and VAT review. It has no Sworn Declaration, relief choice, evidence upload or declaration-year requirement. Saved legacy declarations cannot block registration, review or activation. The retirement migration deactivates only current checklist participation and copies existing credit-proposal grants to `finance.propose_fee_credits`; retained tax permission identities confer no access.

Historical tax assessments, declarations, filings, financial snapshots and audit entries remain stored and immutable. New verified captures, refunds, scheduled jobs and pending legacy outbox events create no new tax assessments, accumulators, tax adjustments or filing records. Tax routes, generic tax export access, notifications and current work queues are removed. The existing commission-credit proposal and independent approval workflow remains authorized.

## Automated checks

- `cd services/api; php artisan test tests/Unit/WithholdingRetirementTest.php tests/Unit/PhaseElevenFinanceRulesTest.php tests/Unit/PhaseFifteenDocumentsTest.php`
- `cd services/api; php artisan test tests/Feature/Api/VendorEarningsTrendTest.php tests/Feature/Api/PhaseElevenFinanceFlowsTest.php tests/Feature/Api/PhaseThreeVendorOnboardingTest.php`
- `cd packages/api-contract; npm.cmd run test:withholding-retirement-contract; npm.cmd run test:withholding-retirement-dart-contract; npm.cmd run test:payments-contract; npm.cmd run test:admin-finance-contract; npm.cmd run validate`
- Vendor/Admin lint, TypeScript checking, tests and production builds.
- `cd apps/vendor-web; npm run test:e2e -- e2e/xendit-cash-revenue.spec.ts`

## Manual acceptance

Apply the migration on a review environment, then use an Owner and an authorized Admin. Verify historical records remain stored, no legacy declaration blocks an in-progress registration, and newly captured/refunded TEST payments do not create tax rows. Compare cash revenue with the same dated payments and completed refunds. Verify retry retains dates, missing values remain unknown while loading, narrow screens have no horizontal overflow, dialogs restore focus and denied finance roles cannot retrieve data. No live payment-provider or production acceptance is implied by mocked browser tests.

## Implementation and authorization

- Added `services/api/database/migrations/2026_11_18_020000_retire_withholding_onboarding_requirements.php`. It retires current declaration checklist entries and preserves existing commission-credit proposal grant holders under `finance.propose_fee_credits`. It drops no tables or historical records. Applied migrations were not edited.
- Removed tax engines, tax/refund follow-up processing, tax reporting/calendar jobs, dedicated routes and current tax work queues. Pending legacy tax outbox events are acknowledged without creating records. Historical tax exports and notifications are inaccessible through current generic endpoints.
- Vendor Finance remains Owner-only. Admin payment/refund review keeps `finance.record_external_evidence`; tax-only permissions confer no current access. Active review kinds are shared by validation, queries, operations queue counts, account-closure blockers and resolution. Legacy tax items cannot be listed or resolved through the generic finance review API. Saved declaration fields are filtered from current Vendor/Admin registration responses. Commission credits retain independent approval.
- Updated OpenAPI and regenerated TypeScript/Dart clients. Removed tax operations/models, declaration request fields, tax overview fields, remittance transaction tabs and tax earnings series. The review-kind filter now documents only current payment/refund/commission kinds. Existing Buyer exclusion metadata is retained for compatibility with immutable snapshots.
- Shared Xendit summary, connection layout, Vendor/Admin pages, onboarding/checklists, exports, tutorials and current workflow/design instructions use the reduced scope. Vendor cash revenue uses principal; Admin cash revenue uses allocated commission collections. These totals have distinct ownership and date bases described above.

## Validation recorded on 18 November 2026

| Check | Result |
| --- | --- |
| Vendor full Vitest suite | 104 files, 979 tests passed with `npm.cmd run test -- --run --maxWorkers=2`. |
| Admin full Vitest suite | 55 files, 400 tests passed. |
| Final focused portal checks | Vendor Finance/tutorial: 2 files, 60 tests passed. Admin Finance/earnings/credits: 3 files, 36 tests passed. These followed the final shared-layout and tutorial changes; counts are not added to the full-suite totals. |
| Portal lint, TypeScript and production builds | Both portals passed. Existing bundle-size recommendations remain. |
| Responsive browser checks | 80 passed across 320, 375, 390, 768, 1024, 1280, 1440 and 1920 px for cash revenue, Earnings compatibility, cached declaration checklists and retired Admin URLs. An earlier 32-check run also passed transaction layouts and onboarding form removal; scopes overlap. |
| Final Finance tutorial browser check | Passed on 1440 px after adding authored explanations for Payments received, Completed refunds, Cash revenue after refunds and the trend. Vendor tutorial component tests, lint, TypeScript and production build also passed after this copy update. |
| PHP focused unit checks | 32 passed, 909 assertions: retirement routes/inputs/notifications, commercial money rules, exports, onboarding requirements and draft progress. |
| Pint / PHPStan | Pint passed; PHPStan passed with no errors. |
| JavaScript contract checks | All 35 Node-based contract scripts passed against the Laravel route manifest. |
| OpenAPI / generated clients | Validation passed with 9 unused-model recommendations; TypeScript generation/build and Dart serializer generation passed. Final serializer rebuild required no new outputs. |
| Dart cash-revenue round trip | Passed; no removed tax/remittance fields serialized. |
| Generated Dart analysis | `dart analyze --no-fatal-warnings` passed its gate with two warnings in unchanged `directory_review_ratings_value.dart` and `geo_demand_cell_value.dart` optional serializer parameters. This is not a warning-free analysis result. |
| Buyer analysis | `flutter analyze --no-pub`: no issues found. Full Buyer tests were not run for this change. |
| Secret and whitespace scans | Working diff and untracked source scans found no leaks. Staged scan found no leaks with no staged changes. `git diff --check` passed. |

The full portal suites ran at the implementation checkpoint; final focused tests and static/build checks cover subsequent refinements. Initial checklist and stale browser expectations were corrected. The complete Vendor rerun with two workers passed, including the Catalog and Invoice cases that timed out under higher concurrency.

## Blocked and manual gates

Database acceptance is **not verified**. The attempted `PhaseElevenFinanceFlowsTest` run failed all 28 cases before assertions because the isolation guard could not resolve `postgres-test`. Docker CLI is unavailable in this session. No migration was applied, no database guard was bypassed and no database state was altered. Empty-database migration acceptance, upgrading an existing schema, payment/refund database feature tests and `docker compose config --quiet` remain outstanding.

On a machine with Docker Desktop available, run from the repository root:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run-tests-isolated.ps1
```

This prepares the isolated test stack, checks its guards/schema and runs Pint, PHPStan and the full API test suite. Review-environment upgrade acceptance must separately apply the new migration to an existing schema and exercise an in-progress registration with retained declaration history. Provider acceptance still requires TEST captures and completed refunds, including retry and duplicate callbacks, using the normal configured integration.

No new credential or provider key is required. The obsolete `WITHHOLDING_SCENARIO` setting is no longer consumed. No commit, push or deployment was performed. Suggested commit: `feat(finance): retire withholding and focus Xendit cash revenue`.

## Follow-up: Online payment channels placement

Moved the existing Vendor Online payment channels panel from Finance overview to a full-width panel below the revenue/connection card in Xendit cash revenue. Updated `FinancePages.tsx`, the existing Finance tests, tutorial descriptions/journey, Vendor workflow and UI planner. Channel rates, availability, API transport and finance authorization retain their existing behavior. No migration, API change, credential or manual setup is required.

Vendor lint, TypeScript, production build and 60 focused Finance/tutorial tests passed. The relocation browser check passed at all eight configured widths (320–1920 px), and the Finance tutorial browser journey passed at 1440 px: nine browser checks total. Desktop/mobile screenshots were inspected; the working diff passed whitespace and secret scans. Suggested commit: `refactor(vendor): move payment channels to Xendit revenue`.
