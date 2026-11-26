//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/government_id_type.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_identity_extraction_input.g.dart';

/// VendorIdentityExtractionInput
///
/// Properties:
/// * [idType]
@BuiltValue()
abstract class VendorIdentityExtractionInput implements Built<VendorIdentityExtractionInput, VendorIdentityExtractionInputBuilder> {
  @BuiltValueField(wireName: r'id_type')
  GovernmentIdType get idType;
  // enum idTypeEnum {  NATIONAL_ID,  DRIVERS_LICENSE,  PASSPORT,  UMID,  };

  VendorIdentityExtractionInput._();

  factory VendorIdentityExtractionInput([void updates(VendorIdentityExtractionInputBuilder b)]) = _$VendorIdentityExtractionInput;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorIdentityExtractionInputBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorIdentityExtractionInput> get serializer => _$VendorIdentityExtractionInputSerializer();
}

class _$VendorIdentityExtractionInputSerializer implements PrimitiveSerializer<VendorIdentityExtractionInput> {
  @override
  final Iterable<Type> types = const [VendorIdentityExtractionInput, _$VendorIdentityExtractionInput];

  @override
  final String wireName = r'VendorIdentityExtractionInput';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorIdentityExtractionInput object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id_type';
    yield serializers.serialize(
      object.idType,
      specifiedType: const FullType(GovernmentIdType),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorIdentityExtractionInput object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorIdentityExtractionInputBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'id_type':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(GovernmentIdType),
          ) as GovernmentIdType;
          result.idType = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorIdentityExtractionInput deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorIdentityExtractionInputBuilder();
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


