// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_monthly_earnings.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorMonthlyEarningsEnvironmentEnum
    _$vendorMonthlyEarningsEnvironmentEnum_TEST =
    const VendorMonthlyEarningsEnvironmentEnum._('TEST');

VendorMonthlyEarningsEnvironmentEnum
    _$vendorMonthlyEarningsEnvironmentEnumValueOf(String name) {
  switch (name) {
    case 'TEST':
      return _$vendorMonthlyEarningsEnvironmentEnum_TEST;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorMonthlyEarningsEnvironmentEnum>
    _$vendorMonthlyEarningsEnvironmentEnumValues = BuiltSet<
        VendorMonthlyEarningsEnvironmentEnum>(const <VendorMonthlyEarningsEnvironmentEnum>[
  _$vendorMonthlyEarningsEnvironmentEnum_TEST,
]);

const VendorMonthlyEarningsCurrencyEnum
    _$vendorMonthlyEarningsCurrencyEnum_PHP =
    const VendorMonthlyEarningsCurrencyEnum._('PHP');

VendorMonthlyEarningsCurrencyEnum _$vendorMonthlyEarningsCurrencyEnumValueOf(
    String name) {
  switch (name) {
    case 'PHP':
      return _$vendorMonthlyEarningsCurrencyEnum_PHP;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorMonthlyEarningsCurrencyEnum>
    _$vendorMonthlyEarningsCurrencyEnumValues = BuiltSet<
        VendorMonthlyEarningsCurrencyEnum>(const <VendorMonthlyEarningsCurrencyEnum>[
  _$vendorMonthlyEarningsCurrencyEnum_PHP,
]);

Serializer<VendorMonthlyEarningsEnvironmentEnum>
    _$vendorMonthlyEarningsEnvironmentEnumSerializer =
    _$VendorMonthlyEarningsEnvironmentEnumSerializer();
Serializer<VendorMonthlyEarningsCurrencyEnum>
    _$vendorMonthlyEarningsCurrencyEnumSerializer =
    _$VendorMonthlyEarningsCurrencyEnumSerializer();

class _$VendorMonthlyEarningsEnvironmentEnumSerializer
    implements PrimitiveSerializer<VendorMonthlyEarningsEnvironmentEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'TEST': 'TEST',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'TEST': 'TEST',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorMonthlyEarningsEnvironmentEnum
  ];
  @override
  final String wireName = 'VendorMonthlyEarningsEnvironmentEnum';

  @override
  Object serialize(
          Serializers serializers, VendorMonthlyEarningsEnvironmentEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorMonthlyEarningsEnvironmentEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorMonthlyEarningsEnvironmentEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorMonthlyEarningsCurrencyEnumSerializer
    implements PrimitiveSerializer<VendorMonthlyEarningsCurrencyEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PHP': 'PHP',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PHP': 'PHP',
  };

  @override
  final Iterable<Type> types = const <Type>[VendorMonthlyEarningsCurrencyEnum];
  @override
  final String wireName = 'VendorMonthlyEarningsCurrencyEnum';

  @override
  Object serialize(
          Serializers serializers, VendorMonthlyEarningsCurrencyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorMonthlyEarningsCurrencyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorMonthlyEarningsCurrencyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorMonthlyEarnings extends VendorMonthlyEarnings {
  @override
  final VendorMonthlyEarningsEnvironmentEnum environment;
  @override
  final VendorMonthlyEarningsCurrencyEnum currency;
  @override
  final int year;
  @override
  final int currentYear;
  @override
  final int earliestYear;
  @override
  final int annualEarningsCentavos;
  @override
  final BuiltList<VendorMonthlyEarningsMonthsInner> months;

  factory _$VendorMonthlyEarnings(
          [void Function(VendorMonthlyEarningsBuilder)? updates]) =>
      (VendorMonthlyEarningsBuilder()..update(updates))._build();

  _$VendorMonthlyEarnings._(
      {required this.environment,
      required this.currency,
      required this.year,
      required this.currentYear,
      required this.earliestYear,
      required this.annualEarningsCentavos,
      required this.months})
      : super._();
  @override
  VendorMonthlyEarnings rebuild(
          void Function(VendorMonthlyEarningsBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorMonthlyEarningsBuilder toBuilder() =>
      VendorMonthlyEarningsBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorMonthlyEarnings &&
        environment == other.environment &&
        currency == other.currency &&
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
    return (newBuiltValueToStringHelper(r'VendorMonthlyEarnings')
          ..add('environment', environment)
          ..add('currency', currency)
          ..add('year', year)
          ..add('currentYear', currentYear)
          ..add('earliestYear', earliestYear)
          ..add('annualEarningsCentavos', annualEarningsCentavos)
          ..add('months', months))
        .toString();
  }
}

class VendorMonthlyEarningsBuilder
    implements Builder<VendorMonthlyEarnings, VendorMonthlyEarningsBuilder> {
  _$VendorMonthlyEarnings? _$v;

  VendorMonthlyEarningsEnvironmentEnum? _environment;
  VendorMonthlyEarningsEnvironmentEnum? get environment => _$this._environment;
  set environment(VendorMonthlyEarningsEnvironmentEnum? environment) =>
      _$this._environment = environment;

  VendorMonthlyEarningsCurrencyEnum? _currency;
  VendorMonthlyEarningsCurrencyEnum? get currency => _$this._currency;
  set currency(VendorMonthlyEarningsCurrencyEnum? currency) =>
      _$this._currency = currency;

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

  ListBuilder<VendorMonthlyEarningsMonthsInner>? _months;
  ListBuilder<VendorMonthlyEarningsMonthsInner> get months =>
      _$this._months ??= ListBuilder<VendorMonthlyEarningsMonthsInner>();
  set months(ListBuilder<VendorMonthlyEarningsMonthsInner>? months) =>
      _$this._months = months;

  VendorMonthlyEarningsBuilder() {
    VendorMonthlyEarnings._defaults(this);
  }

  VendorMonthlyEarningsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _environment = $v.environment;
      _currency = $v.currency;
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
  void replace(VendorMonthlyEarnings other) {
    _$v = other as _$VendorMonthlyEarnings;
  }

  @override
  void update(void Function(VendorMonthlyEarningsBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorMonthlyEarnings build() => _build();

  _$VendorMonthlyEarnings _build() {
    _$VendorMonthlyEarnings _$result;
    try {
      _$result = _$v ??
          _$VendorMonthlyEarnings._(
            environment: BuiltValueNullFieldError.checkNotNull(
                environment, r'VendorMonthlyEarnings', 'environment'),
            currency: BuiltValueNullFieldError.checkNotNull(
                currency, r'VendorMonthlyEarnings', 'currency'),
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'VendorMonthlyEarnings', 'year'),
            currentYear: BuiltValueNullFieldError.checkNotNull(
                currentYear, r'VendorMonthlyEarnings', 'currentYear'),
            earliestYear: BuiltValueNullFieldError.checkNotNull(
                earliestYear, r'VendorMonthlyEarnings', 'earliestYear'),
            annualEarningsCentavos: BuiltValueNullFieldError.checkNotNull(
                annualEarningsCentavos,
                r'VendorMonthlyEarnings',
                'annualEarningsCentavos'),
            months: months.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'months';
        months.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'VendorMonthlyEarnings', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
