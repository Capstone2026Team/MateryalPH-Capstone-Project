# Xendit monthly earnings and payment-channel cards — 24 November 2026

The Owner requested aligned Monthly earnings and Online payment channels panels, improved channel presentation and actual payment-brand logos. Their latest adjustment makes Monthly earnings noticeably larger, including its individual month tiles.

## Implementation

- Both desktop panels stretch to the same height. Monthly earnings now uses a 1.6:1 column, about 62% of the available row. Its month tiles have a 176px minimum height, 24px padding and larger amounts. Two columns remain until 960px of monthly-panel content width, preserving larger tiles rather than adding a third column too soon. Both panels stack on narrow screens. All twelve months, zero amounts, year selector and net calculations remain available.
- The shared payment-channel list has an optional branded presentation, enabled for Vendor Finance. Each channel groups a logo/category icon, name, published DEMO rate or unavailable reason, and an icon-plus-text availability badge. Its responsive layout wraps instead of overflowing.
- Bundled original acceptance marks cover GCash, GrabPay, Maya, ShopeePay, QR Ph, Visa, Mastercard and JCB. A white backing preserves brand colors in Dark mode. Generic bank transfer, direct debit and over-the-counter categories use category icons. No runtime third-party image requests are required. Source links and usage notes are in `packages/web-ui/src/assets/payment-logos/README.md`.

Changed implementation: `packages/web-ui/src/finance-overview.css`, `finance-patterns.tsx`, new `payment-channel-brand.tsx` and eight PNG assets, plus `apps/vendor-web/src/pages/FinancePages.tsx`. Updated the existing `apps/vendor-web/e2e/xendit-cash-revenue.spec.ts` fixture/assertions and screenshot capture. The Vendor Workflow and UI planner record the updated presentation preference.

No migrations, API contract/generated-client changes, account connections, provider calls, financial record edits or manual setup are required. Existing Owner authorization and provider failure/retry states remain in effect. Rates, availability, refunds and monthly calculations still come from the existing API. Unrelated workspace changes were retained.

## Validation

- Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`: passed.
- Vendor `npm.cmd run test -- --run src/pages/FinancePages.test.tsx src/pages/XenditAccountManager.test.tsx`: **52 passed**, two files.
- Admin `npm.cmd run typecheck` and `npm.cmd run build`: passed for the shared UI change.
- Before the latest width adjustment, existing browser flows with mocked API data: **8 cases passed**, covering 320px, 1440px, 1920px and Dark. Assertions include twelve months, net amounts, all eight logos loaded, five available/four disabled channels, aligned desktop panels, mobile stacking, no horizontal overflow, balance unavailability, account-ID reveal/hide and account-management preview/cancel/focus behavior. The latest width adjustment is validated separately below.
- The first screenshot-only follow-up passed **4 cases**. The desktop portal's scrolling shell clipped the image artifacts; the existing capture helper now temporarily enlarges the viewport height, decodes bundled images, captures the complete panels, then restores the viewport. Another **3 desktop/Dark cases passed**, followed by **1 Dark case** confirming the decoded logo capture. Complete-panel screenshots were inspected alongside the mobile screenshot. Evidence: `.tmp/xendit-cash-revenue-review/vendor-wallet-panels-wallet-{1440,1920,dark}.png` and `vendor-wallet-320.png`.
- Windows sandboxed preview shutdown stalled after the first two runs had passed every case. Only the two verified test-owned preview process trees were stopped; both runners then exited successfully with **8 passed** and **4 passed**. An intervening screenshot rerun stopped before executing tests because the first preview still occupied its port. The final screenshot run uses a separate port and Windows process-cleanup access.
- Scoped Gitleaks scan of the six implementation/test/source-note files after the latest update: **146.61 KB, no leaks**. Staged scan: zero commits/bytes, no leaks; this is not a repository-history scan.
- Targeted diff/whitespace review found no whitespace errors. The workspace retains existing CRLF conversion notices, jsdom external-navigation/compiler-option warnings and build chunk-size advisories.

Browser evidence is local and uses mocked API responses, not live-provider acceptance or a real account switch. Backend/database and full cross-platform suites were not rerun for this presentation-only change.

## Initial Monthly earnings size adjustment

The final layout gives Monthly earnings a 1.15:1 width relative to Online payment channels on desktop. Both panels keep matching heights and mobile stacking. Existing browser assertions now require the monthly panel to be wider, but less than 30% wider, while retaining equal-height checks. Vendor lint/build passed again. `npx.cmd playwright test e2e/xendit-cash-revenue.spec.ts --grep 'Vendor wallet shows' --config ../../.tmp/xendit-monthly-wider-playwright.config.mjs`: **4 cases passed** at 320px, 1440px, 1920px and Dark. The completed panels were visually reviewed at 1440px. No additional implementation, API or calculation change was needed.

Suggested commit: `style(finance): align earnings cards and add payment channel logos`

## Larger Monthly earnings card follow-up

The Owner asked for a more visible size increase after the initial 1.15:1 adjustment. `packages/web-ui/src/finance-overview.css` now gives Monthly earnings a 1.6:1 desktop column, 176px minimum-height month tiles, 24px tile padding, 30px monthly amounts and a 28px annual amount. The three-column breakpoint moves to 960px of panel content width so widening the panel does not immediately shrink the individual tiles into three columns. Both panels remain aligned at the same height and stack on mobile. The existing browser assertions in `apps/vendor-web/e2e/xendit-cash-revenue.spec.ts` check the more prominent panel and larger tiles. Vendor Workflow and UI planner record the latest preference.

Validation for this size-only follow-up:

- Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`: passed. The existing build chunk-size advisory remains.
- `npx.cmd playwright test e2e/xendit-cash-revenue.spec.ts --grep 'Vendor wallet shows' --config ../../.tmp/xendit-monthly-large-playwright.config.mjs`: **5 passed** at 320px, 1100px, 1440px, 1920px and Dark. This covers panel proportions/alignment, larger tiles, all twelve months, zero amounts, loaded logos, mobile stacking, horizontal overflow and the existing account-management/ID-visibility flow. Completed screenshots were inspected.
- Gitleaks scanned **51.58 KB** across the changed CSS/browser source: no leaks. Staged scan was empty with no leaks. Targeted diff/whitespace review passed.

No migrations, API contract, authorization, account connections, financial calculations or manual setup changes. Browser data is mocked; the backend, provider and full cross-platform suites were not rerun for a sizing change. Existing unrelated workspace changes remain intact.

Suggested commit for this follow-up: `style(finance): enlarge monthly earnings card`
