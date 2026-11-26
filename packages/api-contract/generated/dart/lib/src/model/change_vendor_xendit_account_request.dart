//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'change_vendor_xendit_account_request.g.dart';

/// ChangeVendorXenditAccountRequest
///
/// Properties:
/// * [providerAccountId]
/// * [lockVersion]
/// * [confirmed]
@BuiltValue()
abstract class ChangeVendorXenditAccountRequest implements Built<ChangeVendorXenditAccountRequest, ChangeVendorXenditAccountRequestBuilder> {
  @BuiltValueField(wireName: r'provider_account_id')
  String get providerAccountId;

  @BuiltValueField(wireName: r'lock_version')
  int get lockVersion;

  @BuiltValueField(wireName: r'confirmed')
  ChangeVendorXenditAccountRequestConfirmedEnum get confirmed;
  // enum confirmedEnum {  true,  };

  ChangeVendorXenditAccountRequest._();

  factory ChangeVendorXenditAccountRequest([void updates(ChangeVendorXenditAccountRequestBuilder b)]) = _$ChangeVendorXenditAccountRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ChangeVendorXenditAccountRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ChangeVendorXenditAccountRequest> get serializer => _$ChangeVendorXenditAccountRequestSerializer();
}

class _$ChangeVendorXenditAccountRequestSerializer implements PrimitiveSerializer<ChangeVendorXenditAccountRequest> {
  @override
  final Iterable<Type> types = const [ChangeVendorXenditAccountRequest, _$ChangeVendorXenditAccountRequest];

  @override
  final String wireName = r'ChangeVendorXenditAccountRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ChangeVendorXenditAccountRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'provider_account_id';
    yield serializers.serialize(
      object.providerAccountId,
      specifiedType: const FullType(String),
    );
    yield r'lock_version';
    yield serializers.serialize(
      object.lockVersion,
      specifiedType: const FullType(int),
    );
    yield r'confirmed';
    yield serializers.serialize(
      object.confirmed,
      specifiedType: const FullType(ChangeVendorXenditAccountRequestConfirmedEnum),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ChangeVendorXenditAccountRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ChangeVendorXenditAccountRequestBuilder result,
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
        case r'lock_version':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.lockVersion = valueDes;
          break;
        case r'confirmed':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(ChangeVendorXenditAccountRequestConfirmedEnum),
          ) as ChangeVendorXenditAccountRequestConfirmedEnum;
          result.confirmed = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ChangeVendorXenditAccountRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ChangeVendorXenditAccountRequestBuilder();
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


class ChangeVendorXenditAccountRequestConfirmedEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'true')
  static const ChangeVendorXenditAccountRequestConfirmedEnum true_ = _$changeVendorXenditAccountRequestConfirmedEnum_true_;

  static Serializer<ChangeVendorXenditAccountRequestConfirmedEnum> get serializer => _$changeVendorXenditAccountRequestConfirmedEnumSerializer;

  const ChangeVendorXenditAccountRequestConfirmedEnum._(String name): super(name);

  static BuiltSet<ChangeVendorXenditAccountRequestConfirmedEnum> get values => _$changeVendorXenditAccountRequestConfirmedEnumValues;
  static ChangeVendorXenditAccountRequestConfirmedEnum valueOf(String name) => _$changeVendorXenditAccountRequestConfirmedEnumValueOf(name);
}

