//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_xendit_wallet.g.dart';

/// AdminXenditWallet
///
/// Properties:
/// * [environment]
/// * [currency]
/// * [balanceStatus]
/// * [balanceCentavos] - Current platform PHP CASH balance from Xendit in integer centavos; unknown on failure. May be negative.
/// * [balanceCheckedAt]
/// * [balanceErrorCode] - Safe unavailable reason; no credentials or raw provider response.
@BuiltValue()
abstract class AdminXenditWallet implements Built<AdminXenditWallet, AdminXenditWalletBuilder> {
  @BuiltValueField(wireName: r'environment')
  AdminXenditWalletEnvironmentEnum get environment;
  // enum environmentEnum {  TEST,  };

  @BuiltValueField(wireName: r'currency')
  AdminXenditWalletCurrencyEnum get currency;
  // enum currencyEnum {  PHP,  };

  @BuiltValueField(wireName: r'balance_status')
  AdminXenditWalletBalanceStatusEnum get balanceStatus;
  // enum balanceStatusEnum {  AVAILABLE,  UNAVAILABLE,  };

  /// Current platform PHP CASH balance from Xendit in integer centavos; unknown on failure. May be negative.
  @BuiltValueField(wireName: r'balance_centavos')
  int? get balanceCentavos;

  @BuiltValueField(wireName: r'balance_checked_at')
  DateTime? get balanceCheckedAt;

  /// Safe unavailable reason; no credentials or raw provider response.
  @BuiltValueField(wireName: r'balance_error_code')
  AdminXenditWalletBalanceErrorCodeEnum? get balanceErrorCode;
  // enum balanceErrorCodeEnum {  XENDIT_BALANCE_ACCESS_REQUIRED,  XENDIT_BALANCE_NOT_CONFIGURED,  XENDIT_BALANCE_INVALID,  XENDIT_BALANCE_UNAVAILABLE,  ,  };

  AdminXenditWallet._();

  factory AdminXenditWallet([void updates(AdminXenditWalletBuilder b)]) = _$AdminXenditWallet;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminXenditWalletBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminXenditWallet> get serializer => _$AdminXenditWalletSerializer();
}

class _$AdminXenditWalletSerializer implements PrimitiveSerializer<AdminXenditWallet> {
  @override
  final Iterable<Type> types = const [AdminXenditWallet, _$AdminXenditWallet];

  @override
  final String wireName = r'AdminXenditWallet';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminXenditWallet object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'environment';
    yield serializers.serialize(
      object.environment,
      specifiedType: const FullType(AdminXenditWalletEnvironmentEnum),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(AdminXenditWalletCurrencyEnum),
    );
    yield r'balance_status';
    yield serializers.serialize(
      object.balanceStatus,
      specifiedType: const FullType(AdminXenditWalletBalanceStatusEnum),
    );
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
    yield r'balance_error_code';
    yield object.balanceErrorCode == null ? null : serializers.serialize(
      object.balanceErrorCode,
      specifiedType: const FullType.nullable(AdminXenditWalletBalanceErrorCodeEnum),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminXenditWallet object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminXenditWalletBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'environment':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AdminXenditWalletEnvironmentEnum),
          ) as AdminXenditWalletEnvironmentEnum;
          result.environment = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AdminXenditWalletCurrencyEnum),
          ) as AdminXenditWalletCurrencyEnum;
          result.currency = valueDes;
          break;
        case r'balance_status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AdminXenditWalletBalanceStatusEnum),
          ) as AdminXenditWalletBalanceStatusEnum;
          result.balanceStatus = valueDes;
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
        case r'balance_error_code':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(AdminXenditWalletBalanceErrorCodeEnum),
          ) as AdminXenditWalletBalanceErrorCodeEnum?;
          if (valueDes == null) continue;
          result.balanceErrorCode = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminXenditWallet deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminXenditWalletBuilder();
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


class AdminXenditWalletEnvironmentEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'TEST')
  static const AdminXenditWalletEnvironmentEnum TEST = _$adminXenditWalletEnvironmentEnum_TEST;

  static Serializer<AdminXenditWalletEnvironmentEnum> get serializer => _$adminXenditWalletEnvironmentEnumSerializer;

  const AdminXenditWalletEnvironmentEnum._(String name): super(name);

  static BuiltSet<AdminXenditWalletEnvironmentEnum> get values => _$adminXenditWalletEnvironmentEnumValues;
  static AdminXenditWalletEnvironmentEnum valueOf(String name) => _$adminXenditWalletEnvironmentEnumValueOf(name);
}

class AdminXenditWalletCurrencyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PHP')
  static const AdminXenditWalletCurrencyEnum PHP = _$adminXenditWalletCurrencyEnum_PHP;

  static Serializer<AdminXenditWalletCurrencyEnum> get serializer => _$adminXenditWalletCurrencyEnumSerializer;

  const AdminXenditWalletCurrencyEnum._(String name): super(name);

  static BuiltSet<AdminXenditWalletCurrencyEnum> get values => _$adminXenditWalletCurrencyEnumValues;
  static AdminXenditWalletCurrencyEnum valueOf(String name) => _$adminXenditWalletCurrencyEnumValueOf(name);
}

class AdminXenditWalletBalanceStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'AVAILABLE')
  static const AdminXenditWalletBalanceStatusEnum AVAILABLE = _$adminXenditWalletBalanceStatusEnum_AVAILABLE;
  @BuiltValueEnumConst(wireName: r'UNAVAILABLE')
  static const AdminXenditWalletBalanceStatusEnum UNAVAILABLE = _$adminXenditWalletBalanceStatusEnum_UNAVAILABLE;

  static Serializer<AdminXenditWalletBalanceStatusEnum> get serializer => _$adminXenditWalletBalanceStatusEnumSerializer;

  const AdminXenditWalletBalanceStatusEnum._(String name): super(name);

  static BuiltSet<AdminXenditWalletBalanceStatusEnum> get values => _$adminXenditWalletBalanceStatusEnumValues;
  static AdminXenditWalletBalanceStatusEnum valueOf(String name) => _$adminXenditWalletBalanceStatusEnumValueOf(name);
}

/// Safe unavailable reason; no credentials or raw provider response.
class AdminXenditWalletBalanceErrorCodeEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_ACCESS_REQUIRED')
  static const AdminXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_ACCESS_REQUIRED = _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_NOT_CONFIGURED')
  static const AdminXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_NOT_CONFIGURED = _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_INVALID')
  static const AdminXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_INVALID = _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID;
  @BuiltValueEnumConst(wireName: r'XENDIT_BALANCE_UNAVAILABLE')
  static const AdminXenditWalletBalanceErrorCodeEnum XENDIT_BALANCE_UNAVAILABLE = _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE;

  static Serializer<AdminXenditWalletBalanceErrorCodeEnum> get serializer => _$adminXenditWalletBalanceErrorCodeEnumSerializer;

  const AdminXenditWalletBalanceErrorCodeEnum._(String name): super(name);

  static BuiltSet<AdminXenditWalletBalanceErrorCodeEnum> get values => _$adminXenditWalletBalanceErrorCodeEnumValues;
  static AdminXenditWalletBalanceErrorCodeEnum valueOf(String name) => _$adminXenditWalletBalanceErrorCodeEnumValueOf(name);
}

