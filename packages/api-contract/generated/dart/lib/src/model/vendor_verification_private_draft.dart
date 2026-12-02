//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_verification_private_draft.g.dart';

/// VendorVerificationPrivateDraft
///
/// Properties:
/// * [identityIdNumber]
/// * [representativeIdNumber]
/// * [tin]
@BuiltValue()
abstract class VendorVerificationPrivateDraft implements Built<VendorVerificationPrivateDraft, VendorVerificationPrivateDraftBuilder> {
  @BuiltValueField(wireName: r'identity_id_number')
  String? get identityIdNumber;

  @BuiltValueField(wireName: r'representative_id_number')
  String? get representativeIdNumber;

  @BuiltValueField(wireName: r'tin')
  String? get tin;

  VendorVerificationPrivateDraft._();

  factory VendorVerificationPrivateDraft([void updates(VendorVerificationPrivateDraftBuilder b)]) = _$VendorVerificationPrivateDraft;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorVerificationPrivateDraftBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorVerificationPrivateDraft> get serializer => _$VendorVerificationPrivateDraftSerializer();
}

class _$VendorVerificationPrivateDraftSerializer implements PrimitiveSerializer<VendorVerificationPrivateDraft> {
  @override
  final Iterable<Type> types = const [VendorVerificationPrivateDraft, _$VendorVerificationPrivateDraft];

  @override
  final String wireName = r'VendorVerificationPrivateDraft';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorVerificationPrivateDraft object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.identityIdNumber != null) {
      yield r'identity_id_number';
      yield serializers.serialize(
        object.identityIdNumber,
        specifiedType: const FullType(String),
      );
    }
    if (object.representativeIdNumber != null) {
      yield r'representative_id_number';
      yield serializers.serialize(
        object.representativeIdNumber,
        specifiedType: const FullType(String),
      );
    }
    if (object.tin != null) {
      yield r'tin';
      yield serializers.serialize(
        object.tin,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorVerificationPrivateDraft object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorVerificationPrivateDraftBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'identity_id_number':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.identityIdNumber = valueDes;
          break;
        case r'representative_id_number':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.representativeIdNumber = valueDes;
          break;
        case r'tin':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.tin = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorVerificationPrivateDraft deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorVerificationPrivateDraftBuilder();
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


