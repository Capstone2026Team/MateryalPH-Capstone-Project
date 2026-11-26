// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'commission_order_totals.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CommissionOrderTotals extends CommissionOrderTotals {
  @override
  final int materialsValueCentavos;
  @override
  final int estimatedCommissionCentavos;
  @override
  final int finalCommissionCentavos;

  factory _$CommissionOrderTotals(
          [void Function(CommissionOrderTotalsBuilder)? updates]) =>
      (CommissionOrderTotalsBuilder()..update(updates))._build();

  _$CommissionOrderTotals._(
      {required this.materialsValueCentavos,
      required this.estimatedCommissionCentavos,
      required this.finalCommissionCentavos})
      : super._();
  @override
  CommissionOrderTotals rebuild(
          void Function(CommissionOrderTotalsBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CommissionOrderTotalsBuilder toBuilder() =>
      CommissionOrderTotalsBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CommissionOrderTotals &&
        materialsValueCentavos == other.materialsValueCentavos &&
        estimatedCommissionCentavos == other.estimatedCommissionCentavos &&
        finalCommissionCentavos == other.finalCommissionCentavos;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, materialsValueCentavos.hashCode);
    _$hash = $jc(_$hash, estimatedCommissionCentavos.hashCode);
    _$hash = $jc(_$hash, finalCommissionCentavos.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CommissionOrderTotals')
          ..add('materialsValueCentavos', materialsValueCentavos)
          ..add('estimatedCommissionCentavos', estimatedCommissionCentavos)
          ..add('finalCommissionCentavos', finalCommissionCentavos))
        .toString();
  }
}

class CommissionOrderTotalsBuilder
    implements Builder<CommissionOrderTotals, CommissionOrderTotalsBuilder> {
  _$CommissionOrderTotals? _$v;

  int? _materialsValueCentavos;
  int? get materialsValueCentavos => _$this._materialsValueCentavos;
  set materialsValueCentavos(int? materialsValueCentavos) =>
      _$this._materialsValueCentavos = materialsValueCentavos;

  int? _estimatedCommissionCentavos;
  int? get estimatedCommissionCentavos => _$this._estimatedCommissionCentavos;
  set estimatedCommissionCentavos(int? estimatedCommissionCentavos) =>
      _$this._estimatedCommissionCentavos = estimatedCommissionCentavos;

  int? _finalCommissionCentavos;
  int? get finalCommissionCentavos => _$this._finalCommissionCentavos;
  set finalCommissionCentavos(int? finalCommissionCentavos) =>
      _$this._finalCommissionCentavos = finalCommissionCentavos;

  CommissionOrderTotalsBuilder() {
    CommissionOrderTotals._defaults(this);
  }

  CommissionOrderTotalsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _materialsValueCentavos = $v.materialsValueCentavos;
      _estimatedCommissionCentavos = $v.estimatedCommissionCentavos;
      _finalCommissionCentavos = $v.finalCommissionCentavos;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CommissionOrderTotals other) {
    _$v = other as _$CommissionOrderTotals;
  }

  @override
  void update(void Function(CommissionOrderTotalsBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CommissionOrderTotals build() => _build();

  _$CommissionOrderTotals _build() {
    final _$result = _$v ??
        _$CommissionOrderTotals._(
          materialsValueCentavos: BuiltValueNullFieldError.checkNotNull(
              materialsValueCentavos,
              r'CommissionOrderTotals',
              'materialsValueCentavos'),
          estimatedCommissionCentavos: BuiltValueNullFieldError.checkNotNull(
              estimatedCommissionCentavos,
              r'CommissionOrderTotals',
              'estimatedCommissionCentavos'),
          finalCommissionCentavos: BuiltValueNullFieldError.checkNotNull(
              finalCommissionCentavos,
              r'CommissionOrderTotals',
              'finalCommissionCentavos'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
