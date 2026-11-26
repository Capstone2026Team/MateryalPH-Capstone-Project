//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/vendor_business_evidence_suggestions.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_business_evidence_extraction.g.dart';

/// VendorBusinessEvidenceExtraction
///
/// Properties:
/// * [fileId]
/// * [requirementKey]
/// * [status]
/// * [confidence]
/// * [suggestions]
@BuiltValue()
abstract class VendorBusinessEvidenceExtraction implements Built<VendorBusinessEvidenceExtraction, VendorBusinessEvidenceExtractionBuilder> {
  @BuiltValueField(wireName: r'file_id')
  String get fileId;

  @BuiltValueField(wireName: r'requirement_key')
  VendorBusinessEvidenceExtractionRequirementKeyEnum get requirementKey;
  // enum requirementKeyEnum {  bir_cor,  business_registration,  lgu_permit,  };

  @BuiltValueField(wireName: r'status')
  VendorBusinessEvidenceExtractionStatusEnum get status;
  // enum statusEnum {  EXTRACTED,  FAILED,  UNAVAILABLE,  };

  @BuiltValueField(wireName: r'confidence')
  num? get confidence;

  @BuiltValueField(wireName: r'suggestions')
  VendorBusinessEvidenceSuggestions get suggestions;

  VendorBusinessEvidenceExtraction._();

  factory VendorBusinessEvidenceExtraction([void updates(VendorBusinessEvidenceExtractionBuilder b)]) = _$VendorBusinessEvidenceExtraction;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorBusinessEvidenceExtractionBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorBusinessEvidenceExtraction> get serializer => _$VendorBusinessEvidenceExtractionSerializer();
}

class _$VendorBusinessEvidenceExtractionSerializer implements PrimitiveSerializer<VendorBusinessEvidenceExtraction> {
  @override
  final Iterable<Type> types = const [VendorBusinessEvidenceExtraction, _$VendorBusinessEvidenceExtraction];

  @override
  final String wireName = r'VendorBusinessEvidenceExtraction';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorBusinessEvidenceExtraction object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'file_id';
    yield serializers.serialize(
      object.fileId,
      specifiedType: const FullType(String),
    );
    yield r'requirement_key';
    yield serializers.serialize(
      object.requirementKey,
      specifiedType: const FullType(VendorBusinessEvidenceExtractionRequirementKeyEnum),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(VendorBusinessEvidenceExtractionStatusEnum),
    );
    yield r'confidence';
    yield object.confidence == null ? null : serializers.serialize(
      object.confidence,
      specifiedType: const FullType.nullable(num),
    );
    yield r'suggestions';
    yield serializers.serialize(
      object.suggestions,
      specifiedType: const FullType(VendorBusinessEvidenceSuggestions),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorBusinessEvidenceExtraction object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorBusinessEvidenceExtractionBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'file_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fileId = valueDes;
          break;
        case r'requirement_key':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorBusinessEvidenceExtractionRequirementKeyEnum),
          ) as VendorBusinessEvidenceExtractionRequirementKeyEnum;
          result.requirementKey = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorBusinessEvidenceExtractionStatusEnum),
          ) as VendorBusinessEvidenceExtractionStatusEnum;
          result.status = valueDes;
          break;
        case r'confidence':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.confidence = valueDes;
          break;
        case r'suggestions':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorBusinessEvidenceSuggestions),
          ) as VendorBusinessEvidenceSuggestions;
          result.suggestions.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorBusinessEvidenceExtraction deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorBusinessEvidenceExtractionBuilder();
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


class VendorBusinessEvidenceExtractionRequirementKeyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'bir_cor')
  static const VendorBusinessEvidenceExtractionRequirementKeyEnum birCor = _$vendorBusinessEvidenceExtractionRequirementKeyEnum_birCor;
  @BuiltValueEnumConst(wireName: r'business_registration')
  static const VendorBusinessEvidenceExtractionRequirementKeyEnum businessRegistration = _$vendorBusinessEvidenceExtractionRequirementKeyEnum_businessRegistration;
  @BuiltValueEnumConst(wireName: r'lgu_permit')
  static const VendorBusinessEvidenceExtractionRequirementKeyEnum lguPermit = _$vendorBusinessEvidenceExtractionRequirementKeyEnum_lguPermit;

  static Serializer<VendorBusinessEvidenceExtractionRequirementKeyEnum> get serializer => _$vendorBusinessEvidenceExtractionRequirementKeyEnumSerializer;

  const VendorBusinessEvidenceExtractionRequirementKeyEnum._(String name): super(name);

  static BuiltSet<VendorBusinessEvidenceExtractionRequirementKeyEnum> get values => _$vendorBusinessEvidenceExtractionRequirementKeyEnumValues;
  static VendorBusinessEvidenceExtractionRequirementKeyEnum valueOf(String name) => _$vendorBusinessEvidenceExtractionRequirementKeyEnumValueOf(name);
}

class VendorBusinessEvidenceExtractionStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'EXTRACTED')
  static const VendorBusinessEvidenceExtractionStatusEnum EXTRACTED = _$vendorBusinessEvidenceExtractionStatusEnum_EXTRACTED;
  @BuiltValueEnumConst(wireName: r'FAILED')
  static const VendorBusinessEvidenceExtractionStatusEnum FAILED = _$vendorBusinessEvidenceExtractionStatusEnum_FAILED;
  @BuiltValueEnumConst(wireName: r'UNAVAILABLE')
  static const VendorBusinessEvidenceExtractionStatusEnum UNAVAILABLE = _$vendorBusinessEvidenceExtractionStatusEnum_UNAVAILABLE;

  static Serializer<VendorBusinessEvidenceExtractionStatusEnum> get serializer => _$vendorBusinessEvidenceExtractionStatusEnumSerializer;

  const VendorBusinessEvidenceExtractionStatusEnum._(String name): super(name);

  static BuiltSet<VendorBusinessEvidenceExtractionStatusEnum> get values => _$vendorBusinessEvidenceExtractionStatusEnumValues;
  static VendorBusinessEvidenceExtractionStatusEnum valueOf(String name) => _$vendorBusinessEvidenceExtractionStatusEnumValueOf(name);
}

