# Shared Buyer and Vendor registration email

Owner request: 18 November 2026. One Buyer account and one Vendor account may use the same email, including an active Vendor registering in Buyer mobile. These remain separate accounts with independent credentials, verification, profiles, status and sessions.

## Implementation

- `services/api/app/Domain/Identity/AccountEmail.php` centralizes same-role and Admin email conflicts. Registration, sign-in, Google links, invitations, email changes and recovery resolve the intended account type. Existing authorization, MFA and Vendor activation gates remain in effect.
- `2026_11_18_000000_allow_buyer_vendor_shared_email.php` replaces global email uniqueness with case-insensitive Buyer/Admin and Vendor/Admin unique indexes. Admin addresses occupy both namespaces. Existing Google links are backfilled with account type and protected by a matching composite foreign key. Rollback refuses shared identities rather than removing accounts.
- Email codes are issued and invalidated per user. Verification and password recovery select the route-authorized account. Vendor deletion invalidates only that Vendor's codes. Verification email subjects and content identify the account type.
- Vendor registration explains email reuse. Buyer/Vendor workflows and architecture document the owner decision. OpenAPI registration behavior is updated, with regenerated TypeScript and Dart clients; request and response fields and routes are unchanged.
- Owner follow-up: removed the Buyer registration email-reuse helper text and restored its screenshot. The existing authentication/account screenshot test passed after removal; email reuse behavior is unchanged.

## Automated checks

- Focused API regression: **94 tests passed, 965 assertions**, including both registration directions, simultaneous verification, wrong-account passwords/codes, recovery/session isolation, Google reuse, staff invitations, email changes, deletion, database constraints and populated-schema migration.
- Full API `php artisan test --compact`: **951 passed, 4 failed, 1 warning, 19,821 assertions**. Three failures (`PhaseSixteenGeoAnalyticsTest`, `ProductAnalyticsTest`, `VendorEarningsTrendTest`) referenced the `store_view_days` table introduced by concurrent workspace changes after this run's migrations had loaded. `PhaseTwelveFulfillmentTest` also reported a temporarily unavailable private evidence file. Rerunning the four failing methods with the current migrations passed **4 tests / 222 assertions**. The entire API suite was not repeated; the initial warning and the requirement for a clean full release run remain recorded.
- API PHPStan: **no errors**, using `vendor/bin/phpstan analyse --memory-limit=512M --no-progress` in the isolated test container. Full `vendor/bin/pint --test`: **931 files passed**.
- Vendor web: lint, typecheck and build passed; **105 test files / 1,021 tests passed**.
- Admin web: lint, typecheck and build passed; **55 test files / 411 tests passed**.
- OpenAPI validation passed with eight unused-schema recommendations. Both clients regenerated; TypeScript client build, account contract checks and web password recovery contract checks passed.
- Buyer `flutter analyze --no-pub`: **no issues**. The full Buyer run reported **748 passed, 1 skipped, 2 failed**: its old cold-start Google guidance assertion and the registration golden. Both expectations were updated for the intended behavior; the registration image was visually reviewed. Rerunning `flutter test --no-pub test/auth_presentation_test.dart test/buyer_app_test.dart test/ui_capture_test.dart --concurrency=1 --reporter expanded` passed **all 32 tests**, including both previously failing cases. The entire Buyer suite was not repeated after these expectation updates.
- Compose validation, `git diff --check`, staged secret scan and scans of unstaged changes/new PHP files passed. The staged scan inspected zero bytes because nothing was staged.

## Local setup and manual acceptance

The migration was applied successfully to the local Docker API in the `development` environment (batch 86), and its queue worker was reloaded. There are no new configuration keys. A hosted release must run the normal migration and worker reload steps. No hosted deployment was performed.

Other Store viewership changes were being edited and regenerated in the shared workspace during checks. Their generated Dart dashboard builder was rebuilt from its current source so Buyer tests could compile, preserving those changes. One focused rerun exhausted temporary disk space; after its temporary output was released, the serial rerun above passed.

1. Register a Vendor account using an existing Buyer's email. Verify the Vendor code, sign in and complete the existing Vendor onboarding/activation requirements.
2. Register through Buyer mobile using an active Vendor's email. Verify the Buyer code and sign in to Buyer mobile.
3. Keep both verification/recovery flows open. Confirm each account's email identifies its role and its code works only in the corresponding flow. Confirm resetting one password signs out only that account.
4. Repeat with the same Google identity in both sign-up flows. Confirm each application returns to its own account and retained history.
5. Confirm a duplicate registration within the same account type is rejected. Confirm an Admin email cannot register a public account.

Real mailbox delivery, live Google provider interaction and physical-device acceptance remain manual; automated provider checks use fakes.

Suggested commit: `fix(auth): allow buyer and vendor accounts to share an email`.
