# Light and Dark Mode

Implemented across Admin, Vendor and Buyer using the existing shared design tokens. No database migration, API contract change, provider credential or new dependency is required. Existing authentication and authorization remain in place; the clients read the opaque account ID from existing authorized responses only to scope local presentation preferences.

## Controls and persistence

- Admin and Vendor: open Account profile options, then Appearance. Choose the labeled Light, Dark or System option; the current choice has an accent outline and checkmark. Native radio controls support Tab and arrow keys, with a separate visible focus ring. Landing, sign-in, registration, invitation and password-recovery pages do not expose a theme selector (owner request, 2026-11-23).
- Buyer: Profile → Account Setting → Appearance.
- Light, Dark and System are available. System is the default and updates while the app is open. Each account's choice survives sign-out and later sign-in on the same browser/device. Web tabs synchronize changes for the same portal/account. Storage holds display preferences and opaque IDs only; tokens remain in their existing protected stores.
- Preferences are local to the browser/device. Cross-device synchronization is outside this change. If storage is unavailable, switching still works for the current session; Buyer offers an explicit save retry.
- Existing guest preferences remain compatible and carry into an account with no saved preference. An existing account preference takes precedence.

## Implementation coverage

`packages/design-tokens/tokens.json` generates both web palettes, Buyer color constants, shared map styles and the portals' pre-paint initialization script. `packages/web-ui` owns one provider/control for both portals. Buyer uses one theme factory and context-bound palette, including system bars. Components retain their existing layout, routes and behavior.

The semantic-color migration covers navigation, headers, cards, tables, inputs, validation and status messages, menus, dialogs, sheets, charts, maps, loading/offline/empty states, procurement, messaging, projects, orders, finance and account screens. Filled actions retain contrasting labels. Provider marks, fixed tier marker artwork and scannable authenticator QR codes retain their required colors. Map appearance changes preserve the map instance/camera.

## Automated checks

Run the following from the repository root unless a working directory is shown:

```powershell
node packages/design-tokens/scripts/generate.mjs --check
node --test packages/design-tokens/scripts/contrast.test.mjs
# From each of apps/vendor-web and apps/admin-web:
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test -- --run
npm.cmd run build
# From apps/vendor-web:
npm.cmd run test:e2e -- e2e/themes.spec.ts --project=chromium-320 --project=chromium-768 --project=chromium-1440 --output=test-results/themes --reporter=list
# From apps/buyer-mobile:
flutter analyze --no-pub
flutter test --no-pub --concurrency=2
git diff --check
```

The new web tests cover system changes, explicit overrides, remount persistence, separate accounts/portals, cross-tab changes, invalid storage, unavailable storage and unsaved input. Buyer tests cover saved account preferences, invalid values, phone/tablet layouts, system defaults, explicit changes, mounted dialogs and unsaved input. Token tests enforce 4.5:1 contrast for text, actions, status pairs and accent labels. Browser tests cover both portals at 320px, 768px and 1440px, refresh persistence, system changes, form preservation and modal colors.

## Manual acceptance

On Android and iOS devices, check the appearance selector, an app restart, sign-out/sign-in, OS appearance changes, status/navigation bars, native maps and authenticator QR scanning. Exercise representative authenticated dashboards, charts, table filters, mobile drawers, popup menus, validation, destructive confirmations, offline/retry states and file/image previews in both modes. Check large text and reduced motion. Live provider-rendered content retains provider-controlled styling where applicable.

Web screenshots are saved under the ignored `apps/vendor-web/test-results/themes-final/` directory. Existing golden references were preserved; the established light appearance passes the reference-image checks.

## Validation results — 2026-11-19

| Check | Result |
| --- | --- |
| Vendor lint, typecheck and production build | Passed |
| Vendor full component/unit suite | 105 files, 993 tests passed |
| Vendor final affected-component rerun | 4 files, 40 tests passed |
| Admin lint, typecheck and production build | Passed |
| Admin full component/unit suite | 55 files, 400 tests passed |
| Admin final affected-component rerun | 4 files, 23 tests passed |
| Buyer full suite | 757 passed, 1 skipped |
| Buyer final static analysis | No issues found |
| Buyer final contrast/account/project/theme rerun | 75 tests passed |
| Responsive browser theme checks | 6 passed across both portals at 320px, 768px and 1440px |
| Shared palette contrast tests | 2 passed |
| Generated token consistency | Passed |
| OpenAPI validation | Passed; 9 unused-model recommendations |
| Working-tree diff secret scan | Passed, no leaks found |
| Staged secret scan | Passed; staging area empty |
| Whitespace/diff check | Passed |

The final contrast and sign-in preference refinements passed the focused reruns above. Browser screenshots were visually inspected. Production builds emit non-blocking large-chunk warnings. Backend PHP/database suites and deployed/device/provider acceptance were outside this UI verification; the manual checks above remain required before claiming live acceptance.

## Theme selector placement and design — 2026-11-23

Admin and Vendor expose the shared Appearance selector only in the authenticated portal account menu. Public landing, login, registration, Google registration, email verification, invitation and password-recovery layouts have no selector. The portal control uses three icon-and-label radio options with an accent outline, checkmark, touch-sized targets and visible keyboard focus. Existing account persistence, System behavior and form state are preserved. No API, migration, authorization, credential or dependency change is required.

| Check | Result |
| --- | --- |
| Vendor lint, typecheck and production build | Passed |
| Vendor full component/unit suite | 107 files, 1,020 tests passed |
| Admin lint, typecheck and production build | Passed |
| Admin full component/unit suite | 55 files, 400 tests passed |
| Public-page browser checks | 6 passed across both portals at 320px, 768px and 1440px |
| Portal appearance browser checks | 6 passed at the same widths; native arrow keys, focus ring, target sizes, viewport fit, persistence, form state and dialog colors verified |
| Affected-file secret scan | Passed, no leaks found |
| Affected-file whitespace/diff check | Passed |

Browser screenshots were visually inspected. Production builds retain non-blocking large-chunk warnings. Backend, Buyer mobile, deployed and live-provider checks were outside this shared web UI change.
