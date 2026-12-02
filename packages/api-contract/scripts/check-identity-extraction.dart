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

  final draft = standardSerializers.deserializeWith(
    VendorVerificationPrivateDraftEnvelope.serializer,
    {
      'data': {'identity_id_number': 'DEMO-1234', 'tin': '123-456-789-000'},
      'meta': <String, Object?>{},
      'errors': <Object?>[],
    },
  )!.data;
  if (draft.identityIdNumber != 'DEMO-1234' || draft.tin != '123-456-789-000' || draft.representativeIdNumber != null) {
    throw StateError('Private verification draft fields did not deserialize.');
  }
  print('Dart private verification draft contract passed.');

  final draftReset = standardSerializers.deserializeWith(
    VendorVerificationDraft.serializer,
    {
      'lock_version': 2,
      'form_state': '{}',
      'remove_pending_document_keys': ['identity_back_evidence', 'bir_cor'],
    },
  )!;
  final encoded = standardSerializers.serializeWith(VendorVerificationDraft.serializer, draftReset) as Map;
  if ((encoded['remove_pending_document_keys'] as List).join(',') != 'identity_back_evidence,bir_cor') {
    throw StateError('Draft reset keys did not round-trip.');
  }
  print('Dart verification draft reset contract passed.');
}
