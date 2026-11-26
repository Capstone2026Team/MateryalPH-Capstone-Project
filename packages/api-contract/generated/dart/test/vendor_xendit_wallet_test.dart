import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for VendorXenditWallet
void main() {
  final instance = VendorXenditWalletBuilder();
  // TODO add properties to the builder and call build()

  group(VendorXenditWallet, () {
    // String environment
    test('to test the property `environment`', () async {
      // TODO
    });

    // String currency
    test('to test the property `currency`', () async {
      // TODO
    });

    // String balanceStatus
    test('to test the property `balanceStatus`', () async {
      // TODO
    });

    // Safe reason for an unavailable balance. Access denial does not revoke the existing sub-account connection. No provider payload or credential is returned.
    // String balanceErrorCode
    test('to test the property `balanceErrorCode`', () async {
      // TODO
    });

    // Current provider CASH balance; null unless AVAILABLE.
    // int balanceCentavos
    test('to test the property `balanceCentavos`', () async {
      // TODO
    });

    // DateTime balanceCheckedAt
    test('to test the property `balanceCheckedAt`', () async {
      // TODO
    });

    // All-time online principal collected in MateryalPH after completed principal refunds
    // int recordedOnlineCollectionsCentavos
    test('to test the property `recordedOnlineCollectionsCentavos`', () async {
      // TODO
    });

    // Masked suffix of the associated sub-account.
    // String accountSuffix
    test('to test the property `accountSuffix`', () async {
      // TODO
    });

    // VendorXenditAccountDetails accountDetails
    test('to test the property `accountDetails`', () async {
      // TODO
    });

    // int year
    test('to test the property `year`', () async {
      // TODO
    });

    // int currentYear
    test('to test the property `currentYear`', () async {
      // TODO
    });

    // int earliestYear
    test('to test the property `earliestYear`', () async {
      // TODO
    });

    // Sum of the twelve monthly net online principal amounts after completed principal refunds. Buyer-paid processing fees and separately billed commission are excluded.
    // int annualEarningsCentavos
    test('to test the property `annualEarningsCentavos`', () async {
      // TODO
    });

    // BuiltList<VendorXenditWalletMonthsInner> months
    test('to test the property `months`', () async {
      // TODO
    });

  });
}
