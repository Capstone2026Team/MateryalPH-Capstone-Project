import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  final fixture = <String, Object?>{
    'environment': 'TEST',
    'currency': 'PHP',
    'year': 2026,
    'current_year': 2026,
    'earliest_year': 2025,
    'annual_earnings_centavos': 100000,
    'months': List.generate(
        12,
        (index) => <String, Object?>{
              'month': '2026-${(index + 1).toString().padLeft(2, '0')}',
              'earnings_centavos': index == 9 ? 100000 : 0,
              'online_collections_centavos': index == 9 ? 75000 : 0,
              'physical_collections_centavos': index == 9 ? 25000 : 0,
              'payment_count': index == 9 ? 3 : 0,
            }),
  };
  final parsed = standardSerializers.deserializeWith(
      VendorMonthlyEarnings.serializer, fixture)!;
  if (parsed.months.length != 12 ||
      parsed.months[9].earningsCentavos != 100000 ||
      parsed.months[9].onlineCollectionsCentavos != 75000 ||
      parsed.months[9].physicalCollectionsCentavos != 25000 ||
      parsed.months[9].paymentCount != 3 ||
      parsed.months
              .fold<int>(0, (sum, month) => sum + month.earningsCentavos) !=
          parsed.annualEarningsCentavos) {
    throw StateError(
        'Monthly earnings amounts did not survive deserialization.');
  }
  final encoded = standardSerializers.serializeWith(
      VendorMonthlyEarnings.serializer, parsed) as Map<String, Object?>;
  if (encoded['annual_earnings_centavos'] !=
          fixture['annual_earnings_centavos'] ||
      (encoded['months'] as List).length != 12) {
    throw StateError('Monthly earnings did not serialize correctly.');
  }
  print('Monthly earnings Dart serialization passed.');
}
