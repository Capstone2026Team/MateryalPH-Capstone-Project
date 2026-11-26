# Product Analytics simplification — 19 November 2026

Product Analytics keeps the existing featured KPI card, secondary metric cards, MQS placement, chart/Suggestions column and four-card ranking/category grid. The cleanup removes two standalone cards and repeated supporting text:

- Most viewed products is covered by All products, which opens with Most viewed selected. Views, conversion and product links remain available there; its calculation details also include the view-counting and ranking definitions.
- Views by category moves into the existing Category share card. The shared Measure control switches between Sales value for the Owner or Orders for other authorized roles, and Views for both. It reuses the existing donut and views bar list, reads the current response without another request and retains the selected measure when the analytics period changes.
- Product demand patterns retains Frequently ordered together and Product performance segments. Shorter panels fit their content instead of stretching into empty space.
- The all-time product-rating note, product-count introduction and demand descriptions are shorter. The distinction between all-time product ratings and rolling 90-day MQS remains visible.

The shared ranked list receives a class so Product Analytics ranking-column rules apply only to rankings. Category-view bars retain their original full-row layout. No palette, typography, card treatment or general portal layout changes are introduced.

## Files changed

- `apps/vendor-web/src/pages/ProductAnalyticsPages.tsx`
- `apps/vendor-web/src/pages/ProductAnalyticsPages.test.tsx`
- `apps/vendor-web/src/lib/vendor-tutorial-catalog.ts`
- `apps/vendor-web/e2e/product-analytics-layout.spec.ts`
- `packages/web-ui/src/insight-patterns.tsx`
- `packages/web-ui/src/analytics-layout.css`
- `docs/workflows/MateryalPH_Final_Vendor_Workflow.md`
- `docs/design/MateryalPH_UI_UX_Implementation_Planner.md`
- This validation record.

No migrations, API contract, generated client, formula, route, authentication or permission changes. Product analytics still requires `catalog.manage`; peso measures remain Owner-only through `finance.view`. MQS and product ratings retain independent `scores.view_store` and `reviews.view` access and reporting windows. No setup or keys are required. Nothing was committed, pushed or deployed. Existing workspace changes are retained.

## Validation

| Check | Result |
| --- | --- |
| Vendor lint, typecheck and production build | Passed. |
| Vendor focused component, tutorial and chart tests | 6 files, 112 tests passed after the final styling adjustment. |
| Responsive Product Analytics browser suite | 48 scenarios passed after the final styling adjustment at 320, 375, 390, 768, 1024, 1280, 1440 and 1920px. |
| Admin typecheck and production build | Passed. |
| Scoped `git diff --check` | Passed. |
| `gitleaks git --staged --redact --no-banner` | Passed; no staged content. |
| Complete contents of the nine changed files through `gitleaks stdin --redact --no-banner` | Passed; no leaks found. |

Desktop overview and category-view screenshots and the 320px category-view viewport were visually reviewed. The final browser checks verify original card placement, full-row category bars and content-sized demand panels. Initial test iterations corrected test-library query options, used the chart's actual accessible image name and ensured category selection survives a period reload before the final passing runs.

Vendor commands from `apps/vendor-web`:

```text
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test -- --run src/pages/ProductAnalyticsPages.test.tsx src/components/AnalyticsSummary.test.tsx src/pages/VendorReviewPages.test.tsx src/lib/vendor-tutorial-sections.test.ts src/components/VendorTutorial.test.tsx src/components/AnalyticalCharts.test.tsx --maxWorkers=2
npm.cmd run test:e2e -- --config=../../.tmp/analytics-cleanup.playwright.config.ts product-analytics-layout.spec.ts --output=../../.tmp/analytics-simplified-verified
```

The temporary Playwright configuration inherits all eight existing viewport projects and uses the local Vendor preview server. Browser fixtures cover category switching and full-width bars, empty views, keyboard controls, original layout, content-sized demand panels, independent product sorting, mounted charts, return navigation, gallery, reviews and stock confirmation. Evidence is under `.tmp/analytics-simplified-verified` and `.tmp/analytics-review/products`.

Admin `npm.cmd run typecheck` and `npm.cmd run build` check the shared component and CSS integration. Builds retain the existing large-chunk advisory. Browser data is mocked; live Owner/staff account, backend and provider acceptance is separate. Full Vendor/Admin unit suites, API, Flutter and deployment checks are outside this presentation-only slice.

Suggested commit: `style(vendor): simplify product analytics without redesigning cards`
