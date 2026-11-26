// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_xendit_wallet.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorXenditWalletEnvironmentEnum
    _$vendorXenditWalletEnvironmentEnum_TEST =
    const VendorXenditWalletEnvironmentEnum._('TEST');

VendorXenditWalletEnvironmentEnum _$vendorXenditWalletEnvironmentEnumValueOf(
    String name) {
  switch (name) {
    case 'TEST':
      return _$vendorXenditWalletEnvironmentEnum_TEST;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditWalletEnvironmentEnum>
    _$vendorXenditWalletEnvironmentEnumValues = BuiltSet<
        VendorXenditWalletEnvironmentEnum>(const <VendorXenditWalletEnvironmentEnum>[
  _$vendorXenditWalletEnvironmentEnum_TEST,
]);

const VendorXenditWalletCurrencyEnum _$vendorXenditWalletCurrencyEnum_PHP =
    const VendorXenditWalletCurrencyEnum._('PHP');

VendorXenditWalletCurrencyEnum _$vendorXenditWalletCurrencyEnumValueOf(
    String name) {
  switch (name) {
    case 'PHP':
      return _$vendorXenditWalletCurrencyEnum_PHP;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditWalletCurrencyEnum>
    _$vendorXenditWalletCurrencyEnumValues = BuiltSet<
        VendorXenditWalletCurrencyEnum>(const <VendorXenditWalletCurrencyEnum>[
  _$vendorXenditWalletCurrencyEnum_PHP,
]);

const VendorXenditWalletBalanceStatusEnum
    _$vendorXenditWalletBalanceStatusEnum_AVAILABLE =
    const VendorXenditWalletBalanceStatusEnum._('AVAILABLE');
const VendorXenditWalletBalanceStatusEnum
    _$vendorXenditWalletBalanceStatusEnum_UNAVAILABLE =
    const VendorXenditWalletBalanceStatusEnum._('UNAVAILABLE');
const VendorXenditWalletBalanceStatusEnum
    _$vendorXenditWalletBalanceStatusEnum_NOT_CONNECTED =
    const VendorXenditWalletBalanceStatusEnum._('NOT_CONNECTED');

VendorXenditWalletBalanceStatusEnum
    _$vendorXenditWalletBalanceStatusEnumValueOf(String name) {
  switch (name) {
    case 'AVAILABLE':
      return _$vendorXenditWalletBalanceStatusEnum_AVAILABLE;
    case 'UNAVAILABLE':
      return _$vendorXenditWalletBalanceStatusEnum_UNAVAILABLE;
    case 'NOT_CONNECTED':
      return _$vendorXenditWalletBalanceStatusEnum_NOT_CONNECTED;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditWalletBalanceStatusEnum>
    _$vendorXenditWalletBalanceStatusEnumValues = BuiltSet<
        VendorXenditWalletBalanceStatusEnum>(const <VendorXenditWalletBalanceStatusEnum>[
  _$vendorXenditWalletBalanceStatusEnum_AVAILABLE,
  _$vendorXenditWalletBalanceStatusEnum_UNAVAILABLE,
  _$vendorXenditWalletBalanceStatusEnum_NOT_CONNECTED,
]);

const VendorXenditWalletBalanceErrorCodeEnum
    _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED =
    const VendorXenditWalletBalanceErrorCodeEnum._(
        'XENDIT_BALANCE_ACCESS_REQUIRED');
const VendorXenditWalletBalanceErrorCodeEnum
    _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED =
    const VendorXenditWalletBalanceErrorCodeEnum._(
        'XENDIT_BALANCE_NOT_CONFIGURED');
const VendorXenditWalletBalanceErrorCodeEnum
    _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID =
    const VendorXenditWalletBalanceErrorCodeEnum._('XENDIT_BALANCE_INVALID');
const VendorXenditWalletBalanceErrorCodeEnum
    _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE =
    const VendorXenditWalletBalanceErrorCodeEnum._(
        'XENDIT_BALANCE_UNAVAILABLE');

VendorXenditWalletBalanceErrorCodeEnum
    _$vendorXenditWalletBalanceErrorCodeEnumValueOf(String name) {
  switch (name) {
    case 'XENDIT_BALANCE_ACCESS_REQUIRED':
      return _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED;
    case 'XENDIT_BALANCE_NOT_CONFIGURED':
      return _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED;
    case 'XENDIT_BALANCE_INVALID':
      return _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID;
    case 'XENDIT_BALANCE_UNAVAILABLE':
      return _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditWalletBalanceErrorCodeEnum>
    _$vendorXenditWalletBalanceErrorCodeEnumValues = BuiltSet<
        VendorXenditWalletBalanceErrorCodeEnum>(const <VendorXenditWalletBalanceErrorCodeEnum>[
  _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_ACCESS_REQUIRED,
  _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_NOT_CONFIGURED,
  _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_INVALID,
  _$vendorXenditWalletBalanceErrorCodeEnum_XENDIT_BALANCE_UNAVAILABLE,
]);

Serializer<VendorXenditWalletEnvironmentEnum>
    _$vendorXenditWalletEnvironmentEnumSerializer =
    _$VendorXenditWalletEnvironmentEnumSerializer();
Serializer<VendorXenditWalletCurrencyEnum>
    _$vendorXenditWalletCurrencyEnumSerializer =
    _$VendorXenditWalletCurrencyEnumSerializer();
Serializer<VendorXenditWalletBalanceStatusEnum>
    _$vendorXenditWalletBalanceStatusEnumSerializer =
    _$VendorXenditWalletBalanceStatusEnumSerializer();
Serializer<VendorXenditWalletBalanceErrorCodeEnum>
    _$vendorXenditWalletBalanceErrorCodeEnumSerializer =
    _$VendorXenditWalletBalanceErrorCodeEnumSerializer();

class _$VendorXenditWalletEnvironmentEnumSerializer
    implements PrimitiveSerializer<VendorXenditWalletEnvironmentEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'TEST': 'TEST',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'TEST': 'TEST',
  };

  @override
  final Iterable<Type> types = const <Type>[VendorXenditWalletEnvironmentEnum];
  @override
  final String wireName = 'VendorXenditWalletEnvironmentEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditWalletEnvironmentEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditWalletEnvironmentEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditWalletEnvironmentEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditWalletCurrencyEnumSerializer
    implements PrimitiveSerializer<VendorXenditWalletCurrencyEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PHP': 'PHP',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PHP': 'PHP',
  };

  @override
  final Iterable<Type> types = const <Type>[VendorXenditWalletCurrencyEnum];
  @override
  final String wireName = 'VendorXenditWalletCurrencyEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditWalletCurrencyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditWalletCurrencyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditWalletCurrencyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditWalletBalanceStatusEnumSerializer
    implements PrimitiveSerializer<VendorXenditWalletBalanceStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
    'NOT_CONNECTED': 'NOT_CONNECTED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
    'NOT_CONNECTED': 'NOT_CONNECTED',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorXenditWalletBalanceStatusEnum
  ];
  @override
  final String wireName = 'VendorXenditWalletBalanceStatusEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditWalletBalanceStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditWalletBalanceStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditWalletBalanceStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditWalletBalanceErrorCodeEnumSerializer
    implements PrimitiveSerializer<VendorXenditWalletBalanceErrorCodeEnum> {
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
    VendorXenditWalletBalanceErrorCodeEnum
  ];
  @override
  final String wireName = 'VendorXenditWalletBalanceErrorCodeEnum';

  @override
  Object serialize(Serializers serializers,
          VendorXenditWalletBalanceErrorCodeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditWalletBalanceErrorCodeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditWalletBalanceErrorCodeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditWallet extends VendorXenditWallet {
  @override
  final VendorXenditWalletEnvironmentEnum environment;
  @override
  final VendorXenditWalletCurrencyEnum currency;
  @override
  final VendorXenditWalletBalanceStatusEnum balanceStatus;
  @override
  final VendorXenditWalletBalanceErrorCodeEnum? balanceErrorCode;
  @override
  final int? balanceCentavos;
  @override
  final DateTime? balanceCheckedAt;
  @override
  final int recordedOnlineCollectionsCentavos;
  @override
  final String? accountSuffix;
  @override
  final VendorXenditAccountDetails? accountDetails;
  @override
  final int year;
  @override
  final int currentYear;
  @override
  final int earliestYear;
  @override
  final int annualEarningsCentavos;
  @override
  final BuiltList<VendorXenditWalletMonthsInner> months;

  factory _$VendorXenditWallet(
          [void Function(VendorXenditWalletBuilder)? updates]) =>
      (VendorXenditWalletBuilder()..update(updates))._build();

  _$VendorXenditWallet._(
      {required this.environment,
      required this.currency,
      required this.balanceStatus,
      this.balanceErrorCode,
      this.balanceCentavos,
      this.balanceCheckedAt,
      required this.recordedOnlineCollectionsCentavos,
      this.accountSuffix,
      this.accountDetails,
      required this.year,
      required this.currentYear,
      required this.earliestYear,
      required this.annualEarningsCentavos,
      required this.months})
      : super._();
  @override
  VendorXenditWallet rebuild(
          void Function(VendorXenditWalletBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorXenditWalletBuilder toBuilder() =>
      VendorXenditWalletBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorXenditWallet &&
        environment == other.environment &&
        currency == other.currency &&
        balanceStatus == other.balanceStatus &&
        balanceErrorCode == other.balanceErrorCode &&
        balanceCentavos == other.balanceCentavos &&
        balanceCheckedAt == other.balanceCheckedAt &&
        recordedOnlineCollectionsCentavos ==
            other.recordedOnlineCollectionsCentavos &&
        accountSuffix == other.accountSuffix &&
        accountDetails == other.accountDetails &&
        year == other.year &&
        currentYear == other.currentYear &&
        earliestYear == other.earliestYear &&
        annualEarningsCentavos == other.annualEarningsCentavos &&
        months == other.months;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, environment.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, balanceStatus.hashCode);
    _$hash = $jc(_$hash, balanceErrorCode.hashCode);
    _$hash = $jc(_$hash, balanceCentavos.hashCode);
    _$hash = $jc(_$hash, balanceCheckedAt.hashCode);
    _$hash = $jc(_$hash, recordedOnlineCollectionsCentavos.hashCode);
    _$hash = $jc(_$hash, accountSuffix.hashCode);
    _$hash = $jc(_$hash, accountDetails.hashCode);
    _$hash = $jc(_$hash, year.hashCode);
    _$hash = $jc(_$hash, currentYear.hashCode);
    _$hash = $jc(_$hash, earliestYear.hashCode);
    _$hash = $jc(_$hash, annualEarningsCentavos.hashCode);
    _$hash = $jc(_$hash, months.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorXenditWallet')
          ..add('environment', environment)
          ..add('currency', currency)
          ..add('balanceStatus', balanceStatus)
          ..add('balanceErrorCode', balanceErrorCode)
          ..add('balanceCentavos', balanceCentavos)
          ..add('balanceCheckedAt', balanceCheckedAt)
          ..add('recordedOnlineCollectionsCentavos',
              recordedOnlineCollectionsCentavos)
          ..add('accountSuffix', accountSuffix)
          ..add('accountDetails', accountDetails)
          ..add('year', year)
          ..add('currentYear', currentYear)
          ..add('earliestYear', earliestYear)
          ..add('annualEarningsCentavos', annualEarningsCentavos)
          ..add('months', months))
        .toString();
  }
}

class VendorXenditWalletBuilder
    implements Builder<VendorXenditWallet, VendorXenditWalletBuilder> {
  _$VendorXenditWallet? _$v;

  VendorXenditWalletEnvironmentEnum? _environment;
  VendorXenditWalletEnvironmentEnum? get environment => _$this._environment;
  set environment(VendorXenditWalletEnvironmentEnum? environment) =>
      _$this._environment = environment;

  VendorXenditWalletCurrencyEnum? _currency;
  VendorXenditWalletCurrencyEnum? get currency => _$this._currency;
  set currency(VendorXenditWalletCurrencyEnum? currency) =>
      _$this._currency = currency;

  VendorXenditWalletBalanceStatusEnum? _balanceStatus;
  VendorXenditWalletBalanceStatusEnum? get balanceStatus =>
      _$this._balanceStatus;
  set balanceStatus(VendorXenditWalletBalanceStatusEnum? balanceStatus) =>
      _$this._balanceStatus = balanceStatus;

  VendorXenditWalletBalanceErrorCodeEnum? _balanceErrorCode;
  VendorXenditWalletBalanceErrorCodeEnum? get balanceErrorCode =>
      _$this._balanceErrorCode;
  set balanceErrorCode(
          VendorXenditWalletBalanceErrorCodeEnum? balanceErrorCode) =>
      _$this._balanceErrorCode = balanceErrorCode;

  int? _balanceCentavos;
  int? get balanceCentavos => _$this._balanceCentavos;
  set balanceCentavos(int? balanceCentavos) =>
      _$this._balanceCentavos = balanceCentavos;

  DateTime? _balanceCheckedAt;
  DateTime? get balanceCheckedAt => _$this._balanceCheckedAt;
  set balanceCheckedAt(DateTime? balanceCheckedAt) =>
      _$this._balanceCheckedAt = balanceCheckedAt;

  int? _recordedOnlineCollectionsCentavos;
  int? get recordedOnlineCollectionsCentavos =>
      _$this._recordedOnlineCollectionsCentavos;
  set recordedOnlineCollectionsCentavos(
          int? recordedOnlineCollectionsCentavos) =>
      _$this._recordedOnlineCollectionsCentavos =
          recordedOnlineCollectionsCentavos;

  String? _accountSuffix;
  String? get accountSuffix => _$this._accountSuffix;
  set accountSuffix(String? accountSuffix) =>
      _$this._accountSuffix = accountSuffix;

  VendorXenditAccountDetailsBuilder? _accountDetails;
  VendorXenditAccountDetailsBuilder get accountDetails =>
      _$this._accountDetails ??= VendorXenditAccountDetailsBuilder();
  set accountDetails(VendorXenditAccountDetailsBuilder? accountDetails) =>
      _$this._accountDetails = accountDetails;

  int? _year;
  int? get year => _$this._year;
  set year(int? year) => _$this._year = year;

  int? _currentYear;
  int? get currentYear => _$this._currentYear;
  set currentYear(int? currentYear) => _$this._currentYear = currentYear;

  int? _earliestYear;
  int? get earliestYear => _$this._earliestYear;
  set earliestYear(int? earliestYear) => _$this._earliestYear = earliestYear;

  int? _annualEarningsCentavos;
  int? get annualEarningsCentavos => _$this._annualEarningsCentavos;
  set annualEarningsCentavos(int? annualEarningsCentavos) =>
      _$this._annualEarningsCentavos = annualEarningsCentavos;

  ListBuilder<VendorXenditWalletMonthsInner>? _months;
  ListBuilder<VendorXenditWalletMonthsInner> get months =>
      _$this._months ??= ListBuilder<VendorXenditWalletMonthsInner>();
  set months(ListBuilder<VendorXenditWalletMonthsInner>? months) =>
      _$this._months = months;

  VendorXenditWalletBuilder() {
    VendorXenditWallet._defaults(this);
  }

  VendorXenditWalletBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _environment = $v.environment;
      _currency = $v.currency;
      _balanceStatus = $v.balanceStatus;
      _balanceErrorCode = $v.balanceErrorCode;
      _balanceCentavos = $v.balanceCentavos;
      _balanceCheckedAt = $v.balanceCheckedAt;
      _recordedOnlineCollectionsCentavos = $v.recordedOnlineCollectionsCentavos;
      _accountSuffix = $v.accountSuffix;
      _accountDetails = $v.accountDetails?.toBuilder();
      _year = $v.year;
      _currentYear = $v.currentYear;
      _earliestYear = $v.earliestYear;
      _annualEarningsCentavos = $v.annualEarningsCentavos;
      _months = $v.months.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorXenditWallet other) {
    _$v = other as _$VendorXenditWallet;
  }

  @override
  void update(void Function(VendorXenditWalletBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorXenditWallet build() => _build();

  _$VendorXenditWallet _build() {
    _$VendorXenditWallet _$result;
    try {
      _$result = _$v ??
          _$VendorXenditWallet._(
            environment: BuiltValueNullFieldError.checkNotNull(
                environment, r'VendorXenditWallet', 'environment'),
            currency: BuiltValueNullFieldError.checkNotNull(
                currency, r'VendorXenditWallet', 'currency'),
            balanceStatus: BuiltValueNullFieldError.checkNotNull(
                balanceStatus, r'VendorXenditWallet', 'balanceStatus'),
            balanceErrorCode: balanceErrorCode,
            balanceCentavos: balanceCentavos,
            balanceCheckedAt: balanceCheckedAt,
            recordedOnlineCollectionsCentavos:
                BuiltValueNullFieldError.checkNotNull(
                    recordedOnlineCollectionsCentavos,
                    r'VendorXenditWallet',
                    'recordedOnlineCollectionsCentavos'),
            accountSuffix: accountSuffix,
            accountDetails: _accountDetails?.build(),
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'VendorXenditWallet', 'year'),
            currentYear: BuiltValueNullFieldError.checkNotNull(
                currentYear, r'VendorXenditWallet', 'currentYear'),
            earliestYear: BuiltValueNullFieldError.checkNotNull(
                earliestYear, r'VendorXenditWallet', 'earliestYear'),
            annualEarningsCentavos: BuiltValueNullFieldError.checkNotNull(
                annualEarningsCentavos,
                r'VendorXenditWallet',
                'annualEarningsCentavos'),
            months: months.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'accountDetails';
        _accountDetails?.build();

        _$failedField = 'months';
        months.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'VendorXenditWallet', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
