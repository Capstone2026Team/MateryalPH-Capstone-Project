# Product Analytics All period — 19 November 2026

Product Analytics adds All after 90 days in the existing overview and product-detail period controls. The default remains 30 days. All uses the store's complete recorded history through today in Asia/Manila, starting with its earliest product view, product order request or surviving confirmed product sale. Including requests preserves the existing view-to-order conversion definition even when a request precedes a later view. An empty store returns today's zero measures. The existing 366-day limit continues to apply to custom bounded ranges.

All persists through sorting, pagination, product links and return navigation. Previous-period comparisons are omitted for this selection. Full-history dates include years in the period line, chart and daily table. Existing 90-day mining windows, rolling MQS, all-time reviews and My Products' 30-day summary strips retain their scopes.

## Files and contract

- Vendor UI and transport: `apps/vendor-web/src/pages/ProductAnalyticsPages.tsx` and `apps/vendor-web/src/lib/product-analytics-api.ts`.
- API validation and read model: `services/api/app/Http/Controllers/Api/VendorProductAnalyticsController.php` and `services/api/app/Domain/Analytics/Products/VendorProductAnalytics.php`.
- Tests: the corresponding ProductAnalyticsPages component test, new `product-analytics-api.test.ts`, `e2e/product-analytics-layout.spec.ts`, and API `ProductAnalyticsTest.php`.
- Contract: `packages/api-contract/openapi.yaml`, its Product Analytics contract script, new `scripts/check-product-analytics-all.dart`, and the package's Dart test command.
- Generated TypeScript and Dart API clients and documentation were regenerated from the current contract; generated Dart serializers were checked with build_runner. Existing workspace edits were preserved.
- Vendor Workflow, UI/UX planner and this validation record.

The overview and detail endpoints accept `all_time=true` without `days`, `from` or `to`. Conflicting bounds return 422 `ANALYTICS_DATE_RANGE_INVALID`; malformed boolean values return validation errors. Generated Dart overview/detail calls no longer inject a default `days=30`, so All can omit that parameter. The server still defaults to 30 days. My Products summaries retain numeric periods.

No migration, role grant, authentication, financial formula, commercial mutation, audit event or notification changed. Reads retain `catalog.manage`, organization isolation, Owner-only `finance.view`, and independent score/review permissions. No new key or manual setup is required. Nothing was committed, pushed or deployed.

## Validation

| Check | Result |
| --- | --- |
| Vendor lint, typecheck and production build | Passed. Build retains its large-chunk advisory. |
| Focused Vendor components and real TypeScript request serialization | 3 files, 47 tests passed after the final chart-date adjustment. |
| All-history browser flow | Passed at 320, 375, 390, 768, 1024, 1280, 1440 and 1920px. |
| Browser regression after the chart-date adjustment | 4 passed at 320/1440px, covering All and existing analytics navigation/layout. |
| Filter screenshot capture | 2 further All-flow checks passed at 320/1440px; both filter screenshots visually reviewed. |
| TypeScript client compilation | Passed. |
| Dart transport serialization | Passed: 3 intercepted requests prove All omits numeric/date bounds and retains listing/sort/page scope. |
| OpenAPI validation | Passed with 9 unused-model recommendations. |
| Product Analytics contract | Passed against a current Laravel route export; all 3 operations covered. |
| Scoped PHP Pint and PHPStan | Passed for the modified production PHP files; Pint also checked the feature test. |
| Existing ranking unit tests | 2 passed, 7 assertions. |
| Isolated PostgreSQL environment | Static/live isolation checks and their negative cases passed. Test containers were stopped after the run. |
| API ProductAnalyticsTest | Blocked during schema migration: 8 failed, 0 assertions. Existing migration `2026_10_18_000000_void_refunded_collections_from_threshold.php:21` resolves the deleted `RemittanceAssessmentService.php`. No endpoint assertion ran, so database acceptance is unverified. |
| Scoped diff/secret checks | Passed; full changed-file contents contained no detected secrets. Staged scan contained 0 bytes. |

Browser data is mocked. Full Vendor/Admin/Flutter suites, deployed accounts and provider acceptance were not run for this change. Initial browser test iterations corrected interaction with hidden radio inputs and used the fixture's actual UUID; final browser checks passed. An earlier preview-server teardown stalled after all eight cases passed; the later four-case and two-case runs exited successfully.

Key commands, from `apps/vendor-web`:

```text
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test -- --run src/pages/ProductAnalyticsPages.test.tsx src/lib/product-analytics-api.test.ts src/components/AnalyticsSummary.test.tsx --maxWorkers=2
npm.cmd exec playwright test e2e/product-analytics-layout.spec.ts -- --grep "All product history" --output=../../.tmp/product-analytics-all-final
npm.cmd exec playwright test e2e/product-analytics-layout.spec.ts -- --grep "All product history|Product Analytics has its own navigation" --project=chromium-320 --project=chromium-1440 --output=../../.tmp/product-analytics-all-final-checks
```

Contract checks, from `packages/api-contract`:

```text
npm.cmd run generate
npm.cmd run validate
npm.cmd run test:product-analytics-contract -- ../../.tmp/product-analytics-all-routes.json
npm.cmd run test:product-analytics-all-dart
```

The route export was generated with `php artisan route:list --json` from `services/api`. The Dart check used the installed Dart executable outside the filesystem sandbox because its SDK and Pub caches live under AppData. Generated Dart build_runner completed successfully with no additional outputs needed. Test evidence and filter screenshots are under `.tmp/product-analytics-all-final-checks`, `.tmp/product-analytics-all-filter-evidence` and `.tmp/analytics-review/products`.

After resolving the existing migration dependency, rerun `php artisan test --filter=ProductAnalyticsTest` inside the guarded `api-test` service. The focused tests cover old history beyond 366 days, tenant isolation, empty/sales-only data, conflicting filters, numeric ranges and role restrictions.

Suggested commit: `feat(vendor): add all-history product analytics filter`
