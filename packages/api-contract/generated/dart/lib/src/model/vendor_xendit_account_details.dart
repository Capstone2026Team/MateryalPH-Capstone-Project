//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_xendit_account_details.g.dart';

/// Allowlisted metadata for this Owner's saved TEST account only. No credentials or raw provider payload. An unavailable lookup does not change the saved association. The full account ID is a provider identifier, not a login credential.
///
/// Properties:
/// * [status]
/// * [accountId]
/// * [businessName]
/// * [email]
/// * [type]
/// * [country]
/// * [providerStatus]
/// * [createdAt]
/// * [connectedAt]
/// * [verifiedAt]
@BuiltValue()
abstract class VendorXenditAccountDetails implements Built<VendorXenditAccountDetails, VendorXenditAccountDetailsBuilder> {
  @BuiltValueField(wireName: r'status')
  VendorXenditAccountDetailsStatusEnum get status;
  // enum statusEnum {  AVAILABLE,  UNAVAILABLE,  NOT_CONNECTED,  };

  @BuiltValueField(wireName: r'account_id')
  String? get accountId;

  @BuiltValueField(wireName: r'business_name')
  String? get businessName;

  @BuiltValueField(wireName: r'email')
  String? get email;

  @BuiltValueField(wireName: r'type')
  VendorXenditAccountDetailsTypeEnum? get type;
  // enum typeEnum {  OWNED,  MANAGED,  ,  };

  @BuiltValueField(wireName: r'country')
  VendorXenditAccountDetailsCountryEnum? get country;
  // enum countryEnum {  PH,  ,  };

  @BuiltValueField(wireName: r'provider_status')
  VendorXenditAccountDetailsProviderStatusEnum? get providerStatus;
  // enum providerStatusEnum {  INVITED,  REGISTERED,  AWAITING_DOCS,  PENDING_VERIFICATION,  LIVE,  SUSPENDED,  ,  };

  @BuiltValueField(wireName: r'created_at')
  DateTime? get createdAt;

  @BuiltValueField(wireName: r'connected_at')
  DateTime? get connectedAt;

  @BuiltValueField(wireName: r'verified_at')
  DateTime? get verifiedAt;

  VendorXenditAccountDetails._();

  factory VendorXenditAccountDetails([void updates(VendorXenditAccountDetailsBuilder b)]) = _$VendorXenditAccountDetails;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorXenditAccountDetailsBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorXenditAccountDetails> get serializer => _$VendorXenditAccountDetailsSerializer();
}

class _$VendorXenditAccountDetailsSerializer implements PrimitiveSerializer<VendorXenditAccountDetails> {
  @override
  final Iterable<Type> types = const [VendorXenditAccountDetails, _$VendorXenditAccountDetails];

  @override
  final String wireName = r'VendorXenditAccountDetails';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorXenditAccountDetails object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(VendorXenditAccountDetailsStatusEnum),
    );
    yield r'account_id';
    yield object.accountId == null ? null : serializers.serialize(
      object.accountId,
      specifiedType: const FullType.nullable(String),
    );
    yield r'business_name';
    yield object.businessName == null ? null : serializers.serialize(
      object.businessName,
      specifiedType: const FullType.nullable(String),
    );
    yield r'email';
    yield object.email == null ? null : serializers.serialize(
      object.email,
      specifiedType: const FullType.nullable(String),
    );
    yield r'type';
    yield object.type == null ? null : serializers.serialize(
      object.type,
      specifiedType: const FullType.nullable(VendorXenditAccountDetailsTypeEnum),
    );
    yield r'country';
    yield object.country == null ? null : serializers.serialize(
      object.country,
      specifiedType: const FullType.nullable(VendorXenditAccountDetailsCountryEnum),
    );
    yield r'provider_status';
    yield object.providerStatus == null ? null : serializers.serialize(
      object.providerStatus,
      specifiedType: const FullType.nullable(VendorXenditAccountDetailsProviderStatusEnum),
    );
    yield r'created_at';
    yield object.createdAt == null ? null : serializers.serialize(
      object.createdAt,
      specifiedType: const FullType.nullable(DateTime),
    );
    yield r'connected_at';
    yield object.connectedAt == null ? null : serializers.serialize(
      object.connectedAt,
      specifiedType: const FullType.nullable(DateTime),
    );
    yield r'verified_at';
    yield object.verifiedAt == null ? null : serializers.serialize(
      object.verifiedAt,
      specifiedType: const FullType.nullable(DateTime),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorXenditAccountDetails object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorXenditAccountDetailsBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditAccountDetailsStatusEnum),
          ) as VendorXenditAccountDetailsStatusEnum;
          result.status = valueDes;
          break;
        case r'account_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.accountId = valueDes;
          break;
        case r'business_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.businessName = valueDes;
          break;
        case r'email':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.email = valueDes;
          break;
        case r'type':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorXenditAccountDetailsTypeEnum),
          ) as VendorXenditAccountDetailsTypeEnum?;
          if (valueDes == null) continue;
          result.type = valueDes;
          break;
        case r'country':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorXenditAccountDetailsCountryEnum),
          ) as VendorXenditAccountDetailsCountryEnum?;
          if (valueDes == null) continue;
          result.country = valueDes;
          break;
        case r'provider_status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorXenditAccountDetailsProviderStatusEnum),
          ) as VendorXenditAccountDetailsProviderStatusEnum?;
          if (valueDes == null) continue;
          result.providerStatus = valueDes;
          break;
        case r'created_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(DateTime),
          ) as DateTime?;
          if (valueDes == null) continue;
          result.createdAt = valueDes;
          break;
        case r'connected_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(DateTime),
          ) as DateTime?;
          if (valueDes == null) continue;
          result.connectedAt = valueDes;
          break;
        case r'verified_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(DateTime),
          ) as DateTime?;
          if (valueDes == null) continue;
          result.verifiedAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorXenditAccountDetails deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorXenditAccountDetailsBuilder();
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


class VendorXenditAccountDetailsStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'AVAILABLE')
  static const VendorXenditAccountDetailsStatusEnum AVAILABLE = _$vendorXenditAccountDetailsStatusEnum_AVAILABLE;
  @BuiltValueEnumConst(wireName: r'UNAVAILABLE')
  static const VendorXenditAccountDetailsStatusEnum UNAVAILABLE = _$vendorXenditAccountDetailsStatusEnum_UNAVAILABLE;
  @BuiltValueEnumConst(wireName: r'NOT_CONNECTED')
  static const VendorXenditAccountDetailsStatusEnum NOT_CONNECTED = _$vendorXenditAccountDetailsStatusEnum_NOT_CONNECTED;

  static Serializer<VendorXenditAccountDetailsStatusEnum> get serializer => _$vendorXenditAccountDetailsStatusEnumSerializer;

  const VendorXenditAccountDetailsStatusEnum._(String name): super(name);

  static BuiltSet<VendorXenditAccountDetailsStatusEnum> get values => _$vendorXenditAccountDetailsStatusEnumValues;
  static VendorXenditAccountDetailsStatusEnum valueOf(String name) => _$vendorXenditAccountDetailsStatusEnumValueOf(name);
}

class VendorXenditAccountDetailsTypeEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'OWNED')
  static const VendorXenditAccountDetailsTypeEnum OWNED = _$vendorXenditAccountDetailsTypeEnum_OWNED;
  @BuiltValueEnumConst(wireName: r'MANAGED')
  static const VendorXenditAccountDetailsTypeEnum MANAGED = _$vendorXenditAccountDetailsTypeEnum_MANAGED;

  static Serializer<VendorXenditAccountDetailsTypeEnum> get serializer => _$vendorXenditAccountDetailsTypeEnumSerializer;

  const VendorXenditAccountDetailsTypeEnum._(String name): super(name);

  static BuiltSet<VendorXenditAccountDetailsTypeEnum> get values => _$vendorXenditAccountDetailsTypeEnumValues;
  static VendorXenditAccountDetailsTypeEnum valueOf(String name) => _$vendorXenditAccountDetailsTypeEnumValueOf(name);
}

class VendorXenditAccountDetailsCountryEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PH')
  static const VendorXenditAccountDetailsCountryEnum PH = _$vendorXenditAccountDetailsCountryEnum_PH;

  static Serializer<VendorXenditAccountDetailsCountryEnum> get serializer => _$vendorXenditAccountDetailsCountryEnumSerializer;

  const VendorXenditAccountDetailsCountryEnum._(String name): super(name);

  static BuiltSet<VendorXenditAccountDetailsCountryEnum> get values => _$vendorXenditAccountDetailsCountryEnumValues;
  static VendorXenditAccountDetailsCountryEnum valueOf(String name) => _$vendorXenditAccountDetailsCountryEnumValueOf(name);
}

class VendorXenditAccountDetailsProviderStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'INVITED')
  static const VendorXenditAccountDetailsProviderStatusEnum INVITED = _$vendorXenditAccountDetailsProviderStatusEnum_INVITED;
  @BuiltValueEnumConst(wireName: r'REGISTERED')
  static const VendorXenditAccountDetailsProviderStatusEnum REGISTERED = _$vendorXenditAccountDetailsProviderStatusEnum_REGISTERED;
  @BuiltValueEnumConst(wireName: r'AWAITING_DOCS')
  static const VendorXenditAccountDetailsProviderStatusEnum AWAITING_DOCS = _$vendorXenditAccountDetailsProviderStatusEnum_AWAITING_DOCS;
  @BuiltValueEnumConst(wireName: r'PENDING_VERIFICATION')
  static const VendorXenditAccountDetailsProviderStatusEnum PENDING_VERIFICATION = _$vendorXenditAccountDetailsProviderStatusEnum_PENDING_VERIFICATION;
  @BuiltValueEnumConst(wireName: r'LIVE')
  static const VendorXenditAccountDetailsProviderStatusEnum LIVE = _$vendorXenditAccountDetailsProviderStatusEnum_LIVE;
  @BuiltValueEnumConst(wireName: r'SUSPENDED')
  static const VendorXenditAccountDetailsProviderStatusEnum SUSPENDED = _$vendorXenditAccountDetailsProviderStatusEnum_SUSPENDED;

  static Serializer<VendorXenditAccountDetailsProviderStatusEnum> get serializer => _$vendorXenditAccountDetailsProviderStatusEnumSerializer;

  const VendorXenditAccountDetailsProviderStatusEnum._(String name): super(name);

  static BuiltSet<VendorXenditAccountDetailsProviderStatusEnum> get values => _$vendorXenditAccountDetailsProviderStatusEnumValues;
  static VendorXenditAccountDetailsProviderStatusEnum valueOf(String name) => _$vendorXenditAccountDetailsProviderStatusEnumValueOf(name);
}

