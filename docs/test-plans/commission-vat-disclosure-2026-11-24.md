# Commission VAT disclosure

Vendor and Admin commission invoices now explicitly label the tax **VAT on commission (12%)**, alongside commission excluding VAT, the total after credits, payments and the authoritative amount due. FIN-03 remains VAT-inclusive: a recorded PHP 200.00 VAT-scenario fee contains PHP 21.43 VAT and PHP 178.57 service value. Checkout does not add VAT again.

Philippine tax sources checked for the owner's 12% clarification:

- [BIR RR No. 3-2024, Section 3](https://bir-cdn.bir.gov.ph/BIR/pdf/RR%20No.3-%202024.pdf) specifies service VAT at 12% of gross sales excluding VAT. For an already VAT-inclusive fee, the equivalent extraction is `fee × 12 / 112`, with service value equal to the original fee less the rounded VAT. Existing `CommissionService::feeVat` already implements this calculation.
- [BIR RR No. 7-2024, Section 3(B)](https://bir-cdn.bir.gov.ph/BIR/pdf/RR%20No.%207-%202024.pdf) requires a VAT invoice to indicate that its total includes VAT and to show the VAT amount separately. It distinguishes taxable, exempt and zero-rated sales.
- [BIR RR No. 3-2025](https://bir-cdn.bir.gov.ph/BIR/pdf/RR%203-2025.pdf) covers VAT on digital services, including resident VAT-registered providers. Applied to the platform commission, this is the platform's service VAT; the purchasing Vendor's own goods VAT classification is a separate matter.
- [BIR RMC No. 77-2024](https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%2077-2024%20Digest.pdf) distinguishes VAT and non-VAT invoices. The demonstration must not reclassify saved non-VAT platform fees or claim that the real operator is VAT-registered.

This research supports the 12% service-VAT calculation and disclosure. It is not an assessment of every Philippine tax, an official invoice authorization, a tax return calculation or a change to the capstone's separate withholding/income-tax scope.

`CommissionStatementTax` reads original PLATFORM_FEE earning and adjustment postings, including rounding corrections, credit transfers and reversals. It does not reclassify older fees using the current platform tax setting or the Vendor's materials VAT. Recorded non-VAT fees disclose zero VAT; missing or inconsistent posting evidence returns an unavailable breakdown. Mixed tax treatments and per-order rounding retain their saved centavos.

Affected files:

- API: new `services/api/app/Domain/Finance/CommissionStatementTax.php`; existing `VendorFinanceService.php`, `AdminFinanceService.php`, `PlatformFeeInvoiceService.php`, `Domain/Reporting/DocumentSnapshot.php` and `resources/views/reports/platform-fee-invoice.blade.php`.
- Portals: shared `packages/web-ui/src/commission-invoice.tsx`; Admin `src/pages/CommissionStatementDrawer.tsx` and `src/lib/finance-api.ts`. The Vendor page consumes the shared invoice directly.
- Contract: `packages/api-contract/openapi.yaml`, generated TypeScript/Dart clients, `package.json` and `scripts/check-commission-vat-contract.mjs` / `check-commission-vat.dart`.
- Coverage: `CommissionStatementTaxTest.php`, the existing finance feature/component tests and Vendor/Admin finance browser fixtures. System, Vendor, Admin workflows and the UI/UX planner record the disclosure.

The Vendor statement detail and Admin statement detail responses add nullable `tax_breakdown` with `commission_exclusive_centavos`, `vat_centavos` and `total_inclusive_centavos`. No endpoint, request, payment total, commission rate or authorization changes. Vendor access remains Owner-only and organization-scoped; Admin detail retains `finance.view`, with existing separate export permissions. TEST/DEMO disclosures remain.

New issued platform invoice snapshots use version 2 and capture this breakdown. Previously issued snapshots and retained PDFs are not rewritten. Fresh statement PDF/CSV reports include the current posted breakdown. No migration, new credential, setup or configuration key is required. The existing `PLATFORM_TAX_PROFILE` teaching setting still governs future fee postings; this change does not switch that setting or claim tax registration.

Validation on 24-25 November 2026:

- `php vendor/bin/phpunit tests/Unit/CommissionStatementTaxTest.php tests/Unit/PhaseElevenFinanceRulesTest.php`: **21 passed, 77 assertions**.
- Focused Pint `--test` and PHPStan over all five affected domain/reporting services: **passed, no PHPStan errors**.
- Vendor lint, typecheck and build: **passed**. `npm.cmd run test -- --run src/pages/FinancePages.test.tsx --maxWorkers=2`: **66 passed**.
- Admin lint, typecheck and build: **passed**. `npm.cmd run test -- --run src/pages/FinancePages.test.tsx src/pages/CommissionManagementWorkspace.test.tsx --maxWorkers=1 --testTimeout=15000`: **32 passed**. The initial parallel run had one five-second overview timeout; the serial rerun passed without a code change.
- Generated TypeScript build, OpenAPI validation and `npm.cmd run test:commission-vat-contract`: **passed**. OpenAPI retains nine non-failing recommendations.
- Dart generation and VAT serialization: **passed**. All four changed Dart models analyze with **no issues**. Full generated `lib` analysis exits 2 for two existing `unused_element_parameter` warnings in `directory_review_ratings_value.dart:40` and `geo_demand_cell_value.dart:40`; both files are unchanged from HEAD.
- Browser invoice checks: the initial VAT disclosure suite had **12 passed** at 320, 390, 768 and 1440 CSS pixels, including Light/Dark, paid/unpaid details, retained navigation and read-only Admin behavior. After the explicit 12% label follow-up, **11 passed** and the 320px Admin check timed out while waiting for its initial page button, before opening the invoice. That unchanged check then **passed** in an isolated one-worker rerun with a 60-second timeout (3.5-second test body). All 12 scenarios therefore passed, with the startup timeout recorded separately. Final 12% screenshots were visually reviewed.
- Actual Dompdf VAT, non-VAT and legacy sample invoices: **three one-page PDFs rendered**, expected amounts extracted and all three page images visually reviewed.
- The repository isolation script passed all static/live positive and negative database guards. An additional PostgreSQL check of the real query passed **five checks** for earned fees, credits, credit reversal, credit transfer and missing evidence, using session-only temporary fixtures; it changed no permanent records.
- Staged secret scan (no staged content), a separate scan of the affected source/contract files and `git diff --check`: **passed**.

The two new database-backed finance API tests are **blocked before assertions**. The verified isolated PostgreSQL container reaches `2026_10_18_000000_void_refunded_collections_from_threshold.php:21`, which references the already removed `RemittanceAssessmentService.php`. Result: **2 failed during setup, 0 assertions**. This task does not modify that applied migration or restore retired remittance behavior. The five PostgreSQL projection checks are supplemental and do not establish API authorization, settlement or full-suite acceptance.

After the historical migration dependency is repaired, run from the repository root with Docker Desktop available:

```powershell
.\scripts\run-tests-isolated.ps1 -GuardOnly -KeepRunning -SkipBuild
docker compose --env-file services/api/.env.testing -f compose.test.yaml -p materyalph_phase1_test exec -T api-test php artisan test tests/Feature/Api/PhaseElevenFinanceFlowsTest.php '--filter=commission_statement_vat|non_vat_commission_statements'
```

No deployment, live provider transaction, full backend suite or Buyer mobile acceptance was performed. Existing portal build chunk warnings and the non-failing Vendor jsdom navigation warning remain.

Suggested commit: `feat(finance): disclose included commission VAT across portals`.
