//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_address_place_request.g.dart';

/// VendorAddressPlaceRequest
///
/// Properties:
/// * [placeId]
/// * [sessionToken] - Same token used for autocomplete.
@BuiltValue()
abstract class VendorAddressPlaceRequest implements Built<VendorAddressPlaceRequest, VendorAddressPlaceRequestBuilder> {
  @BuiltValueField(wireName: r'place_id')
  String get placeId;

  /// Same token used for autocomplete.
  @BuiltValueField(wireName: r'session_token')
  String get sessionToken;

  VendorAddressPlaceRequest._();

  factory VendorAddressPlaceRequest([void updates(VendorAddressPlaceRequestBuilder b)]) = _$VendorAddressPlaceRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorAddressPlaceRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorAddressPlaceRequest> get serializer => _$VendorAddressPlaceRequestSerializer();
}

class _$VendorAddressPlaceRequestSerializer implements PrimitiveSerializer<VendorAddressPlaceRequest> {
  @override
  final Iterable<Type> types = const [VendorAddressPlaceRequest, _$VendorAddressPlaceRequest];

  @override
  final String wireName = r'VendorAddressPlaceRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorAddressPlaceRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'place_id';
    yield serializers.serialize(
      object.placeId,
      specifiedType: const FullType(String),
    );
    yield r'session_token';
    yield serializers.serialize(
      object.sessionToken,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorAddressPlaceRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorAddressPlaceRequestBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'place_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.placeId = valueDes;
          break;
        case r'session_token':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.sessionToken = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorAddressPlaceRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorAddressPlaceRequestBuilder();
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


