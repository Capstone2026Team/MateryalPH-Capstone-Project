//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'verify_vendor_xendit_account_request.g.dart';

/// VerifyVendorXenditAccountRequest
///
/// Properties:
/// * [providerAccountId]
@BuiltValue()
abstract class VerifyVendorXenditAccountRequest implements Built<VerifyVendorXenditAccountRequest, VerifyVendorXenditAccountRequestBuilder> {
  @BuiltValueField(wireName: r'provider_account_id')
  String get providerAccountId;

  VerifyVendorXenditAccountRequest._();

  factory VerifyVendorXenditAccountRequest([void updates(VerifyVendorXenditAccountRequestBuilder b)]) = _$VerifyVendorXenditAccountRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VerifyVendorXenditAccountRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VerifyVendorXenditAccountRequest> get serializer => _$VerifyVendorXenditAccountRequestSerializer();
}

class _$VerifyVendorXenditAccountRequestSerializer implements PrimitiveSerializer<VerifyVendorXenditAccountRequest> {
  @override
  final Iterable<Type> types = const [VerifyVendorXenditAccountRequest, _$VerifyVendorXenditAccountRequest];

  @override
  final String wireName = r'VerifyVendorXenditAccountRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VerifyVendorXenditAccountRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'provider_account_id';
    yield serializers.serialize(
      object.providerAccountId,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VerifyVendorXenditAccountRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VerifyVendorXenditAccountRequestBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'provider_account_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.providerAccountId = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VerifyVendorXenditAccountRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VerifyVendorXenditAccountRequestBuilder();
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


