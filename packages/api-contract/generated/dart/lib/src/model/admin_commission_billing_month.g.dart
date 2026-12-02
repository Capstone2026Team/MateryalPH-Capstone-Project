// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_commission_billing_month.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdminCommissionBillingMonth extends AdminCommissionBillingMonth {
  @override
  final String month;
  @override
  final int billedCentavos;
  @override
  final int creditsCentavos;
  @override
  final int outstandingCentavos;
  @override
  final int overdueCentavos;
  @override
  final int collectedCentavos;
  @override
  final int refundedCentavos;

  factory _$AdminCommissionBillingMonth(
          [void Function(AdminCommissionBillingMonthBuilder)? updates]) =>
      (AdminCommissionBillingMonthBuilder()..update(updates))._build();

  _$AdminCommissionBillingMonth._(
      {required this.month,
      required this.billedCentavos,
      required this.creditsCentavos,
      required this.outstandingCentavos,
      required this.overdueCentavos,
      required this.collectedCentavos,
      required this.refundedCentavos})
      : super._();
  @override
  AdminCommissionBillingMonth rebuild(
          void Function(AdminCommissionBillingMonthBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminCommissionBillingMonthBuilder toBuilder() =>
      AdminCommissionBillingMonthBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminCommissionBillingMonth &&
        month == other.month &&
        billedCentavos == other.billedCentavos &&
        creditsCentavos == other.creditsCentavos &&
        outstandingCentavos == other.outstandingCentavos &&
        overdueCentavos == other.overdueCentavos &&
        collectedCentavos == other.collectedCentavos &&
        refundedCentavos == other.refundedCentavos;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, billedCentavos.hashCode);
    _$hash = $jc(_$hash, creditsCentavos.hashCode);
    _$hash = $jc(_$hash, outstandingCentavos.hashCode);
    _$hash = $jc(_$hash, overdueCentavos.hashCode);
    _$hash = $jc(_$hash, collectedCentavos.hashCode);
    _$hash = $jc(_$hash, refundedCentavos.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdminCommissionBillingMonth')
          ..add('month', month)
          ..add('billedCentavos', billedCentavos)
          ..add('creditsCentavos', creditsCentavos)
          ..add('outstandingCentavos', outstandingCentavos)
          ..add('overdueCentavos', overdueCentavos)
          ..add('collectedCentavos', collectedCentavos)
          ..add('refundedCentavos', refundedCentavos))
        .toString();
  }
}

class AdminCommissionBillingMonthBuilder
    implements
        Builder<AdminCommissionBillingMonth,
            AdminCommissionBillingMonthBuilder> {
  _$AdminCommissionBillingMonth? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  int? _billedCentavos;
  int? get billedCentavos => _$this._billedCentavos;
  set billedCentavos(int? billedCentavos) =>
      _$this._billedCentavos = billedCentavos;

  int? _creditsCentavos;
  int? get creditsCentavos => _$this._creditsCentavos;
  set creditsCentavos(int? creditsCentavos) =>
      _$this._creditsCentavos = creditsCentavos;

  int? _outstandingCentavos;
  int? get outstandingCentavos => _$this._outstandingCentavos;
  set outstandingCentavos(int? outstandingCentavos) =>
      _$this._outstandingCentavos = outstandingCentavos;

  int? _overdueCentavos;
  int? get overdueCentavos => _$this._overdueCentavos;
  set overdueCentavos(int? overdueCentavos) =>
      _$this._overdueCentavos = overdueCentavos;

  int? _collectedCentavos;
  int? get collectedCentavos => _$this._collectedCentavos;
  set collectedCentavos(int? collectedCentavos) =>
      _$this._collectedCentavos = collectedCentavos;

  int? _refundedCentavos;
  int? get refundedCentavos => _$this._refundedCentavos;
  set refundedCentavos(int? refundedCentavos) =>
      _$this._refundedCentavos = refundedCentavos;

  AdminCommissionBillingMonthBuilder() {
    AdminCommissionBillingMonth._defaults(this);
  }

  AdminCommissionBillingMonthBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _billedCentavos = $v.billedCentavos;
      _creditsCentavos = $v.creditsCentavos;
      _outstandingCentavos = $v.outstandingCentavos;
      _overdueCentavos = $v.overdueCentavos;
      _collectedCentavos = $v.collectedCentavos;
      _refundedCentavos = $v.refundedCentavos;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminCommissionBillingMonth other) {
    _$v = other as _$AdminCommissionBillingMonth;
  }

  @override
  void update(void Function(AdminCommissionBillingMonthBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminCommissionBillingMonth build() => _build();

  _$AdminCommissionBillingMonth _build() {
    final _$result = _$v ??
        _$AdminCommissionBillingMonth._(
          month: BuiltValueNullFieldError.checkNotNull(
              month, r'AdminCommissionBillingMonth', 'month'),
          billedCentavos: BuiltValueNullFieldError.checkNotNull(
              billedCentavos, r'AdminCommissionBillingMonth', 'billedCentavos'),
          creditsCentavos: BuiltValueNullFieldError.checkNotNull(
              creditsCentavos,
              r'AdminCommissionBillingMonth',
              'creditsCentavos'),
          outstandingCentavos: BuiltValueNullFieldError.checkNotNull(
              outstandingCentavos,
              r'AdminCommissionBillingMonth',
              'outstandingCentavos'),
          overdueCentavos: BuiltValueNullFieldError.checkNotNull(
              overdueCentavos,
              r'AdminCommissionBillingMonth',
              'overdueCentavos'),
          collectedCentavos: BuiltValueNullFieldError.checkNotNull(
              collectedCentavos,
              r'AdminCommissionBillingMonth',
              'collectedCentavos'),
          refundedCentavos: BuiltValueNullFieldError.checkNotNull(
              refundedCentavos,
              r'AdminCommissionBillingMonth',
              'refundedCentavos'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
