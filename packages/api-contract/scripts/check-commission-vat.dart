import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  for (final vat in [2143, 0]) {
    final wire = {'commission_exclusive_centavos': 20000 - vat, 'vat_centavos': vat, 'total_inclusive_centavos': 20000};
    final tax = standardSerializers.deserializeWith(CommissionStatementTaxBreakdown.serializer, wire)!;
    final json = standardSerializers.serializeWith(CommissionStatementTaxBreakdown.serializer, tax)! as Map<String, dynamic>;
    if (tax.vatCentavos != vat || tax.commissionExclusiveCentavos + tax.vatCentavos != 20000 || json['total_inclusive_centavos'] != 20000) {
      throw StateError('Commission VAT must preserve original integer centavos and the VAT-inclusive fee.');
    }
  }
  print('Commission VAT Dart serialization passed.');
}
