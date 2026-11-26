# Vendor verification UI and ID OCR — 19 November 2026

## Result

Business Information keeps the existing verification steps and submission workflow. ID and business evidence use compact responsive upload rows, one instruction per document group, truncated filenames with full-name tooltips, and the existing private previews, statuses, correction reasons and version references. Tax Information groups TIN/VAT and BIR reference/fiscal month; month names replace numeric month entry. The shared semantic colors support Light, Dark and System appearance.

National ID, Driver’s License, Passport and UMID are the supported new ID choices for both legal identity and representatives. Other is rejected by canonical draft validation. Historical evidence is retained.

## OCR and privacy

- The existing upload pipeline validates content, scans for malware and stores the evidence privately before OCR runs.
- `POST /api/v1/vendors/onboarding/documents/{fileId}/extract-identity` reads an owned pending ID only. The web cookie/CSRF and Vendor account guards remain in place; both `vendor.onboarding.manage` and `vendor.onboarding.private_documents` are required. Foreign files, unsafe files and non-ID evidence are rejected.
- Local Tesseract/English data and the existing bounded image reader are reused. Product-compliance OCR retains its specialized passes and parser. No provider upload, new dependency, secret or permission is introduced.
- OCR returns labelled names and ID number suggestions, recognition confidence and provenance. It does not verify identity, infer private address/birth information, change declared identity, submit evidence, or approve a requirement.
- Unnamed review inputs stay separate from the saved form. **Use reviewed details** explicitly applies corrections to the existing legal-name/ID fields. Replaced files and changed ID types invalidate stale responses. ID numbers have the shared Show/Hide control.
- Failed/unavailable extraction supports retry and manual entry. PDF uploads remain accepted with manual entry; automatic reading supports JPG/PNG images.
- The new `vendor_identity_extractions` table holds encrypted suggestions and provenance separately from declared information. It has restrictive foreign keys, status/type/confidence constraints and the existing immutable-history trigger. Raw text exists only during parsing. Audits include identifiers/type/status, never names or ID numbers. Responses use `private, no-store`. Extraction-linked evidence remains private and retained if a draft attachment is removed; it cannot be opened through the pending-file endpoint afterward.

## Changed areas

- Vendor Business Information: `apps/vendor-web/src/pages/PhaseThreeVendorPages.tsx`, API wrapper and navigation/component/browser tests.
- Shared controls: `packages/web-ui/src/onboarding-fields.tsx`, `identity-extraction-review.tsx` and exports.
- API: onboarding controller/service/routes, extraction Form Request, supported-ID validation and service binding.
- OCR: `IdentityTextParser`, `IdentityTextExtractor`, `TesseractIdentityTextExtractor`, shared `TesseractImageReader`, and existing compliance adapter regression coverage.
- Migration: `services/api/database/migrations/2026_11_19_000000_create_vendor_identity_extractions.php`.
- OpenAPI, regenerated TypeScript/Dart clients, Vendor route-contract assertions and Dart serialization check.
- Vendor workflow documents the owner-requested refinement.

## Verification

| Check | Exact result |
| --- | --- |
| ID parser, real synthetic ID OCR, existing compliance OCR | 10 tests, 81 assertions passed in Docker, with no skips. Real Tesseract read all four synthetic ID types. |
| New migration | Applied successfully in the isolated test database, 106.28 ms. Development database unchanged. |
| Focused Vendor navigation and OCR review | 114 tests passed across 2 files. |
| Full Vendor suite | 1,003 passed, 3 failed across 107 files; all three failing files passed on isolated rerun: 99 tests. The failures concerned tutorial timing, a mixer link and a Buyer photo. This is not a fresh all-green full-suite run. |
| Full Admin suite | 400 tests passed across 55 files. |
| Browser OCR review, responsive layout and themes | 6 cases passed: 320px, 390px and 1440px, each in Light and Dark. Assertions cover unchanged declared values before review, correction/apply, supported options, number reveal and no horizontal overflow. Screenshots cover extraction, ID, tax and business evidence. |
| Vendor/Admin lint, typecheck and production builds | Passed. Builds retain the existing chunk-size advisory. |
| PHPStan | Passed, no errors. |
| Pint | Passed for all 16 changed/new backend files. |
| OpenAPI validation | Passed with 9 unused-model recommendations. |
| Vendor route contract | Passed, including the new authenticated extraction operation and supported result schema. |
| TypeScript client build | Passed. |
| Dart serializers and focused generated-model analysis | Passed; all four result statuses and nullable confidence round-trip. No issues in the 5 new model files. |
| Compose | Application and isolated-test configurations validated without printing environment values. |
| Whitespace and secret scans | Whitespace passed; changed OCR/Vendor source directories and shared UI input scan found no leaks. The required staged scan passed with 0 staged bytes. |

Local logs and browser screenshots are saved under the ignored `.tmp/identity-verification/` directory.

## Blocked API gate and remaining acceptance

`php artisan test --compact --filter=test_id_ocr` attempted both new API security tests. Both stopped with 0 assertions while `RefreshDatabase` ran `2026_10_18_000000_void_refunded_collections_from_threshold.php`: it references the already-deleted `RemittanceAssessmentService.php`. This predates the OCR change and was not repaired by editing an applied historical migration. The new table migration was validated independently against the isolated schema. Full API/security acceptance remains blocked until the existing finance-migration dependency is resolved.

After that repair, run the new API tests and full API suite in the isolated container:

```powershell
docker exec materyalph_phase1_test-api-test-1 php artisan test --compact --filter=test_id_ocr
docker exec materyalph_phase1_test-api-test-1 php artisan test
```

Before using OCR in an existing development environment, apply the new migration through the normal migration process. The existing `COMPLIANCE_OCR_DRIVER=tesseract`, `COMPLIANCE_OCR_BINARY` and `COMPLIANCE_OCR_TIMEOUT_SECONDS` configuration is reused; the supplied API image already installs Tesseract and English data. No new key is needed. Native host PHP in this session lacked GD; engine tests used the supplied Docker image.

Browser tests use API fixtures and synthetic images; they do not prove live private-storage/scanner acceptance, real-document accuracy, or deployed readiness. Buyer application tests were not run because no Buyer behavior changed; the regenerated Dart ID models were analyzed and serialization-tested. Nothing was deployed, committed or pushed.

Suggested commit: `feat(vendor): streamline verification and add private ID OCR`
