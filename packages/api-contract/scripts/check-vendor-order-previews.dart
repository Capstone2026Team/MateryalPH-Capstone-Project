import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  final wire = <String, Object?>{
    'id': '019c6e27-e55b-73d1-87d8-4e01f1f75043',
    'reference': 'ORD-PREVIEWS',
    'vendor': {'id': '019c6e27-e55b-73d1-87d8-4e01f1f75044', 'name': 'Supply'},
    'submitted_at': '2026-11-23T01:00:00Z',
    'procurement_type': 'ITEM_BASED',
    'confirmation_source': null,
    'states': <Object>[],
    'fulfillment_method': 'PICKUP',
    'payment_method': 'ONLINE',
    'line_count': 2,
    'first_line': {
      'display_name': 'Steel bar',
      'image': {'url': 'https://example.test/historical.png', 'alt_text': null},
    },
    'item_previews': [
      {
        'id': '019c6e27-e55b-73d1-87d8-4e01f1f75045',
        'display_name': 'Steel bar',
        'image': {
          'url': 'https://example.test/current.png',
          'alt_text': 'Steel'
        },
      },
      {
        'id': '019c6e27-e55b-73d1-87d8-4e01f1f75046',
        'display_name': 'Cement',
        'image': null,
      },
    ],
    'materials_centavos': 10000,
    'delivery_centavos': 0,
    'commercial_total_centavos': 10000,
    'delivery_pending': false,
    'deadline': null,
    'expected_fulfillment_date': null,
  };
  final order =
      standardSerializers.deserializeWith(OrderSummary.serializer, wire)!;
  if (order.itemPreviews?.length != 2 ||
      order.itemPreviews!.first.image?.url !=
          'https://example.test/current.png' ||
      order.itemPreviews!.last.displayName != 'Cement' ||
      order.itemPreviews!.last.image != null ||
      order.firstLine.image?.url != 'https://example.test/historical.png') {
    throw StateError(
        'Current photo previews must stay separate from saved order history.');
  }
  final encoded =
      standardSerializers.serializeWith(OrderSummary.serializer, order) as Map;
  if ((encoded['item_previews'] as List).length != 2) {
    throw StateError('Every ordered preview must survive a client round trip.');
  }
  wire.remove('item_previews');
  if (standardSerializers
          .deserializeWith(OrderSummary.serializer, wire)!
          .itemPreviews !=
      null) {
    throw StateError(
        'Buyer responses must remain compatible without Vendor previews.');
  }
  print(
      'Dart Vendor order preview contract passed (current photo, null photo, Buyer compatibility).');
}
