//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/vendor_xendit_account_details.dart';
import 'package:materyalph_api_client/src/model/vendor_xendit_wallet_months_inner.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_xendit_wallet.g.dart';

/// VendorXenditWallet
///
/// Properties:
/// * [environment]
/// * [currency]
/// * [balanceStatus]
/// * [balanceErrorCode] - Safe reason for an unavailable balance. Access denial does not revoke the existing sub-account connection. No provider payload or credential is returned.
/// * [balanceCentavos] - Current provider CASH balance; null unless AVAILABLE.
/// * [balanceCheckedAt]
/// * [recordedOnlineCollectionsCentavos] - All-time online principal collected in MateryalPH after completed principal refunds
/// * [accountSuffix] - Masked suffix of the associated sub-account.
/// * [accountDetails]
/// * [year]
/// * [currentYear]
/// * [earliestYear]
/// * [annualEarningsCentavos] - Sum of the twelve monthly net online principal amounts after completed principal refunds. Buyer-paid processing fees and separately billed commission are excluded.
/// * [months]
@BuiltValue()
abstract class VendorXenditWallet implements Built<VendorXenditWallet, VendorXenditWalletBuilder> {
  @BuiltValueField(wireName: r'environment')
  VendorXenditWalletEnvironmentEnum get environment;
  // enum environmentEnum {  TEST,  };

  @BuiltValueField(wireName: r'currency')
  VendorXenditWalletCurrencyEnum get currency;
  // enum currencyEnum {  PHP,  };

  @BuiltValueField(wireName: r'balance_status')
  VendorXenditWalletBalanceStatusEnum get balanceStatus;
  // enum balanceStatusEnum {  AVAILABLE,  UNAVAILABLE,  NOT_CONNECTED,  };

  /// Safe reason for an unavailable balance. Access denial does not revoke the existing sub-account connection. No provider payload or credential is returned.
  @BuiltValueField(wireName: r'balance_error_code')
  VendorXenditWalletBalanceErrorCodeEnum? get balanceErrorCode;
  // enum balanceErrorCodeEnum {  XENDIT_BALANCE_ACCESS_REQUIRED,  XENDIT_BALANCE_NOT_CONFIGURED,  XENDIT_BALANCE_INVALID,  XENDIT_BALANCE_UNAVAILABLE,  ,  };

  /// Current provider CASH balance; null unless AVAILABLE.
  @BuiltValueField(wireName: r'balance_centavos')
  int? get balanceCentavos;

  @BuiltValueField(wireName: r'balance_checked_at')
  DateTime? get balanceCheckedAt;

  /// All-time online principal collected in MateryalPH after completed principal refunds
  @BuiltValueField(wireName: r'recorded_online_collections_centavos')
  int get recordedOnlineCollectionsCentavos;

  /// Masked suffix of the associated sub-account.
  @BuiltValueField(wireName: r'account_suffix')
  String? get accountSuffix;

  @BuiltValueField(wireName: r'account_details')
  VendorXenditAccountDetails? get accountDetails;

  @BuiltValueField(wireName: r'year')
  int get year;

  @BuiltValueField(wireName: r'current_year')
  int get currentYear;

  @BuiltValueField(wireName: r'earliest_year')
  int get earliestYear;

  /// Sum of the twelve monthly net online principal amounts after completed principal refunds. Buyer-paid processing fees and separately billed commission are excluded.
  @BuiltValueField(wireName: r'annual_earnings_centavos')
  int get annualEarningsCentavos;

  @BuiltValueField(wireName: r'months')
  BuiltList<VendorXenditWalletMonthsInner> get months;

  VendorXenditWallet._();

  factory VendorXenditWallet([void updates(VendorXenditWalletBuilder b)]) = _$VendorXenditWallet;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorXenditWalletBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorXenditWallet> get serializer => _$VendorXenditWalletSerializer();
}

