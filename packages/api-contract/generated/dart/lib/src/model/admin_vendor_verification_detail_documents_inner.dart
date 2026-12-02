//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/admin_vendor_verification_detail_documents_inner_ocr_fields.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_vendor_verification_detail_documents_inner.g.dart';

/// A current, non-superseded submitted evidence version may contain ocr_document_number, a nullable string up to 64 characters from the scan of that permit or registration document. With permission to view private evidence, ocr_fields holds labelled values from the version's linked scan, separately from Vendor entries. Scanned dates are suggestions to confirm against the document. ID numbers and TINs appear by ending only. Legacy evidence can omit extracted fields.
///
/// Properties:
/// * [ocrFields]
@BuiltValue()
abstract class AdminVendorVerificationDetailDocumentsInner implements Built<AdminVendorVerificationDetailDocumentsInner, AdminVendorVerificationDetailDocumentsInnerBuilder> {
  @BuiltValueField(wireName: r'ocr_fields')
  AdminVendorVerificationDetailDocumentsInnerOcrFields? get ocrFields;

  AdminVendorVerificationDetailDocumentsInner._();

  factory AdminVendorVerificationDetailDocumentsInner([void updates(AdminVendorVerificationDetailDocumentsInnerBuilder b)]) = _$AdminVendorVerificationDetailDocumentsInner;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminVendorVerificationDetailDocumentsInnerBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminVendorVerificationDetailDocumentsInner> get serializer => _$AdminVendorVerificationDetailDocumentsInnerSerializer();
}

class _$AdminVendorVerificationDetailDocumentsInnerSerializer implements PrimitiveSerializer<AdminVendorVerificationDetailDocumentsInner> {
  @override
  final Iterable<Type> types = const [AdminVendorVerificationDetailDocumentsInner, _$AdminVendorVerificationDetailDocumentsInner];

  @override
  final String wireName = r'AdminVendorVerificationDetailDocumentsInner';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminVendorVerificationDetailDocumentsInner object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.ocrFields != null) {
      yield r'ocr_fields';
      yield serializers.serialize(
        object.ocrFields,
        specifiedType: const FullType.nullable(AdminVendorVerificationDetailDocumentsInnerOcrFields),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminVendorVerificationDetailDocumentsInner object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminVendorVerificationDetailDocumentsInnerBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'ocr_fields':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(AdminVendorVerificationDetailDocumentsInnerOcrFields),
          ) as AdminVendorVerificationDetailDocumentsInnerOcrFields?;
          if (valueDes == null) continue;
          result.ocrFields.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminVendorVerificationDetailDocumentsInner deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminVendorVerificationDetailDocumentsInnerBuilder();
    final serializedList = (serialized as Iterable<Object?>).toList();
    final unhandled = <Object?>[];
    _deserializeProperties(
      serializers,
      serialized,
      specifiedType: specifiedType,
      serializedList: serializedList,
      unhandled: unhandled,
      result: result,
    );
    return result.build();
  }
}


