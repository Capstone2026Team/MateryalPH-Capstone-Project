// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'commission_billing_month.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CommissionBillingMonth extends CommissionBillingMonth {
  @override
  final String label;
  @override
  final Date endsOn;
  @override
  final DateTime billsAt;
  @override
  final int accruedCentavos;
  @override
  final int heldCentavos;

  factory _$CommissionBillingMonth(
          [void Function(CommissionBillingMonthBuilder)? updates]) =>
      (CommissionBillingMonthBuilder()..update(updates))._build();

  _$CommissionBillingMonth._(
      {required this.label,
      required this.endsOn,
      required this.billsAt,
      required this.accruedCentavos,
      required this.heldCentavos})
      : super._();
  @override
  CommissionBillingMonth rebuild(
          void Function(CommissionBillingMonthBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CommissionBillingMonthBuilder toBuilder() =>
      CommissionBillingMonthBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CommissionBillingMonth &&
        label == other.label &&
        endsOn == other.endsOn &&
        billsAt == other.billsAt &&
        accruedCentavos == other.accruedCentavos &&
        heldCentavos == other.heldCentavos;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, label.hashCode);
    _$hash = $jc(_$hash, endsOn.hashCode);
    _$hash = $jc(_$hash, billsAt.hashCode);
    _$hash = $jc(_$hash, accruedCentavos.hashCode);
    _$hash = $jc(_$hash, heldCentavos.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CommissionBillingMonth')
          ..add('label', label)
          ..add('endsOn', endsOn)
          ..add('billsAt', billsAt)
          ..add('accruedCentavos', accruedCentavos)
          ..add('heldCentavos', heldCentavos))
        .toString();
  }
}

class CommissionBillingMonthBuilder
    implements Builder<CommissionBillingMonth, CommissionBillingMonthBuilder> {
  _$CommissionBillingMonth? _$v;

  String? _label;
  String? get label => _$this._label;
  set label(String? label) => _$this._label = label;

  Date? _endsOn;
  Date? get endsOn => _$this._endsOn;
  set endsOn(Date? endsOn) => _$this._endsOn = endsOn;

  DateTime? _billsAt;
  DateTime? get billsAt => _$this._billsAt;
  set billsAt(DateTime? billsAt) => _$this._billsAt = billsAt;

  int? _accruedCentavos;
  int? get accruedCentavos => _$this._accruedCentavos;
  set accruedCentavos(int? accruedCentavos) =>
      _$this._accruedCentavos = accruedCentavos;

  int? _heldCentavos;
  int? get heldCentavos => _$this._heldCentavos;
  set heldCentavos(int? heldCentavos) => _$this._heldCentavos = heldCentavos;

  CommissionBillingMonthBuilder() {
    CommissionBillingMonth._defaults(this);
  }

  CommissionBillingMonthBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _label = $v.label;
      _endsOn = $v.endsOn;
      _billsAt = $v.billsAt;
      _accruedCentavos = $v.accruedCentavos;
      _heldCentavos = $v.heldCentavos;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CommissionBillingMonth other) {
    _$v = other as _$CommissionBillingMonth;
  }

  @override
  void update(void Function(CommissionBillingMonthBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CommissionBillingMonth build() => _build();

  _$CommissionBillingMonth _build() {
    final _$result = _$v ??
        _$CommissionBillingMonth._(
          label: BuiltValueNullFieldError.checkNotNull(
              label, r'CommissionBillingMonth', 'label'),
          endsOn: BuiltValueNullFieldError.checkNotNull(
              endsOn, r'CommissionBillingMonth', 'endsOn'),
          billsAt: BuiltValueNullFieldError.checkNotNull(
              billsAt, r'CommissionBillingMonth', 'billsAt'),
          accruedCentavos: BuiltValueNullFieldError.checkNotNull(
              accruedCentavos, r'CommissionBillingMonth', 'accruedCentavos'),
          heldCentavos: BuiltValueNullFieldError.checkNotNull(
              heldCentavos, r'CommissionBillingMonth', 'heldCentavos'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
