import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for VendorVerificationDraftTaxProfile
void main() {
  final instance = VendorVerificationDraftTaxProfileBuilder();
  // TODO add properties to the builder and call build()

  group(VendorVerificationDraftTaxProfile, () {
    // String taxpayerKey
    test('to test the property `taxpayerKey`', () async {
      // TODO
    });

    // Combined 9-digit TIN and 3 to 5 digit branch code; use 000 when no branch code applies.
    // String tin
    test('to test the property `tin`', () async {
      // TODO
    });

    // String birCorReference
    test('to test the property `birCorReference`', () async {
      // TODO
    });

    // String entityClass
    test('to test the property `entityClass`', () async {
      // TODO
    });

    // String registrationCategory
    test('to test the property `registrationCategory`', () async {
      // TODO
    });

    // String vatCategory
    test('to test the property `vatCategory`', () async {
      // TODO
    });

    // int fiscalYearStartMonth
    test('to test the property `fiscalYearStartMonth`', () async {
      // TODO
    });

    // Legacy optional attestation. Store Verification submission, Admin document approval and Store Activation do not require it. Existing attestation history is retained.
    // bool ownerAttested
    test('to test the property `ownerAttested`', () async {
      // TODO
    });

  });
}
