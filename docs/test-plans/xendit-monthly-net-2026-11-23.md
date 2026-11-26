# Xendit monthly net earnings — 23 November 2026

The Owner requested removal of the separate MateryalPH online collections row, monthly earnings after deductions, and larger monthly cards beside Online payment channels.

## Changes

- Removed the collections row and its unused component prop/styles. The all-time API field remains compatible with existing clients.
- Monthly `earnings_centavos` now sums verified online principal less **completed principal refunds**, clamped per payment. Refunds remain attributed to the original payment month in Asia/Manila. Pending/failed refunds do not reduce earnings.
- `annual_earnings_centavos` sums all twelve monthly net amounts. Zero months and recorded payment counts remain available.
- Buyer-paid processing fees are excluded; existing commission remains separately billed. No second commission deduction, provider balance change, financial record update or provider call is introduced by this calculation change.
- The wider Monthly earnings panel sits beside Online payment channels on desktop and stacks first on mobile. Month tiles have larger amounts, padding and height; their columns follow the panel width. Channel panels keep their content height.
- Owner authorization, saved account association, loading/retry/provider-failure behavior and TEST context are retained.

Primary files: `services/api/app/Domain/Finance/VendorXenditWallet.php`, `apps/vendor-web/src/pages/FinancePages.tsx`, `packages/web-ui/src/xendit-wallet.tsx`, `packages/web-ui/src/finance-overview.css`. OpenAPI documents the changed monthly/yearly meaning, and TypeScript/Dart clients are regenerated. No migration or manual setup is required.

## Validation

- Finance and connection component tests: **57 passed**.
- Browser checks: **8 passed**, with **4 additional focused layout rechecks passed** after the channel panel height adjustment. Coverage includes available/access-denied states at 320, 1440 and 1920 px and Dark mode; removed row absent, twelve months retained, net labels/amounts correct, larger tiles, aligned desktop panels, wider monthly panel, mobile stacking and no overflow. Screenshots visually reviewed.
- Vendor lint/typecheck/build, Admin typecheck/build, focused PHP Pint/PHPStan, OpenAPI validation/contract assertions, generated TS build and generated Dart serializers/model/API analysis passed. Existing bundle-size and nine unused-model recommendations remain.
- Read-only verification against the selected local dataset returned **12 months**, **10 zero months**, and **₱66,709.00 annual net earnings**, matching Finance collections. Calculations remain available under a simulated unavailable balance gateway; no external provider call or financial write was made for this check.
- Added wallet assertions to the existing refund timeout/rejection/reconciliation feature flow, covering pending/failed refunds retaining principal and completed refunds reducing it. The focused isolated run is blocked during database setup by existing migration `2026_10_18_000000_void_refunded_collections_from_threshold.php:21`, which references deleted `RemittanceAssessmentService`: **1 setup error, 0 assertions**. No applied migration or test guard was bypassed. Test containers were stopped afterward.
- Scoped whitespace and authored-source secret checks passed. Full cross-client suites, live provider processing and device acceptance are not claimed.

Suggested commit: `fix(finance): show monthly net earnings in a wider card layout`.
