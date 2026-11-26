// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_xendit_wallet_months_inner.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorXenditWalletMonthsInner extends VendorXenditWalletMonthsInner {
  @override
  final String month;
  @override
  final int earningsCentavos;
  @override
  final int paymentCount;

  factory _$VendorXenditWalletMonthsInner(
          [void Function(VendorXenditWalletMonthsInnerBuilder)? updates]) =>
      (VendorXenditWalletMonthsInnerBuilder()..update(updates))._build();

  _$VendorXenditWalletMonthsInner._(
      {required this.month,
      required this.earningsCentavos,
      required this.paymentCount})
      : super._();
  @override
  VendorXenditWalletMonthsInner rebuild(
          void Function(VendorXenditWalletMonthsInnerBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorXenditWalletMonthsInnerBuilder toBuilder() =>
      VendorXenditWalletMonthsInnerBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorXenditWalletMonthsInner &&
        month == other.month &&
        earningsCentavos == other.earningsCentavos &&
        paymentCount == other.paymentCount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, earningsCentavos.hashCode);
    _$hash = $jc(_$hash, paymentCount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorXenditWalletMonthsInner')
          ..add('month', month)
          ..add('earningsCentavos', earningsCentavos)
          ..add('paymentCount', paymentCount))
        .toString();
  }
}

class VendorXenditWalletMonthsInnerBuilder
    implements
        Builder<VendorXenditWalletMonthsInner,
            VendorXenditWalletMonthsInnerBuilder> {
  _$VendorXenditWalletMonthsInner? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  int? _earningsCentavos;
  int? get earningsCentavos => _$this._earningsCentavos;
  set earningsCentavos(int? earningsCentavos) =>
      _$this._earningsCentavos = earningsCentavos;

  int? _paymentCount;
  int? get paymentCount => _$this._paymentCount;
  set paymentCount(int? paymentCount) => _$this._paymentCount = paymentCount;

  VendorXenditWalletMonthsInnerBuilder() {
    VendorXenditWalletMonthsInner._defaults(this);
  }

  VendorXenditWalletMonthsInnerBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _earningsCentavos = $v.earningsCentavos;
      _paymentCount = $v.paymentCount;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorXenditWalletMonthsInner other) {
    _$v = other as _$VendorXenditWalletMonthsInner;
  }

  @override
  void update(void Function(VendorXenditWalletMonthsInnerBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorXenditWalletMonthsInner build() => _build();

  _$VendorXenditWalletMonthsInner _build() {
    final _$result = _$v ??
        _$VendorXenditWalletMonthsInner._(
          month: BuiltValueNullFieldError.checkNotNull(
              month, r'VendorXenditWalletMonthsInner', 'month'),
          earningsCentavos: BuiltValueNullFieldError.checkNotNull(
              earningsCentavos,
              r'VendorXenditWalletMonthsInner',
              'earningsCentavos'),
          paymentCount: BuiltValueNullFieldError.checkNotNull(
              paymentCount, r'VendorXenditWalletMonthsInner', 'paymentCount'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
