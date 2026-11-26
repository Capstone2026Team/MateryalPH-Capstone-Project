# Commission statements and platform invoice email

## Admin invoice layout follow-up — 24 November 2026

The Admin Summary tab reuses `CommissionInvoice` in read-only mode, showing the billed Vendor, original reference, billing period, issue/due dates, saved-rate aggregate, before/after-credit commission, paid-before-refunds deduction and recorded amount due. Only the authoritative PAID state displays a green check. Zero-due drafts show Preparing with no issue date and a due date set on issuance; voided bills retain Voided. The summary no longer duplicates email activity; Activity and emails retains delivery history and authorized resend. Charges and credits and Payments keep their independent server pagination. PDF export remains controlled by `can_export`; no Admin checkout action is introduced. Shared nullable-date and billed-Vendor support preserves the existing Vendor invoice and payment flow.

Files: Admin `CommissionStatementDrawer.tsx`, `CommissionManagementWorkspace.css`, `CommissionManagementWorkspace.test.tsx`, `FinancePages.test.tsx`; shared `commission-invoice.tsx` and `commission-invoice.css`; browser `admin-finance-layout.spec.ts`; Admin workflow/planner notes. No migrations, OpenAPI/generated clients, financial calculations, permission rules or configuration changed. No new setup or keys are needed.

Validation: Admin Finance/workspace component tests **31 passed**; Vendor Finance regression tests **51 passed**; the Admin Finance browser suite **40 passed** at 320–1920px in 2.6 minutes. Both portals' lint, typecheck and production builds passed. Shared TypeScript lint, scoped diff checks, changed-source and staged secret scans passed. Initial component assertions were corrected to use the existing pagination button label and supported Testing Library role options. Screenshot review identified a shared-card heading override; the final invoice selector gives the intended 21px narrow/24px wide heading. Existing build chunk-size and non-failing jsdom navigation warnings remain. Full backend/mobile suites, deployed/provider and actual email delivery acceptance were not run.

Reproduce Admin components with `npm.cmd run test -- --run src/pages/CommissionManagementWorkspace.test.tsx src/pages/FinancePages.test.tsx` from `apps/admin-web`. Start each portal preview separately on 4173 (Vendor) and 4174 (Admin), then run `npx.cmd playwright test e2e/admin-finance-layout.spec.ts --config ../../.tmp/commission-invoice-review.config.ts` from Vendor. The final shared invoice checks use `npx.cmd playwright test e2e/admin-finance-layout.spec.ts e2e/commission-monitoring-layout.spec.ts --config ../../.tmp/commission-invoice-review.config.ts --grep 'paid Admin invoices|dark mode|old links'`.

Final shared invoice browser validation: **24 passed** in 1.4 minutes, including Admin paid invoices with 21px/24px headings and Vendor paid/unpaid checkout flows, Light/Dark, all eight widths, focus return and overflow checks. Final Admin component rerun: **31 passed**. Desktop/mobile invoice screenshots were visually reviewed.

## Invoice layout follow-up — 24 November 2026

Statement details use the shared `CommissionInvoice` sheet: issuer, statement reference, billing period, issue/due dates, original-rate signed lines, recorded totals and payment history. A single Pay button opens the existing TEST checkout in the shared dialog; the form remains mounted while closed so uncertain-outcome retries retain their idempotency key. Busy checkout prevents closing the dialog. Only the authoritative PAID statement displays the green check and Paid in full state. Check status refreshes both the payment attempt and the statement totals/status. Voided and nonpayable bills offer no Pay button. Reductions and verified payments are shown as deductions; zero deductions remain unsigned. Existing PDF export, return context, partial-payment validation, month-close gate, Owner authorization and SAMPLE/TEST disclosure remain.

Implementation: Vendor `FinancePages.tsx`, shared `commission-invoice.tsx` / `commission-invoice.css` and the shared export. No migration, API contract, generated-client, provider configuration or financial calculation changes. Updated component/browser checks cover paid, unpaid, pending-to-paid, voided, premature/nonpayable, partial-payment validation, uncertain retry protection, dialog focus return and Light/Dark layouts at 320–1920px. Backend/mobile full suites and live-provider acceptance are separate from this UI validation.

