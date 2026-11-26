import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  final totals = standardSerializers.deserializeWith(
    CommissionOrderTotals.serializer,
    {'materials_value_centavos': 331383, 'estimated_commission_centavos': 828, 'final_commission_centavos': 5510},
  )!;
  if (totals.materialsValueCentavos != 331383 || totals.estimatedCommissionCentavos != 828 || totals.finalCommissionCentavos != 5510) {
    throw StateError('Monthly commission totals must preserve exact centavos.');
  }
  final month = standardSerializers.deserializeWith(
    CommissionBillingMonth.serializer,
    {
      'label': 'November 2026',
      'ends_on': '2026-11-30',
      'bills_at': '2026-11-30T16:05:00Z',
      'accrued_centavos': 12345,
      'held_centavos': 1000,
    },
  )!;
  final json = standardSerializers.serializeWith(
    CommissionBillingMonth.serializer,
    month,
  )! as Map<String, dynamic>;
  if (month.accruedCentavos != 12345 ||
      month.heldCentavos != 1000 ||
      month.billsAt != DateTime.utc(2026, 11, 30, 16, 5) ||
      json['ends_on'] != '2026-11-30') {
    throw StateError('Commission month must preserve exact centavos and Philippine billing boundaries.');
  }
  print('Commission billing Dart serialization passed.');
}
