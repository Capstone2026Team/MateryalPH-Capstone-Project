# Product Analytics cleanup — 18 November 2026

Superseded for visual design and layout by the [19 November original-layout correction](product-analytics-original-layout-2026-11-19.md). The results below record the earlier cleanup and follow-up only.

Product Analytics uses one divided summary instead of individual KPI cards. Views, orders and conversion appear once, with sales value only for the Owner. Distinct Buyers and catalog coverage stay as supporting text. The product-detail summary drops the duplicate order-rank measure; the standing badges retain that rank.

The recorded trend has the wider column beside a bounded, keyboard-scrollable Suggestions list. Product performance groups the compact rankings and category mix above the full-width product comparison. Product quality groups MQS and Top-rated products separately from period-based measures. Demand patterns remain open. Narrow screens stack without horizontal page overflow.

Changed files:

- `apps/vendor-web/src/pages/ProductAnalyticsPages.tsx`
- `packages/web-ui/src/analytics-layout.tsx` and `analytics-layout.css`
- `apps/vendor-web/src/pages/ProductAnalyticsPages.test.tsx`
- `apps/vendor-web/src/components/AnalyticsSummary.test.tsx`
- `apps/vendor-web/e2e/product-analytics-layout.spec.ts`
- `docs/design/MateryalPH_UI_UX_Implementation_Planner.md`
- `docs/workflows/MateryalPH_Final_Vendor_Workflow.md`
- This validation record.

No migrations, API contracts, generated clients, formulas, routes or permission changes. `catalog.manage`, Owner-only `finance.view`, independent `scores.view_store` / `reviews.view`, stock permissions, rating eligibility and reporting periods retain their existing behavior. No manual setup or keys are required. Nothing was committed or deployed.

## Initial cleanup verification

| Check | Result |
| --- | --- |
| Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` | Passed. |
| Admin `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` | Passed. |
| Vendor `npm.cmd run test -- --run src/pages/ProductAnalyticsPages.test.tsx src/components/AnalyticsSummary.test.tsx src/pages/VendorReviewPages.test.tsx --maxWorkers=2` | 3 files, 51 tests passed. |
| Vendor `npm.cmd run test -- --run --maxWorkers=2` | 104 files, 988 tests passed. |
| Admin `npm.cmd run test -- --run --maxWorkers=2` | 55 files, 400 tests passed. |
| Product Analytics Playwright suite | 48 scenarios passed across 320, 375, 390, 768, 1024, 1280, 1440 and 1920 px. |
| Scoped `git diff --check` | Passed. |
| `gitleaks git --staged --redact --no-banner` | Passed; no staged content. |
| Changed tracked UI/document diff through `gitleaks stdin --redact --no-banner` | Passed. |
| Complete contents of all nine changed files through `gitleaks stdin --redact --no-banner` | Passed; no leaks in approximately 511 KB scanned. |

Browser checks cover summary calculation help, responsive placement, internal Suggestions scrolling, keyboard sorting, retained chart/table nodes and scroll position, all product navigation, legacy redirects, empty states, photo selection, reviews, stock confirmation and shared portal styling. Desktop and phone screenshots were inspected. Screenshot fixtures use sample data and do not establish live backend, storage or provider acceptance.

The browser run used `npm.cmd run test:e2e -- --config=../../.tmp/analytics-cleanup.playwright.config.ts product-analytics-layout.spec.ts --output=../../.tmp/analytics-cleanup-playwright-final` from `apps/vendor-web`. The temporary configuration inherits the existing viewport projects and uses the already-running local preview servers; it avoids a Windows preview-process shutdown hang. Evidence is in `.tmp/analytics-review/products` and `.tmp/analytics-cleanup-playwright-final`.

Initial concurrent full runs reported three Vendor failures and two Admin failures. The affected files passed focused reruns (131 Vendor tests and 27 Admin tests), and both final full runs passed with two workers. The Vendor suite emitted a jsdom navigation diagnostic without failing a test. Both production builds retain the large-chunk advisory.

API, Flutter and deployment suites are outside this presentation-only change. Manual acceptance remains opening Product Analytics with real Owner and staff accounts against the intended backend.

## Consistency follow-up

The follow-up keeps the same layout and features while matching the portal's shared compact styling. Summary padding and section gaps use 12px, labels use 12px, values use semibold tabular 22px type (18px in narrow summaries), and supporting text uses 11px. Calculation controls remain 44px and align beside their labels. Small phones use two summary columns when space permits.

Performance rankings reuse the existing compact ranked-list alignment and share a balanced row. Demand cards fit their content instead of stretching into empty space. Suggestions is bounded on phones; Top-rated products uses the same shared focusable, scrollable panel body, with its reporting-period note fixed in the footer. Repeated introductory and purpose text is shorter. No measure, table column, product link, rating rule, filter, permission or action was removed.

This follow-up edits `ProductAnalyticsPages.tsx`, the Product Analytics introduction in `TrustPages.tsx`, shared `analytics-layout.css`, Product Analytics component/browser tests, the UI/UX planner and this record. It requires no API contract, migration, generated client, configuration or key changes.

Current follow-up checks:

- Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`: passed.
- Focused Vendor tests: `npm.cmd run test -- --run src/pages/ProductAnalyticsPages.test.tsx src/components/AnalyticsSummary.test.tsx src/pages/VendorReviewPages.test.tsx src/pages/VendorDashboardInsights.test.tsx --maxWorkers=2`: 4 files, 77 tests passed.
- Admin `npm.cmd run typecheck` and `npm.cmd run build`: passed.
- Final responsive browser run: 47 scenarios passed; one scenario is blocked before reaching Product Analytics at 320px because the shared header's Help / tutorial control overlaps Open navigation after the theme controls were added. A focused 320/1440px rerun reproduced the same header failure (3 passed, 1 failed). The other 320px scenarios, including direct Product Analytics entry, product details, reviews, catalog return and stock confirmation, passed. Shared header/theme files have separate working-tree edits and were not changed by this refinement.
- Scoped `git diff --check` and complete changed-file `gitleaks stdin --redact --no-banner`: passed.

The final browser command was `npm.cmd run test:e2e -- --config=../../.tmp/analytics-cleanup.playwright.config.ts product-analytics-layout.spec.ts --output=../../.tmp/analytics-refinement-playwright-final`. The focused rerun used `--grep "Store Performance scores|Product Analytics has its own navigation" --project=chromium-320 --project=chromium-1440 --output=../../.tmp/analytics-refinement-browser-recheck`. Both run from `apps/vendor-web`. Screenshots at 320px and 1440px were inspected, including direct-route viewport captures. Evidence and logs are under `.tmp/analytics-refinement-*`; current screenshots are under `.tmp/analytics-review/products`.

The full-suite counts above belong to the initial cleanup; this follow-up uses focused component and responsive browser checks. Builds retain the large-chunk advisory. Live account/provider acceptance remains separate from the mocked browser fixtures.

Suggested commit: `style(vendor): align product analytics with compact portal patterns`
