import 'package:materyalph_api_client/materyalph_api_client.dart';

void check(bool value, String message) {
  if (!value) throw StateError(message);
}

void main() {
  final wire = <String, Object?>{
    'demo': true,
    'environment': 'TEST',
    'notice': 'Internal operational report.',
    'commercial_sales_centavos': 100000,
    'included_vat_centavos': 0,
    'online_collections_centavos': 75000,
    'online_refunds_centavos': 25000,
    'buyer_processing_fees_centavos': 0,
    'physical_collections_centavos': 0,
    'earned_commission_centavos': 0,
    'estimated_commission_centavos': 0,
    'unpaid_statements_centavos': 0,
    'breakdown': {
      'sales': {
        'orders': 1,
        'materials_before_discount_centavos': 100000,
        'vendor_discounts_centavos': 0,
        'materials_after_discount_centavos': 100000,
        'delivery_centavos': 0,
        'refunds_centavos': 25000,
      },
      'online': {
        'payments': 1,
        'principal_paid_centavos': 100000,
        'refunded_principal_centavos': 25000,
      },
      'physical': {
        'records': 0,
        'cash_on_delivery_centavos': 0,
        'in_store_centavos': 0,
        'unrecorded_centavos': 0,
        'unrecorded_orders': 0,
      },
    },
    'products': {'items': <Object?>[], 'total': 0, 'truncated': false},
    'trend': {
      'granularity': 'DAY',
      'timezone': 'Asia/Manila',
      'from': '2026-11-01',
      'to': '2026-11-01',
      'days': 1,
      'points': <Object?>[],
      'previous': null,
    },
  };
  final earnings = standardSerializers.deserializeWith(
    VendorEarnings.serializer,
    wire,
  )!;
  check(earnings.onlineCollectionsCentavos == 75000, 'Cash revenue preserves integer principal.');
  check(
    earnings.breakdown.online.principalPaidCentavos - earnings.breakdown.online.refundedPrincipalCentavos == earnings.onlineCollectionsCentavos,
    'Completed principal refunds reconcile exactly to cash revenue.',
  );
  final encoded = standardSerializers.serializeWith(VendorEarnings.serializer, earnings) as Map;
  for (final key in ['simulated_cwt_centavos', 'estimated_remittance_cash_centavos', 'remittance_collections_centavos', 'remittance_refunds_centavos']) {
    check(!encoded.containsKey(key), 'Retired field $key must not be serialized.');
  }
  print('Dart cash revenue serialization passed without withholding/remittance fields.');
}