Validation: Vendor Finance component tests **51 passed**, Admin Finance **19 passed**, Commission browser suite **40 passed** (53.0s). After correcting unsigned zero deductions, Vendor Finance **51 passed** again and the paid/unpaid Light/Dark browser subset **16 passed** (28.8s), across all eight widths. Both portals' lint, typecheck and production builds passed; shared TypeScript lint, scoped diff checks and source/staged secret scans passed. Build chunk-size warnings and the existing non-failing jsdom navigation warning remain. No manual setup or new keys are required; no deployment or live-provider check was performed.

Reproduce with each portal's `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test -- --run src/pages/FinancePages.test.tsx` and `npm.cmd run build`. For browser checks, run Vendor `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort` separately, then `npx.cmd playwright test e2e/commission-monitoring-layout.spec.ts --config ../../.tmp/commission-invoice-review.config.ts`. The ignored review config extends the package config with `webServer: []` to avoid the existing Windows preview cleanup hang. The final browser subset adds `--grep 'dark mode|old links'`.

Owner-requested scope: move published commission statements from Transactions into Commission monitoring, compact statement details, and email a downloadable SAMPLE/TEST platform service invoice on issue.

## Behavior and boundaries

- Commission monitoring displays overview, billing/payment totals and the issued statement list together on desktop, with narrow-screen stacking, server pagination, issue-date filters and local retry/empty states.
- Statement list PDF/CSV exports retain the issue-date filters. Compact summary amounts use two columns on narrow screens.
- Legacy `/finance/transactions?tab=STATEMENTS` URLs preserve dates and statement pagination when redirected. Details return to that monitoring context.
- Statement details retain the recorded totals, original rates, signed credits and payment history. Issued positive balances retain partial-payment validation, idempotency, provider attempts/status checking and authorized PDF export. Settled and voided statements have no empty payment rail.
- Issue captures an immutable JSONB snapshot and SHA-256 hash. The existing post-commit outbox schedules one Owner notification/email; drafting does not. The worker stores one immutable `PLATFORM_SERVICE_INVOICE` record and private generated PDF, then verifies file ownership, MIME, CLEAN state, length and both PDF hashes before attaching bytes.
- Duplicate delivery jobs do not resend a completed delivery. A failed/corrupt attachment retries without generating a second invoice. Revoked Owner access prevents delivery. Existing mail activation cutoffs and retry/failure records apply.
- Issued snapshots retain their original billing name, period, due date, rates, fees and reductions after store changes, payments or subsequent adjustments. Database protections reject mutation/deletion of a published snapshot. Original invoices are unique per statement; correction records remain supported by the existing invoice model.
- PDFs and mail remain SAMPLE/TEST. No live charge, registered tax invoice, BIR filing, bank/escrow function or financial formula is introduced.

## Migration and validation

`2026_11_06_230000_capture_issued_platform_fee_invoices.php` adds the frozen statement snapshot/hash, database history protection and a partial unique index for original platform invoices. The paid-history follow-up below adds an optional read filter to the existing list and export contract; response shapes remain unchanged.

Focused coverage lives in `PhaseElevenFinanceFlowsTest`, Vendor `FinancePages.test.tsx` and `commission-monitoring-layout.spec.ts`. Validate empty/current schema creation, immutable snapshots, private PDF attachments, issue-only delivery, retries, authorization, legacy navigation, filtered pagination, paid/unpaid layouts and eight browser widths.

Run the API checks only through the guarded `materyalph_phase1_test` stack. A fake/array mail test does not prove mailbox receipt; perform a controlled Owner mailbox acceptance with the configured mail provider before release. Development migration readiness is separate from isolated test migrations.

## Completed verification — 6 November 2026

