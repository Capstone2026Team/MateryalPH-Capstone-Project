//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/change_vendor_xendit_account200_response_data.dart';
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/api_error.dart';
import 'package:built_value/json_object.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'change_vendor_xendit_account200_response.g.dart';

/// ChangeVendorXenditAccount200Response
///
/// Properties:
/// * [data]
/// * [meta]
/// * [errors]
@BuiltValue()
abstract class ChangeVendorXenditAccount200Response implements Built<ChangeVendorXenditAccount200Response, ChangeVendorXenditAccount200ResponseBuilder> {
  @BuiltValueField(wireName: r'data')
  ChangeVendorXenditAccount200ResponseData get data;

  @BuiltValueField(wireName: r'meta')
  BuiltMap<String, JsonObject?> get meta;

  @BuiltValueField(wireName: r'errors')
  BuiltList<ApiError> get errors;

  ChangeVendorXenditAccount200Response._();

  factory ChangeVendorXenditAccount200Response([void updates(ChangeVendorXenditAccount200ResponseBuilder b)]) = _$ChangeVendorXenditAccount200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ChangeVendorXenditAccount200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ChangeVendorXenditAccount200Response> get serializer => _$ChangeVendorXenditAccount200ResponseSerializer();
}

class _$ChangeVendorXenditAccount200ResponseSerializer implements PrimitiveSerializer<ChangeVendorXenditAccount200Response> {
  @override
  final Iterable<Type> types = const [ChangeVendorXenditAccount200Response, _$ChangeVendorXenditAccount200Response];

  @override
  final String wireName = r'ChangeVendorXenditAccount200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ChangeVendorXenditAccount200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'data';
    yield serializers.serialize(
      object.data,
      specifiedType: const FullType(ChangeVendorXenditAccount200ResponseData),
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
    ChangeVendorXenditAccount200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ChangeVendorXenditAccount200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'data':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(ChangeVendorXenditAccount200ResponseData),
          ) as ChangeVendorXenditAccount200ResponseData;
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
  ChangeVendorXenditAccount200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ChangeVendorXenditAccount200ResponseBuilder();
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


