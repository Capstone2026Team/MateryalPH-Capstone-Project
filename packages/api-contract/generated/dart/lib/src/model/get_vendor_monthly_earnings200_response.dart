//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/vendor_monthly_earnings.dart';
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/api_error.dart';
import 'package:built_value/json_object.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_vendor_monthly_earnings200_response.g.dart';

/// GetVendorMonthlyEarnings200Response
///
/// Properties:
/// * [data]
/// * [meta]
/// * [errors]
@BuiltValue()
abstract class GetVendorMonthlyEarnings200Response implements Built<GetVendorMonthlyEarnings200Response, GetVendorMonthlyEarnings200ResponseBuilder> {
  @BuiltValueField(wireName: r'data')
  VendorMonthlyEarnings get data;

  @BuiltValueField(wireName: r'meta')
  BuiltMap<String, JsonObject?> get meta;

  @BuiltValueField(wireName: r'errors')
  BuiltList<ApiError> get errors;

  GetVendorMonthlyEarnings200Response._();

  factory GetVendorMonthlyEarnings200Response([void updates(GetVendorMonthlyEarnings200ResponseBuilder b)]) = _$GetVendorMonthlyEarnings200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetVendorMonthlyEarnings200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetVendorMonthlyEarnings200Response> get serializer => _$GetVendorMonthlyEarnings200ResponseSerializer();
}

class _$GetVendorMonthlyEarnings200ResponseSerializer implements PrimitiveSerializer<GetVendorMonthlyEarnings200Response> {
  @override
  final Iterable<Type> types = const [GetVendorMonthlyEarnings200Response, _$GetVendorMonthlyEarnings200Response];

  @override
  final String wireName = r'GetVendorMonthlyEarnings200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetVendorMonthlyEarnings200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'data';
    yield serializers.serialize(
      object.data,
      specifiedType: const FullType(VendorMonthlyEarnings),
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
    GetVendorMonthlyEarnings200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetVendorMonthlyEarnings200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'data':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorMonthlyEarnings),
          ) as VendorMonthlyEarnings;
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
  GetVendorMonthlyEarnings200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetVendorMonthlyEarnings200ResponseBuilder();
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


