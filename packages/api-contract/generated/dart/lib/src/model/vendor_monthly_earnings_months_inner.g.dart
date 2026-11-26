// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_monthly_earnings_months_inner.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorMonthlyEarningsMonthsInner
    extends VendorMonthlyEarningsMonthsInner {
  @override
  final String month;
  @override
  final int earningsCentavos;
  @override
  final int onlineCollectionsCentavos;
  @override
  final int physicalCollectionsCentavos;
  @override
  final int paymentCount;

  factory _$VendorMonthlyEarningsMonthsInner(
          [void Function(VendorMonthlyEarningsMonthsInnerBuilder)? updates]) =>
      (VendorMonthlyEarningsMonthsInnerBuilder()..update(updates))._build();

  _$VendorMonthlyEarningsMonthsInner._(
      {required this.month,
      required this.earningsCentavos,
      required this.onlineCollectionsCentavos,
      required this.physicalCollectionsCentavos,
      required this.paymentCount})
      : super._();
  @override
  VendorMonthlyEarningsMonthsInner rebuild(
          void Function(VendorMonthlyEarningsMonthsInnerBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorMonthlyEarningsMonthsInnerBuilder toBuilder() =>
      VendorMonthlyEarningsMonthsInnerBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorMonthlyEarningsMonthsInner &&
        month == other.month &&
        earningsCentavos == other.earningsCentavos &&
        onlineCollectionsCentavos == other.onlineCollectionsCentavos &&
        physicalCollectionsCentavos == other.physicalCollectionsCentavos &&
        paymentCount == other.paymentCount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, earningsCentavos.hashCode);
    _$hash = $jc(_$hash, onlineCollectionsCentavos.hashCode);
    _$hash = $jc(_$hash, physicalCollectionsCentavos.hashCode);
    _$hash = $jc(_$hash, paymentCount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorMonthlyEarningsMonthsInner')
          ..add('month', month)
          ..add('earningsCentavos', earningsCentavos)
          ..add('onlineCollectionsCentavos', onlineCollectionsCentavos)
          ..add('physicalCollectionsCentavos', physicalCollectionsCentavos)
          ..add('paymentCount', paymentCount))
        .toString();
  }
}

class VendorMonthlyEarningsMonthsInnerBuilder
    implements
        Builder<VendorMonthlyEarningsMonthsInner,
            VendorMonthlyEarningsMonthsInnerBuilder> {
  _$VendorMonthlyEarningsMonthsInner? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  int? _earningsCentavos;
  int? get earningsCentavos => _$this._earningsCentavos;
  set earningsCentavos(int? earningsCentavos) =>
      _$this._earningsCentavos = earningsCentavos;

  int? _onlineCollectionsCentavos;
  int? get onlineCollectionsCentavos => _$this._onlineCollectionsCentavos;
  set onlineCollectionsCentavos(int? onlineCollectionsCentavos) =>
      _$this._onlineCollectionsCentavos = onlineCollectionsCentavos;

  int? _physicalCollectionsCentavos;
  int? get physicalCollectionsCentavos => _$this._physicalCollectionsCentavos;
  set physicalCollectionsCentavos(int? physicalCollectionsCentavos) =>
      _$this._physicalCollectionsCentavos = physicalCollectionsCentavos;

  int? _paymentCount;
  int? get paymentCount => _$this._paymentCount;
  set paymentCount(int? paymentCount) => _$this._paymentCount = paymentCount;

  VendorMonthlyEarningsMonthsInnerBuilder() {
    VendorMonthlyEarningsMonthsInner._defaults(this);
  }

  VendorMonthlyEarningsMonthsInnerBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _earningsCentavos = $v.earningsCentavos;
      _onlineCollectionsCentavos = $v.onlineCollectionsCentavos;
      _physicalCollectionsCentavos = $v.physicalCollectionsCentavos;
      _paymentCount = $v.paymentCount;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorMonthlyEarningsMonthsInner other) {
    _$v = other as _$VendorMonthlyEarningsMonthsInner;
  }

  @override
  void update(void Function(VendorMonthlyEarningsMonthsInnerBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorMonthlyEarningsMonthsInner build() => _build();

  _$VendorMonthlyEarningsMonthsInner _build() {
    final _$result = _$v ??
        _$VendorMonthlyEarningsMonthsInner._(
          month: BuiltValueNullFieldError.checkNotNull(
              month, r'VendorMonthlyEarningsMonthsInner', 'month'),
          earningsCentavos: BuiltValueNullFieldError.checkNotNull(
              earningsCentavos,
              r'VendorMonthlyEarningsMonthsInner',
              'earningsCentavos'),
          onlineCollectionsCentavos: BuiltValueNullFieldError.checkNotNull(
              onlineCollectionsCentavos,
              r'VendorMonthlyEarningsMonthsInner',
              'onlineCollectionsCentavos'),
          physicalCollectionsCentavos: BuiltValueNullFieldError.checkNotNull(
              physicalCollectionsCentavos,
              r'VendorMonthlyEarningsMonthsInner',
              'physicalCollectionsCentavos'),
          paymentCount: BuiltValueNullFieldError.checkNotNull(paymentCount,
              r'VendorMonthlyEarningsMonthsInner', 'paymentCount'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
