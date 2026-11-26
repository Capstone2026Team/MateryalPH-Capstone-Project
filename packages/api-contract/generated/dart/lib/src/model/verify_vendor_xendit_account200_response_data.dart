//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/vendor_xendit_account_details.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'verify_vendor_xendit_account200_response_data.g.dart';

/// VerifyVendorXenditAccount200ResponseData
///
/// Properties:
/// * [account]
/// * [lockVersion]
@BuiltValue()
abstract class VerifyVendorXenditAccount200ResponseData implements Built<VerifyVendorXenditAccount200ResponseData, VerifyVendorXenditAccount200ResponseDataBuilder> {
  @BuiltValueField(wireName: r'account')
  VendorXenditAccountDetails get account;

  @BuiltValueField(wireName: r'lock_version')
  int get lockVersion;

  VerifyVendorXenditAccount200ResponseData._();

  factory VerifyVendorXenditAccount200ResponseData([void updates(VerifyVendorXenditAccount200ResponseDataBuilder b)]) = _$VerifyVendorXenditAccount200ResponseData;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VerifyVendorXenditAccount200ResponseDataBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VerifyVendorXenditAccount200ResponseData> get serializer => _$VerifyVendorXenditAccount200ResponseDataSerializer();
}

class _$VerifyVendorXenditAccount200ResponseDataSerializer implements PrimitiveSerializer<VerifyVendorXenditAccount200ResponseData> {
  @override
  final Iterable<Type> types = const [VerifyVendorXenditAccount200ResponseData, _$VerifyVendorXenditAccount200ResponseData];

  @override
  final String wireName = r'VerifyVendorXenditAccount200ResponseData';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VerifyVendorXenditAccount200ResponseData object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'account';
    yield serializers.serialize(
      object.account,
      specifiedType: const FullType(VendorXenditAccountDetails),
    );
    yield r'lock_version';
    yield serializers.serialize(
      object.lockVersion,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VerifyVendorXenditAccount200ResponseData object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VerifyVendorXenditAccount200ResponseDataBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'account':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditAccountDetails),
          ) as VendorXenditAccountDetails;
          result.account.replace(valueDes);
          break;
        case r'lock_version':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.lockVersion = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VerifyVendorXenditAccount200ResponseData deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VerifyVendorXenditAccount200ResponseDataBuilder();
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


