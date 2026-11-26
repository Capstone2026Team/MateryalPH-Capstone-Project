//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/government_id_type.dart';
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/vendor_identity_suggestions.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_identity_extraction.g.dart';

/// VendorIdentityExtraction
///
/// Properties:
/// * [id]
/// * [fileId]
/// * [idType]
/// * [source_]
/// * [provider]
/// * [status]
/// * [confidence] - Word recognition confidence; never identity verification confidence.
/// * [suggestions]
@BuiltValue()
abstract class VendorIdentityExtraction implements Built<VendorIdentityExtraction, VendorIdentityExtractionBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'file_id')
  String get fileId;

  @BuiltValueField(wireName: r'id_type')
  GovernmentIdType get idType;
  // enum idTypeEnum {  NATIONAL_ID,  DRIVERS_LICENSE,  PASSPORT,  UMID,  };

  @BuiltValueField(wireName: r'source')
  VendorIdentityExtractionSource_Enum get source_;
  // enum source_Enum {  OCR,  };

  @BuiltValueField(wireName: r'provider')
  VendorIdentityExtractionProviderEnum get provider;
  // enum providerEnum {  TESSERACT,  };

  @BuiltValueField(wireName: r'status')
  VendorIdentityExtractionStatusEnum get status;
  // enum statusEnum {  EXTRACTED,  FAILED,  UNAVAILABLE,  UNSUPPORTED,  };

  /// Word recognition confidence; never identity verification confidence.
  @BuiltValueField(wireName: r'confidence')
  num? get confidence;

  @BuiltValueField(wireName: r'suggestions')
  VendorIdentitySuggestions get suggestions;

  VendorIdentityExtraction._();

  factory VendorIdentityExtraction([void updates(VendorIdentityExtractionBuilder b)]) = _$VendorIdentityExtraction;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorIdentityExtractionBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorIdentityExtraction> get serializer => _$VendorIdentityExtractionSerializer();
}

class _$VendorIdentityExtractionSerializer implements PrimitiveSerializer<VendorIdentityExtraction> {
  @override
  final Iterable<Type> types = const [VendorIdentityExtraction, _$VendorIdentityExtraction];

  @override
  final String wireName = r'VendorIdentityExtraction';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorIdentityExtraction object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
      specifiedType: const FullType(String),
    );
    yield r'file_id';
    yield serializers.serialize(
      object.fileId,
      specifiedType: const FullType(String),
    );
    yield r'id_type';
    yield serializers.serialize(
      object.idType,
      specifiedType: const FullType(GovernmentIdType),
    );
    yield r'source';
    yield serializers.serialize(
      object.source_,
      specifiedType: const FullType(VendorIdentityExtractionSource_Enum),
    );
    yield r'provider';
    yield serializers.serialize(
      object.provider,
      specifiedType: const FullType(VendorIdentityExtractionProviderEnum),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(VendorIdentityExtractionStatusEnum),
    );
    yield r'confidence';
    yield object.confidence == null ? null : serializers.serialize(
      object.confidence,
      specifiedType: const FullType.nullable(num),
    );
    yield r'suggestions';
    yield serializers.serialize(
      object.suggestions,
      specifiedType: const FullType(VendorIdentitySuggestions),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorIdentityExtraction object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorIdentityExtractionBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.id = valueDes;
          break;
        case r'file_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fileId = valueDes;
          break;
        case r'id_type':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(GovernmentIdType),
          ) as GovernmentIdType;
          result.idType = valueDes;
          break;
        case r'source':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorIdentityExtractionSource_Enum),
          ) as VendorIdentityExtractionSource_Enum;
          result.source_ = valueDes;
          break;
        case r'provider':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorIdentityExtractionProviderEnum),
          ) as VendorIdentityExtractionProviderEnum;
          result.provider = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorIdentityExtractionStatusEnum),
          ) as VendorIdentityExtractionStatusEnum;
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
            specifiedType: const FullType(VendorIdentitySuggestions),
          ) as VendorIdentitySuggestions;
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
  VendorIdentityExtraction deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorIdentityExtractionBuilder();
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


class VendorIdentityExtractionSource_Enum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'OCR')
  static const VendorIdentityExtractionSource_Enum OCR = _$vendorIdentityExtractionSourceEnum_OCR;

  static Serializer<VendorIdentityExtractionSource_Enum> get serializer => _$vendorIdentityExtractionSourceEnumSerializer;

  const VendorIdentityExtractionSource_Enum._(String name): super(name);

  static BuiltSet<VendorIdentityExtractionSource_Enum> get values => _$vendorIdentityExtractionSourceEnumValues;
  static VendorIdentityExtractionSource_Enum valueOf(String name) => _$vendorIdentityExtractionSourceEnumValueOf(name);
}

class VendorIdentityExtractionProviderEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'TESSERACT')
  static const VendorIdentityExtractionProviderEnum TESSERACT = _$vendorIdentityExtractionProviderEnum_TESSERACT;

  static Serializer<VendorIdentityExtractionProviderEnum> get serializer => _$vendorIdentityExtractionProviderEnumSerializer;

  const VendorIdentityExtractionProviderEnum._(String name): super(name);

  static BuiltSet<VendorIdentityExtractionProviderEnum> get values => _$vendorIdentityExtractionProviderEnumValues;
  static VendorIdentityExtractionProviderEnum valueOf(String name) => _$vendorIdentityExtractionProviderEnumValueOf(name);
}

class VendorIdentityExtractionStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'EXTRACTED')
  static const VendorIdentityExtractionStatusEnum EXTRACTED = _$vendorIdentityExtractionStatusEnum_EXTRACTED;
  @BuiltValueEnumConst(wireName: r'FAILED')
  static const VendorIdentityExtractionStatusEnum FAILED = _$vendorIdentityExtractionStatusEnum_FAILED;
  @BuiltValueEnumConst(wireName: r'UNAVAILABLE')
  static const VendorIdentityExtractionStatusEnum UNAVAILABLE = _$vendorIdentityExtractionStatusEnum_UNAVAILABLE;
  @BuiltValueEnumConst(wireName: r'UNSUPPORTED')
  static const VendorIdentityExtractionStatusEnum UNSUPPORTED = _$vendorIdentityExtractionStatusEnum_UNSUPPORTED;

  static Serializer<VendorIdentityExtractionStatusEnum> get serializer => _$vendorIdentityExtractionStatusEnumSerializer;

  const VendorIdentityExtractionStatusEnum._(String name): super(name);

  static BuiltSet<VendorIdentityExtractionStatusEnum> get values => _$vendorIdentityExtractionStatusEnumValues;
  static VendorIdentityExtractionStatusEnum valueOf(String name) => _$vendorIdentityExtractionStatusEnumValueOf(name);
}

