//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/api_error.dart';
import 'package:built_value/json_object.dart';
import 'package:materyalph_api_client/src/model/vendor_xendit_wallet.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_vendor_xendit_wallet200_response.g.dart';

/// GetVendorXenditWallet200Response
///
/// Properties:
/// * [data]
/// * [meta]
/// * [errors]
@BuiltValue()
abstract class GetVendorXenditWallet200Response implements Built<GetVendorXenditWallet200Response, GetVendorXenditWallet200ResponseBuilder> {
  @BuiltValueField(wireName: r'data')
  VendorXenditWallet get data;

  @BuiltValueField(wireName: r'meta')
  BuiltMap<String, JsonObject?> get meta;

  @BuiltValueField(wireName: r'errors')
  BuiltList<ApiError> get errors;

  GetVendorXenditWallet200Response._();

  factory GetVendorXenditWallet200Response([void updates(GetVendorXenditWallet200ResponseBuilder b)]) = _$GetVendorXenditWallet200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetVendorXenditWallet200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetVendorXenditWallet200Response> get serializer => _$GetVendorXenditWallet200ResponseSerializer();
}

class _$GetVendorXenditWallet200ResponseSerializer implements PrimitiveSerializer<GetVendorXenditWallet200Response> {
  @override
  final Iterable<Type> types = const [GetVendorXenditWallet200Response, _$GetVendorXenditWallet200Response];

  @override
  final String wireName = r'GetVendorXenditWallet200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetVendorXenditWallet200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'data';
    yield serializers.serialize(
      object.data,
      specifiedType: const FullType(VendorXenditWallet),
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
    GetVendorXenditWallet200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetVendorXenditWallet200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'data':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditWallet),
          ) as VendorXenditWallet;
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
  GetVendorXenditWallet200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetVendorXenditWallet200ResponseBuilder();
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


