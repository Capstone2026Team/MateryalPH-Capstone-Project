//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'change_vendor_xendit_account200_response_data.g.dart';

/// ChangeVendorXenditAccount200ResponseData
///
/// Properties:
/// * [changed]
/// * [replayed]
@BuiltValue()
abstract class ChangeVendorXenditAccount200ResponseData implements Built<ChangeVendorXenditAccount200ResponseData, ChangeVendorXenditAccount200ResponseDataBuilder> {
  @BuiltValueField(wireName: r'changed')
  bool get changed;

  @BuiltValueField(wireName: r'replayed')
  bool get replayed;

  ChangeVendorXenditAccount200ResponseData._();

  factory ChangeVendorXenditAccount200ResponseData([void updates(ChangeVendorXenditAccount200ResponseDataBuilder b)]) = _$ChangeVendorXenditAccount200ResponseData;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ChangeVendorXenditAccount200ResponseDataBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ChangeVendorXenditAccount200ResponseData> get serializer => _$ChangeVendorXenditAccount200ResponseDataSerializer();
}

class _$ChangeVendorXenditAccount200ResponseDataSerializer implements PrimitiveSerializer<ChangeVendorXenditAccount200ResponseData> {
  @override
  final Iterable<Type> types = const [ChangeVendorXenditAccount200ResponseData, _$ChangeVendorXenditAccount200ResponseData];

  @override
  final String wireName = r'ChangeVendorXenditAccount200ResponseData';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ChangeVendorXenditAccount200ResponseData object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'changed';
    yield serializers.serialize(
      object.changed,
      specifiedType: const FullType(bool),
    );
    yield r'replayed';
    yield serializers.serialize(
      object.replayed,
      specifiedType: const FullType(bool),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ChangeVendorXenditAccount200ResponseData object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ChangeVendorXenditAccount200ResponseDataBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'changed':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.changed = valueDes;
          break;
        case r'replayed':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.replayed = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ChangeVendorXenditAccount200ResponseData deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ChangeVendorXenditAccount200ResponseDataBuilder();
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


