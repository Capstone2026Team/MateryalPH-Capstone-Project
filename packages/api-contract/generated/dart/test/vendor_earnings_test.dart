import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for VendorEarnings
void main() {
  final instance = VendorEarningsBuilder();
  // TODO add properties to the builder and call build()

  group(VendorEarnings, () {
    // bool demo
    test('to test the property `demo`', () async {
      // TODO
    });

    // String environment
    test('to test the property `environment`', () async {
      // TODO
    });

    // String notice
    test('to test the property `notice`', () async {
      // TODO
    });

    // Net sales, matching Vendor Dashboard net_sales_centavos and Admin net merchandise value: confirmed order value less completed principal refunds and confirmed cash reimbursements; cancelled and fully refunded sales contribute zero. Uses the first CONFIRMED timestamp, falling back to accepted_at then created_at for historical confirmed orders. Buyer processing fees are excluded. Product values plus delivery less breakdown.sales.refunds_centavos equal this total.
    // int commercialSalesCentavos
    test('to test the property `commercialSalesCentavos`', () async {
      // TODO
    });

    // int includedVatCentavos
    test('to test the property `includedVatCentavos`', () async {
      // TODO
    });

    // Verified online principal less confirmed refunded principal, attributed to the original payment date; fully refunded principal contributes zero.
    // int onlineCollectionsCentavos
    test('to test the property `onlineCollectionsCentavos`', () async {
      // TODO
    });

    // Confirmed online refunds, including their refunded Buyer fees, attributed to the original payment date. Pending and failed refunds do not reduce collections.
    // int onlineRefundsCentavos
    test('to test the property `onlineRefundsCentavos`', () async {
      // TODO
    });

    // int buyerProcessingFeesCentavos
    test('to test the property `buyerProcessingFeesCentavos`', () async {
      // TODO
    });

    // int physicalCollectionsCentavos
    test('to test the property `physicalCollectionsCentavos`', () async {
      // TODO
    });

    // Signed commission earnings less approved credits, by earned_at and approved_at respectively; shared with Admin Finance. Can be negative in a credit-only period.
    // int earnedCommissionCentavos
    test('to test the property `earnedCommissionCentavos`', () async {
      // TODO
    });

    // int estimatedCommissionCentavos
    test('to test the property `estimatedCommissionCentavos`', () async {
      // TODO
    });

    // int unpaidStatementsCentavos
    test('to test the property `unpaidStatementsCentavos`', () async {
      // TODO
    });

    // VendorEarningsBreakdown breakdown
    test('to test the property `breakdown`', () async {
      // TODO
    });

    // VendorEarningsProducts products
    test('to test the property `products`', () async {
      // TODO
    });

    // VendorEarningsTrend trend
    test('to test the property `trend`', () async {
      // TODO
    });

  });
}