| Check | Result |
| --- | --- |
| Isolated API guard: `pwsh -NoProfile -File scripts/run-tests-isolated.ps1 -GuardOnly -KeepRunning -SkipComposer -SkipBuild` | Static/live isolation and negative guard checks passed. |
| `php artisan test --compact --no-ansi tests/Feature/Api/PhaseElevenFinanceFlowsTest.php` in guarded `api-test` | 15 tests passed, 487 assertions. |
| `php artisan test --compact --no-ansi tests/Feature/Api/PhaseFifteenNotificationsTest.php` in guarded `api-test` | 7 tests passed, 32 assertions. |
| New invoice delivery test rerun after final PDF layout adjustment | 1 test passed, 38 assertions. Included in the Finance suite count above. |
| `vendor/bin/pint --test` on the nine affected PHP files; `vendor/bin/phpstan analyse --memory-limit=512M` | Passed. |
| Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test -- --run src/pages/FinancePages.test.tsx`, `npm.cmd run build` | Passed; 45 component tests. |
| Vendor `npm.cmd run test:e2e -- e2e/commission-monitoring-layout.spec.ts` | 40 passed at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 px. Includes Owner restriction, retry/empty states, combined billing help, legacy navigation, paid/unpaid details and overflow checks. |
| Admin lint, typecheck, Finance component tests and production build | Passed; 12 component tests. Shared styles are scoped to commission/statement surfaces. |
| Contract `npm.cmd run validate`; `docker compose config --quiet` | Passed. No OpenAPI or generated-client changes. |
| Gitleaks on copies of all 16 affected source/test files; `gitleaks git --staged --redact --no-banner`; targeted `git diff --check` | Passed; no leaks. Staged scan had no staged changes. |
| PDF and synthetic HTML email review | Invoice rendered and visually reviewed as one A4 page for the 13-order example with a credit. HTML mail fit at 700, 375 and 320 px. Desktop/mobile monitoring and paid/unpaid detail screenshots reviewed. |

Existing warnings remain: Vendor's unrelated unused `inStore` test variable, large frontend bundles, Vitest's existing transform/jsdom navigation messages and eight unused OpenAPI model recommendations. They did not fail these checks. Unrelated application suites and live provider/mailbox acceptance were not run.

The new migration also ran successfully against the normal local development API (batch 74), and its queue worker was restarted and confirmed running. Isolated tests exercised migration from an empty test schema; the development run exercised the existing schema. No statement was issued and no real email was sent during development readiness checks. Previously issued statements are not retroactively emailed or backfilled by this change. No new environment key is required; delivery uses the configured mail provider and existing activation cutoff.

## Controlled mailbox acceptance still required

With an authorized test Owner mailbox and the existing mail provider configured, issue a new TEST statement through the normal preparer/reviewer flow. Confirm one email arrives with a downloadable PDF, the original period/fees/credits and SAMPLE/TEST notice; open its authenticated statement link and compare the current balance. Confirm the PDF can be saved in the recipient's mail client. Do not treat fake mail assertions or synthetic browser previews as proof of Gmail/Outlook delivery.

## Paid statement history follow-up — 6 November 2026

- The Commission statements panel now has a History button instead of its date control. Fully PAID statements appear in the shared compact FormDialog. Its issue-date filter, PDF/CSV exports, pagination, loading, retry and empty states remain inside the popup.
- The main panel requests other published states. Partially paid bills stay visible; voided records retain their existing accessible status/detail link. No financial state, payment calculation or invoice email behavior changes.
- History opens only on request. Its URL keeps the selected dates and history page when opening a statement and returning. Changing dates resets only history pagination. Escape closes a nested date picker first, then History; background scroll locking and trigger focus restoration are retained.
- The existing Owner-only transaction list and CSV export accept optional `statement_state=PAID|NOT_PAID`. The filter applies before counting, pagination and export bounds; other tabs ignore it and omission retains the previous all-published behavior. Document PDF/CSV exports validate and preserve the same filter. Original statement states are unchanged. OpenAPI and generated TypeScript/Dart clients were updated; no additional migration or environment key is required.
- Changed surfaces: Vendor `FinancePages.tsx`, its tests, finance transport adapter and responsive browser fixture; shared `finance-overview.css`; `VendorFinanceService`, Vendor Finance/Reporting controllers, `DocumentSnapshot` and Finance API tests; OpenAPI/generated clients, portal-date contract checks and workflow/design documentation.
- Validation: Finance API suite **16 passed / 531 assertions**, including the new history test **44 assertions** for multiple pages, inclusive dates, matching CSV/document exports, Manager rejection and cross-store isolation. Vendor Finance component suite **47 passed**. Responsive commission suite **40 passed**; after the compact popup styling, its history/detail scenario passed again at all **eight widths**, including nested date-dialog Escape, body scroll lock, trigger focus, overflow and modal/detail return context. Vendor lint, typecheck and production build, generated TypeScript build, Pint on five affected PHP files, full PHPStan, OpenAPI validation and portal-date/payment contract checks passed. Existing lint, bundle, Vitest and unused-model warnings are unchanged.
- Generated Dart finance client analysis also passed with no issues. Source Gitleaks scan found no leaks; the staged scan had no staged changes. Targeted diff whitespace checks passed. Desktop (1440 px) and narrow (320 px) popup screenshots were reviewed. No additional manual setup or blocked gate remains for this read-only history change; the earlier invoice mailbox acceptance remains separate.
