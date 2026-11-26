import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for VendorMonthlyEarningsMonthsInner
void main() {
  final instance = VendorMonthlyEarningsMonthsInnerBuilder();
  // TODO add properties to the builder and call build()

  group(VendorMonthlyEarningsMonthsInner, () {
    // String month
    test('to test the property `month`', () async {
      // TODO
    });

    // Online collections plus physical collections for this month.
    // int earningsCentavos
    test('to test the property `earningsCentavos`', () async {
      // TODO
    });

    // Verified online principal less completed principal refunds by original paid date in Asia/Manila.
    // int onlineCollectionsCentavos
    test('to test the property `onlineCollectionsCentavos`', () async {
      // TODO
    });

    // Recorded COD and In-Store COLLECTION receipts by recorded_at in Asia/Manila using the Finance overview scope.
    // int physicalCollectionsCentavos
    test('to test the property `physicalCollectionsCentavos`', () async {
      // TODO
    });

    // Verified online payments plus recorded physical collection receipts.
    // int paymentCount
    test('to test the property `paymentCount`', () async {
      // TODO
    });

  });
}
