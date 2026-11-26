# Product Analytics empty states and summary alignment — 19 November 2026

The two demand panels show compact explanations when there is insufficient data, without empty chart illustrations that resemble unfinished loading. Both empty panels align on wide screens and stack on narrow screens. Populated panels retain their content-driven height and existing chart interactions. Eligibility requirements, the checked-order count, the independent 90-day co-order history and the server's segmentation reason are preserved.

At a glance retains the existing card design. Same-row labels, values and card heights align; views and conversion notes sit at the bottom inside each card. The shorter product-sales note retains the before-partial-refunds qualification, with the complete discount, VAT and delivery explanation available through shared calculation help.

## Files changed in this slice

- `apps/vendor-web/src/pages/ProductAnalyticsPages.tsx`
- `apps/vendor-web/e2e/product-analytics-layout.spec.ts`
- `packages/web-ui/src/chart-empty-frame.tsx`
- `packages/web-ui/src/chart-patterns.tsx`
- `packages/web-ui/src/analytics-layout.css`
- `docs/workflows/MateryalPH_Final_Vendor_Workflow.md`
- `docs/design/MateryalPH_UI_UX_Implementation_Planner.md`
- This validation record.

Existing workspace changes were preserved. The shared message presentation is opt-in for these demand panels; other chart callers retain their defaults. No migrations, API contract or generated clients changed. Calculations, routes, authentication, `catalog.manage`, Owner-only `finance.view`, and the independent score/review grants are unchanged. No setup, keys, audit events or notifications are required. Nothing was committed, pushed or deployed.

## Validation

Commands below run from `apps/vendor-web` unless stated otherwise.

| Command or check | Exact result |
| --- | --- |
| `npm.cmd run lint` | Passed, no warnings. |
| `npm.cmd run typecheck` | Passed. |
| `npm.cmd run build` | Passed after the final CSS adjustment; large-chunk advisory remains. |
| `npm.cmd run test -- --run src/pages/ProductAnalyticsPages.test.tsx src/components/AnalyticsSummary.test.tsx src/components/AnalyticalCharts.test.tsx src/pages/VendorDashboardInsights.test.tsx` | 4 files, 90 tests passed. |
| `npm.cmd run test -- --run` | 104 files passed, 1 failed; 997 tests passed, 1 failed. The ready-mix CatalogPages test could not find its Configure mixer truck from this listing link. |
| `npm.cmd run test -- --run src/pages/CatalogPages.test.tsx --testNamePattern "ready-mix variants require a mixer" --maxWorkers=2` | Isolated rerun: 1 passed, 21 skipped. The full-suite result remains failed. |
| Responsive browser command below | 16 passed, clean exit, across 320, 375, 390, 768, 1024, 1280, 1440 and 1920px. |
| Admin `npm.cmd run typecheck` and `npm.cmd run build` | Passed; build retains its large-chunk advisory. |
| Scoped `git diff --check` | Passed. |
| `gitleaks git --staged --redact --no-banner` | Passed; 0 staged bytes. |
| Full changed-file contents through `gitleaks stdin --redact --no-banner` | Passed, no leaks. |

```text
npm.cmd exec playwright test e2e/product-analytics-layout.spec.ts -- --grep "sparse product analytics|Product Analytics has its own navigation" --output=../../.tmp/product-analytics-final-results
```

The browser checks cover the screenshot's sparse counts, valid -100% comparisons, full sales calculation help, visible empty-state explanations, no placeholder SVGs, bounded/equal empty-panel heights, aligned metric values and footers, no horizontal page overflow, populated panels, existing controls, product navigation and legacy redirects. Desktop and 320px screenshots were visually inspected. Evidence is in `.tmp/product-analytics-final-results` and `.tmp/analytics-review/products`.

The initial eight sparse-browser cases passed, but their first runner stalled during preview-server teardown and was stopped after the final 16-case run exited successfully. Browser data is mocked; live accounts, backend/provider acceptance, API/Flutter tests and the full Admin test suite were not run for this presentation-only slice.

Suggested commit: `fix(vendor): tidy product analytics empty states and metric alignment`
