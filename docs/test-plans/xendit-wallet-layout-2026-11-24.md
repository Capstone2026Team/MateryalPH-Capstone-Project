# Xendit wallet layout follow-up — 24 November 2026

The Owner requested removal of the popup's repeated TEST-login explanation and dashboard button, plus a cleaner wallet card.

## Changes

- Removed that paragraph and duplicate dashboard action from the management popup. The main wallet's dashboard button remains available.
- Moved the shared store-to-Xendit connection graphic beside the account name and reduced its size. Kept its accessible connection description and visible labels.
- Grouped account details into two columns, separated the action row with a divider, and removed duplicate saved-connection copy. Retained the TEST/DEMO label.
- Grouped balance and update time, adjusted panel proportions and reduced excess space. Wallet sections stack below 1100px and adapt to Light/Dark themes.
- Preserved account management, verification, confirmation, loading/retry/error states, financial calculations and Owner authorization. This is presentation-only: no API contract, generated client, migration, provider action, account connection or financial record change.

Shared implementation: `packages/web-ui/src/xendit-account-manager.tsx`, `xendit-wallet.tsx`, `finance-overview.css`. Vendor integration: `apps/vendor-web/src/pages/FinancePages.tsx`. Updated existing popup/component and browser expectations; no new test cases were added for the visual changes. Vendor Workflow and UI planner record the presentation follow-up.

## Validation

- Vendor `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`: passed. Build retains the existing large-chunk advisory.
- `npm.cmd run test -- --run src/pages/FinancePages.test.tsx src/pages/XenditConnection.test.tsx src/pages/XenditAccountManager.test.tsx`: **63 passed**. Existing jsdom navigation and compiler-option warnings remain.
- Admin `npm.cmd run typecheck` and `npm.cmd run build`: passed against the shared UI changes.
- Gitleaks scan of the six changed implementation/test sources: 127.57 KB, no leaks. Staged scan was empty (zero commits/bytes) with no leaks; this is not a repository-history scan. No credentials, provider payloads or production data were used.
- Targeted whitespace/diff review passed. Existing unrelated workspace changes were retained.
- Browser validation uses mocked API responses at 320px, 1440px, 1920px and Dark, including available/unavailable balances, removed popup content, account preview, cancellation and focus restoration. The first run passed seven cases; its final case showed a blank page during an overlapping rebuild. The final run against a separate, stable copy of the finished build passed **all 8 checks**. Two additional mobile/desktop checks also passed after the compact labels were kept on one line. Screenshots of the wallet and popup were inspected in mobile, desktop and Dark layouts.

No manual setup is required for this presentation change. These checks do not represent a real Xendit account switch or live-provider acceptance.

Suggested commit: `style(finance): simplify Xendit wallet layout`

## Account ID visibility follow-up

The Owner requested an eye icon beside the masked Account ID. The shared `xendit-account-manager.tsx` now provides a masked-by-default show/hide control with Eye/EyeOff icons, accessible labels, pressed state, a controlled value and a 44px target. A changed account ID remounts the visibility state. Expanded management details retain their existing full identifier. `finance-overview.css` keeps the control and wrapping value together and stacks narrow account-detail lists below a 300px panel width. The existing wallet browser flow now checks keyboard reveal and pointer hide.

This is a local presentation state using the existing Owner-authorized response. No API contract, migration, provider call, financial calculation or authorization rule changes; no persisted visibility preference or manual setup.

Validation: Vendor lint/typecheck/build passed; **52 component tests passed** across Finance and account management. Admin typecheck passed. Scoped Gitleaks scanned 55.10 KB with no leaks; staged scan was empty. Targeted diff/whitespace review passed. **3 browser checks passed** at 320px, 1920px and Dark, including keyboard reveal, pointer hide, restored masking and the existing account-management flow. Screenshots were inspected. Existing jsdom navigation and build chunk-size advisories remain.

Suggested commit: `feat(finance): toggle Xendit account ID visibility`
