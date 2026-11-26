import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  for (final status in ['EXTRACTED', 'FAILED', 'UNAVAILABLE', 'UNSUPPORTED']) {
    final wire = <String, Object?>{
      'id': '019b0000-0000-7000-8000-000000000001',
      'file_id': '019b0000-0000-7000-8000-000000000002',
      'id_type': 'NATIONAL_ID',
      'source': 'OCR',
      'provider': 'TESSERACT',
      'status': status,
      'confidence': status == 'EXTRACTED' ? 0.9 : null,
      'suggestions': status == 'EXTRACTED'
          ? {'surname': 'SAMPLE', 'first_name': 'PERSON', 'id_number': 'DEMO-1234'}
          : <String, Object?>{},
    };
    final result = standardSerializers.deserializeWith(VendorIdentityExtraction.serializer, wire)!;
    final encoded = standardSerializers.serializeWith(VendorIdentityExtraction.serializer, result) as Map;
    if (encoded['status'] != status || encoded['id_type'] != 'NATIONAL_ID') {
      throw StateError('ID extraction status or type did not round-trip.');
    }
    if (status == 'EXTRACTED' && result.suggestions.idNumber != 'DEMO-1234') {
      throw StateError('Editable ID suggestions were lost.');
    }
    if (encoded.containsKey('text') || encoded.containsKey('raw_text')) {
      throw StateError('Raw OCR text must not be exposed.');
    }
  }
  print('Dart ID extraction contract passed: supported statuses, nullable confidence and structured suggestions.');
}
