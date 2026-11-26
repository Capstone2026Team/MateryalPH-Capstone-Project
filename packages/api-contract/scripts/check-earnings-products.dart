import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  final wire = <String, Object?>{
    'listing_id': null,
    'name': 'Material',
    'category': 'Materials',
    'sku': null,
    'orders': 1,
    'value_centavos': 600000,
    'vat_centavos': 0,
    'delivery_centavos': 66667,
    'total_centavos': 666667,
  };
  final product = standardSerializers.deserializeWith(
    VendorEarningsProduct.serializer,
    wire,
  )!;
  if (product.deliveryCentavos != 66667 ||
      product.totalCentavos != product.valueCentavos + product.deliveryCentavos) {
    throw StateError(
      'Product sales, allocated delivery and total must decode exactly.',
    );
  }
  final encoded = standardSerializers.serializeWith(
    VendorEarningsProduct.serializer,
    product,
  ) as Map<String, Object?>;
  for (final entry in wire.entries) {
    if (encoded[entry.key] != entry.value) {
      throw StateError('Product field ${entry.key} did not round-trip.');
    }
  }
  print('Earnings product delivery Dart contract checks passed.');
}