class _$VendorXenditWalletSerializer implements PrimitiveSerializer<VendorXenditWallet> {
  @override
  final Iterable<Type> types = const [VendorXenditWallet, _$VendorXenditWallet];

  @override
  final String wireName = r'VendorXenditWallet';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorXenditWallet object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'environment';
    yield serializers.serialize(
      object.environment,
      specifiedType: const FullType(VendorXenditWalletEnvironmentEnum),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(VendorXenditWalletCurrencyEnum),
    );
    yield r'balance_status';
    yield serializers.serialize(
      object.balanceStatus,
      specifiedType: const FullType(VendorXenditWalletBalanceStatusEnum),
    );
    if (object.balanceErrorCode != null) {
      yield r'balance_error_code';
      yield serializers.serialize(
        object.balanceErrorCode,
        specifiedType: const FullType.nullable(VendorXenditWalletBalanceErrorCodeEnum),
      );
    }
    yield r'balance_centavos';
    yield object.balanceCentavos == null ? null : serializers.serialize(
      object.balanceCentavos,
      specifiedType: const FullType.nullable(int),
    );
    yield r'balance_checked_at';
    yield object.balanceCheckedAt == null ? null : serializers.serialize(
      object.balanceCheckedAt,
      specifiedType: const FullType.nullable(DateTime),
    );
    yield r'recorded_online_collections_centavos';
    yield serializers.serialize(
      object.recordedOnlineCollectionsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'account_suffix';
    yield object.accountSuffix == null ? null : serializers.serialize(
      object.accountSuffix,
      specifiedType: const FullType.nullable(String),
    );
    if (object.accountDetails != null) {
      yield r'account_details';
      yield serializers.serialize(
        object.accountDetails,
        specifiedType: const FullType(VendorXenditAccountDetails),
      );
    }
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(int),
    );
    yield r'current_year';
    yield serializers.serialize(
      object.currentYear,
      specifiedType: const FullType(int),
    );
    yield r'earliest_year';
    yield serializers.serialize(
      object.earliestYear,
      specifiedType: const FullType(int),
    );
    yield r'annual_earnings_centavos';
    yield serializers.serialize(
      object.annualEarningsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'months';
    yield serializers.serialize(
      object.months,
      specifiedType: const FullType(BuiltList, [FullType(VendorXenditWalletMonthsInner)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorXenditWallet object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorXenditWalletBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'environment':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditWalletEnvironmentEnum),
          ) as VendorXenditWalletEnvironmentEnum;
          result.environment = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditWalletCurrencyEnum),
          ) as VendorXenditWalletCurrencyEnum;
          result.currency = valueDes;
          break;
        case r'balance_status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorXenditWalletBalanceStatusEnum),
          ) as VendorXenditWalletBalanceStatusEnum;
          result.balanceStatus = valueDes;
          break;
        case r'balance_error_code':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorXenditWalletBalanceErrorCodeEnum),
          ) as VendorXenditWalletBalanceErrorCodeEnum?;
          if (valueDes == null) continue;
          result.balanceErrorCode = valueDes;
          break;
        case r'balance_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(int),
          ) as int?;
          if (valueDes == null) continue;
          result.balanceCentavos = valueDes;
          break;
        case r'balance_checked_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(DateTime),
          ) as DateTime?;
          if (valueDes == null) continue;
          result.balanceCheckedAt = valueDes;
          break;
        case r'recorded_online_collections_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.recordedOnlineCollectionsCentavos = valueDes;
          break;
        case r'account_suffix':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.accountSuffix = valueDes;
          break;
        case r'account_details':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorXenditAccountDetails),
          ) as VendorXenditAccountDetails?;
          if (valueDes == null) continue;
          result.accountDetails.replace(valueDes);
          break;
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.year = valueDes;
          break;
        case r'current_year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.currentYear = valueDes;
          break;
        case r'earliest_year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.earliestYear = valueDes;
          break;
        case r'annual_earnings_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.annualEarningsCentavos = valueDes;
          break;
        case r'months':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(VendorXenditWalletMonthsInner)]),
          ) as BuiltList<VendorXenditWalletMonthsInner>;
          result.months.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorXenditWallet deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorXenditWalletBuilder();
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


class VendorXenditWalletEnvironmentEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'TEST')
  static const VendorXenditWalletEnvironmentEnum TEST = _$vendorXenditWalletEnvironmentEnum_TEST;

  static Serializer<VendorXenditWalletEnvironmentEnum> get serializer => _$vendorXenditWalletEnvironmentEnumSerializer;

  const VendorXenditWalletEnvironmentEnum._(String name): super(name);

  static BuiltSet<VendorXenditWalletEnvironmentEnum> get values => _$vendorXenditWalletEnvironmentEnumValues;
  static VendorXenditWalletEnvironmentEnum valueOf(String name) => _$vendorXenditWalletEnvironmentEnumValueOf(name);
}

class VendorXenditWalletCurrencyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PHP')
  static const VendorXenditWalletCurrencyEnum PHP = _$vendorXenditWalletCurrencyEnum_PHP;

  static Serializer<VendorXenditWalletCurrencyEnum> get serializer => _$vendorXenditWalletCurrencyEnumSerializer;

  const VendorXenditWalletCurrencyEnum._(String name): super(name);

  static BuiltSet<VendorXenditWalletCurrencyEnum> get values => _$vendorXenditWalletCurrencyEnumValues;
  static VendorXenditWalletCurrencyEnum valueOf(String name) => _$vendorXenditWalletCurrencyEnumValueOf(name);
}

class VendorXenditWalletBalanceStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'AVAILABLE')
  static const VendorXenditWalletBalanceStatusEnum AVAILABLE = _$vendorXenditWalletBalanceStatusEnum_AVAILABLE;
  @BuiltValueEnumConst(wireName: r'UNAVAILABLE')
  static const VendorXenditWalletBalanceStatusEnum UNAVAILABLE = _$vendorXenditWalletBalanceStatusEnum_UNAVAILABLE;
  @BuiltValueEnumConst(wireName: r'NOT_CONNECTED')
  static const VendorXenditWalletBalanceStatusEnum NOT_CONNECTED = _$vendorXenditWalletBalanceStatusEnum_NOT_CONNECTED;

  static Serializer<VendorXenditWalletBalanceStatusEnum> get serializer => _$vendorXenditWalletBalanceStatusEnumSerializer;

  const VendorXenditWalletBalanceStatusEnum._(String name): super(name);

  static BuiltSet<VendorXenditWalletBalanceStatusEnum> get values => _$vendorXenditWalletBalanceStatusEnumValues;
  static VendorXenditWalletBalanceStatusEnum valueOf(String name) => _$vendorXenditWalletBalanceStatusEnumValueOf(name);
}

/// Safe reason for an unavailable balance. Access denial does not revoke the existing sub-account connection. No provider payload or credential is returned.
class VendorXenditWalletBalanceErrorCodeEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_ACCESS_REQUIRED')
  static const VendorXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_ACCESS_REQUIRED = _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_NOT_CONFIGURED')
  static const VendorXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_NOT_CONFIGURED = _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_INVALID')
  static const VendorXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_INVALID = _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_UNAVAILABLE')
  static const VendorXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_UNAVAILABLE = _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE;

  static Serializer<VendorXenditWalletBalanceErrorCodeEnum> get serializer => _$vendorXenditWalletBalanceErrorCodeEnumSerializer;

  const VendorXenditWalletBalanceErrorCodeEnum._(String name): super(name);

  static BuiltSet<VendorXenditWalletBalanceErrorCodeEnum> get values => _$vendorXenditWalletBalanceErrorCodeEnumValues;
  static VendorXenditWalletBalanceErrorCodeEnum valueOf(String name) => _$vendorXenditWalletBalanceErrorCodeEnumValueOf(name);
}

