// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_xendit_wallet.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const AdminXenditWalletEnvironmentEnum _$adminXenditWalletEnvironmentEnum_TEST =
    const AdminXenditWalletEnvironmentEnum._('TEST');

AdminXenditWalletEnvironmentEnum _$adminXenditWalletEnvironmentEnumValueOf(
    String name) {
  switch (name) {
    case 'TEST':
      return _$adminXenditWalletEnvironmentEnum_TEST;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<AdminXenditWalletEnvironmentEnum>
    _$adminXenditWalletEnvironmentEnumValues = BuiltSet<
        AdminXenditWalletEnvironmentEnum>(const <AdminXenditWalletEnvironmentEnum>[
  _$adminXenditWalletEnvironmentEnum_TEST,
]);

const AdminXenditWalletCurrencyEnum _$adminXenditWalletCurrencyEnum_PHP =
    const AdminXenditWalletCurrencyEnum._('PHP');

AdminXenditWalletCurrencyEnum _$adminXenditWalletCurrencyEnumValueOf(
    String name) {
  switch (name) {
    case 'PHP':
      return _$adminXenditWalletCurrencyEnum_PHP;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<AdminXenditWalletCurrencyEnum>
    _$adminXenditWalletCurrencyEnumValues = BuiltSet<
        AdminXenditWalletCurrencyEnum>(const <AdminXenditWalletCurrencyEnum>[
  _$adminXenditWalletCurrencyEnum_PHP,
]);

const AdminXenditWalletBalanceStatusEnum
    _$adminXenditWalletBalanceStatusEnum_AVAILABLE =
    const AdminXenditWalletBalanceStatusEnum._('AVAILABLE');
const AdminXenditWalletBalanceStatusEnum
    _$adminXenditWalletBalanceStatusEnum_UNAVAILABLE =
    const AdminXenditWalletBalanceStatusEnum._('UNAVAILABLE');

AdminXenditWalletBalanceStatusEnum _$adminXenditWalletBalanceStatusEnumValueOf(
    String name) {
  switch (name) {
    case 'AVAILABLE':
      return _$adminXenditWalletBalanceStatusEnum_AVAILABLE;
    case 'UNAVAILABLE':
      return _$adminXenditWalletBalanceStatusEnum_UNAVAILABLE;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<AdminXenditWalletBalanceStatusEnum>
    _$adminXenditWalletBalanceStatusEnumValues = BuiltSet<
        AdminXenditWalletBalanceStatusEnum>(const <AdminXenditWalletBalanceStatusEnum>[
  _$adminXenditWalletBalanceStatusEnum_AVAILABLE,
  _$adminXenditWalletBalanceStatusEnum_UNAVAILABLE,
]);

const AdminXenditWalletBalanceErrorCodeEnum
    _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED =
    const AdminXenditWalletBalanceErrorCodeEnum._(
        'XENDIT_BALANCE_ACCESS_REQUIRED');
const AdminXenditWalletBalanceErrorCodeEnum
    _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED =
    const AdminXenditWalletBalanceErrorCodeEnum._(
        'XENDIT_BALANCE_NOT_CONFIGURED');
const AdminXenditWalletBalanceErrorCodeEnum
    _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID =
    const AdminXenditWalletBalanceErrorCodeEnum._('XENDIT_BALANCE_INVALID');
const AdminXenditWalletBalanceErrorCodeEnum
    _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE =
    const AdminXenditWalletBalanceErrorCodeEnum._('XENDIT_BALANCE_UNAVAILABLE');

AdminXenditWalletBalanceErrorCodeEnum
    _$adminXenditWalletBalanceErrorCodeEnumValueOf(String name) {
  switch (name) {
    case 'XENDIT_BALANCE_ACCESS_REQUIRED':
      return _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED;
    case 'XENDIT_BALANCE_NOT_CONFIGURED':
      return _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED;
    case 'XENDIT_BALANCE_INVALID':
      return _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID;
    case 'XENDIT_BALANCE_UNAVAILABLE':
      return _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<AdminXenditWalletBalanceErrorCodeEnum>
    _$adminXenditWalletBalanceErrorCodeEnumValues = BuiltSet<
        AdminXenditWalletBalanceErrorCodeEnum>(const <AdminXenditWalletBalanceErrorCodeEnum>[
  _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED,
  _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED,
  _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID,
  _$adminXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE,
]);

Serializer<AdminXenditWalletEnvironmentEnum>
    _$adminXenditWalletEnvironmentEnumSerializer =
    _$AdminXenditWalletEnvironmentEnumSerializer();
Serializer<AdminXenditWalletCurrencyEnum>
    _$adminXenditWalletCurrencyEnumSerializer =
    _$AdminXenditWalletCurrencyEnumSerializer();
Serializer<AdminXenditWalletBalanceStatusEnum>
    _$adminXenditWalletBalanceStatusEnumSerializer =
    _$AdminXenditWalletBalanceStatusEnumSerializer();
Serializer<AdminXenditWalletBalanceErrorCodeEnum>
    _$adminXenditWalletBalanceErrorCodeEnumSerializer =
    _$AdminXenditWalletBalanceErrorCodeEnumSerializer();

class _$AdminXenditWalletEnvironmentEnumSerializer
    implements PrimitiveSerializer<AdminXenditWalletEnvironmentEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'TEST': 'TEST',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'TEST': 'TEST',
  };

  @override
  final Iterable<Type> types = const <Type>[AdminXenditWalletEnvironmentEnum];
  @override
  final String wireName = 'AdminXenditWalletEnvironmentEnum';

  @override
  Object serialize(
          Serializers serializers, AdminXenditWalletEnvironmentEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AdminXenditWalletEnvironmentEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AdminXenditWalletEnvironmentEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AdminXenditWalletCurrencyEnumSerializer
    implements PrimitiveSerializer<AdminXenditWalletCurrencyEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PHP': 'PHP',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PHP': 'PHP',
  };

  @override
  final Iterable<Type> types = const <Type>[AdminXenditWalletCurrencyEnum];
  @override
  final String wireName = 'AdminXenditWalletCurrencyEnum';

  @override
  Object serialize(
          Serializers serializers, AdminXenditWalletCurrencyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AdminXenditWalletCurrencyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AdminXenditWalletCurrencyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AdminXenditWalletBalanceStatusEnumSerializer
    implements PrimitiveSerializer<AdminXenditWalletBalanceStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
  };

  @override
  final Iterable<Type> types = const <Type>[AdminXenditWalletBalanceStatusEnum];
  @override
  final String wireName = 'AdminXenditWalletBalanceStatusEnum';

  @override
  Object serialize(
          Serializers serializers, AdminXenditWalletBalanceStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AdminXenditWalletBalanceStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AdminXenditWalletBalanceStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AdminXenditWalletBalanceErrorCodeEnumSerializer
    implements PrimitiveSerializer<AdminXenditWalletBalanceErrorCodeEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'XENDIT_BALANCE_ACCESS_REQUIRED': 'XENDIT_BALANCE_ACCESS_REQUIRED',
    'XENDIT_BALANCE_NOT_CONFIGURED': 'XENDIT_BALANCE_NOT_CONFIGURED',
    'XENDIT_BALANCE_INVALID': 'XENDIT_BALANCE_INVALID',
    'XENDIT_BALANCE_UNAVAILABLE': 'XENDIT_BALANCE_UNAVAILABLE',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'XENDIT_BALANCE_ACCESS_REQUIRED': 'XENDIT_BALANCE_ACCESS_REQUIRED',
    'XENDIT_BALANCE_NOT_CONFIGURED': 'XENDIT_BALANCE_NOT_CONFIGURED',
    'XENDIT_BALANCE_INVALID': 'XENDIT_BALANCE_INVALID',
    'XENDIT_BALANCE_UNAVAILABLE': 'XENDIT_BALANCE_UNAVAILABLE',
  };

  @override
  final Iterable<Type> types = const <Type>[
    AdminXenditWalletBalanceErrorCodeEnum
  ];
  @override
  final String wireName = 'AdminXenditWalletBalanceErrorCodeEnum';

  @override
  Object serialize(
          Serializers serializers, AdminXenditWalletBalanceErrorCodeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AdminXenditWalletBalanceErrorCodeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AdminXenditWalletBalanceErrorCodeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AdminXenditWallet extends AdminXenditWallet {
  @override
  final AdminXenditWalletEnvironmentEnum environment;
  @override
  final AdminXenditWalletCurrencyEnum currency;
  @override
  final AdminXenditWalletBalanceStatusEnum balanceStatus;
  @override
  final int? balanceCentavos;
  @override
  final DateTime? balanceCheckedAt;
  @override
  final AdminXenditWalletBalanceErrorCodeEnum? balanceErrorCode;

  factory _$AdminXenditWallet(
          [void Function(AdminXenditWalletBuilder)? updates]) =>
      (AdminXenditWalletBuilder()..update(updates))._build();

  _$AdminXenditWallet._(
      {required this.environment,
      required this.currency,
      required this.balanceStatus,
      this.balanceCentavos,
      this.balanceCheckedAt,
      this.balanceErrorCode})
      : super._();
  @override
  AdminXenditWallet rebuild(void Function(AdminXenditWalletBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminXenditWalletBuilder toBuilder() =>
      AdminXenditWalletBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminXenditWallet &&
        environment == other.environment &&
        currency == other.currency &&
        balanceStatus == other.balanceStatus &&
        balanceCentavos == other.balanceCentavos &&
        balanceCheckedAt == other.balanceCheckedAt &&
        balanceErrorCode == other.balanceErrorCode;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, environment.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, balanceStatus.hashCode);
    _$hash = $jc(_$hash, balanceCentavos.hashCode);
    _$hash = $jc(_$hash, balanceCheckedAt.hashCode);
    _$hash = $jc(_$hash, balanceErrorCode.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdminXenditWallet')
          ..add('environment', environment)
          ..add('currency', currency)
          ..add('balanceStatus', balanceStatus)
          ..add('balanceCentavos', balanceCentavos)
          ..add('balanceCheckedAt', balanceCheckedAt)
          ..add('balanceErrorCode', balanceErrorCode))
        .toString();
  }
}

class AdminXenditWalletBuilder
    implements Builder<AdminXenditWallet, AdminXenditWalletBuilder> {
  _$AdminXenditWallet? _$v;

  AdminXenditWalletEnvironmentEnum? _environment;
  AdminXenditWalletEnvironmentEnum? get environment => _$this._environment;
  set environment(AdminXenditWalletEnvironmentEnum? environment) =>
      _$this._environment = environment;

  AdminXenditWalletCurrencyEnum? _currency;
  AdminXenditWalletCurrencyEnum? get currency => _$this._currency;
  set currency(AdminXenditWalletCurrencyEnum? currency) =>
      _$this._currency = currency;

  AdminXenditWalletBalanceStatusEnum? _balanceStatus;
  AdminXenditWalletBalanceStatusEnum? get balanceStatus =>
      _$this._balanceStatus;
  set balanceStatus(AdminXenditWalletBalanceStatusEnum? balanceStatus) =>
      _$this._balanceStatus = balanceStatus;

  int? _balanceCentavos;
  int? get balanceCentavos => _$this._balanceCentavos;
  set balanceCentavos(int? balanceCentavos) =>
      _$this._balanceCentavos = balanceCentavos;

  DateTime? _balanceCheckedAt;
  DateTime? get balanceCheckedAt => _$this._balanceCheckedAt;
  set balanceCheckedAt(DateTime? balanceCheckedAt) =>
      _$this._balanceCheckedAt = balanceCheckedAt;

  AdminXenditWalletBalanceErrorCodeEnum? _balanceErrorCode;
  AdminXenditWalletBalanceErrorCodeEnum? get balanceErrorCode =>
      _$this._balanceErrorCode;
  set balanceErrorCode(
          AdminXenditWalletBalanceErrorCodeEnum? balanceErrorCode) =>
      _$this._balanceErrorCode = balanceErrorCode;

  AdminXenditWalletBuilder() {
    AdminXenditWallet._defaults(this);
  }

  AdminXenditWalletBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _environment = $v.environment;
      _currency = $v.currency;
      _balanceStatus = $v.balanceStatus;
      _balanceCentavos = $v.balanceCentavos;
      _balanceCheckedAt = $v.balanceCheckedAt;
      _balanceErrorCode = $v.balanceErrorCode;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminXenditWallet other) {
    _$v = other as _$AdminXenditWallet;
  }

  @override
  void update(void Function(AdminXenditWalletBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminXenditWallet build() => _build();

  _$AdminXenditWallet _build() {
    final _$result = _$v ??
        _$AdminXenditWallet._(
          environment: BuiltValueNullFieldError.checkNotNull(
              environment, r'AdminXenditWallet', 'environment'),
          currency: BuiltValueNullFieldError.checkNotNull(
              currency, r'AdminXenditWallet', 'currency'),
          balanceStatus: BuiltValueNullFieldError.checkNotNull(
              balanceStatus, r'AdminXenditWallet', 'balanceStatus'),
          balanceCentavos: balanceCentavos,
          balanceCheckedAt: balanceCheckedAt,
          balanceErrorCode: balanceErrorCode,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
