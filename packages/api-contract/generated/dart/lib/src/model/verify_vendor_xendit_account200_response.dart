//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/api_error.dart';
import 'package:materyalph_api_client/src/model/verify_vendor_xendit_account200_response_data.dart';
import 'package:built_value/json_object.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'verify_vendor_xendit_account200_response.g.dart';

/// VerifyVendorXenditAccount200Response
///
/// Properties:
/// * [data]
/// * [meta]
/// * [errors]
@BuiltValue()
abstract class VerifyVendorXenditAccount200Response implements Built<VerifyVendorXenditAccount200Response, VerifyVendorXenditAccount200ResponseBuilder> {
  @BuiltValueField(wireName: r'data')
  VerifyVendorXenditAccount200ResponseData get data;

  @BuiltValueField(wireName: r'meta')
  BuiltMap<String, JsonObject?> get meta;

  @BuiltValueField(wireName: r'errors')
  BuiltList<ApiError> get errors;

  VerifyVendorXenditAccount200Response._();

  factory VerifyVendorXenditAccount200Response([void updates(VerifyVendorXenditAccount200ResponseBuilder b)]) = _$VerifyVendorXenditAccount200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VerifyVendorXenditAccount200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VerifyVendorXenditAccount200Response> get serializer => _$VerifyVendorXenditAccount200ResponseSerializer();
}

class _$VerifyVendorXenditAccount200ResponseSerializer implements PrimitiveSerializer<VerifyVendorXenditAccount200Response> {
  @override
  final Iterable<Type> types = const [VerifyVendorXenditAccount200Response, _$VerifyVendorXenditAccount200Response];

  @override
  final String wireName = r'VerifyVendorXenditAccount200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VerifyVendorXenditAccount200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'data';
    yield serializers.serialize(
      object.data,
      specifiedType: const FullType(VerifyVendorXenditAccount200ResponseData),
    );
    yield r'meta';
    yield serializers.serialize(
      object.meta,
      specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
    );
    yield r'errors';
    yield serializers.serialize(
      object.errors,
      specifiedType: const FullType(BuiltList, [FullType(ApiError)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VerifyVendorXenditAccount200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VerifyVendorXenditAccount200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'data':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VerifyVendorXenditAccount200ResponseData),
          ) as VerifyVendorXenditAccount200ResponseData;
          result.data.replace(valueDes);
          break;
        case r'meta':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
          ) as BuiltMap<String, JsonObject?>;
          result.meta.replace(valueDes);
          break;
        case r'errors':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(ApiError)]),
          ) as BuiltList<ApiError>;
          result.errors.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VerifyVendorXenditAccount200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VerifyVendorXenditAccount200ResponseBuilder();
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


