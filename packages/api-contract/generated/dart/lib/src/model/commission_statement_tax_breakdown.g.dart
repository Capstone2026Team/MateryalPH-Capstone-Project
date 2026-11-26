// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'commission_statement_tax_breakdown.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CommissionStatementTaxBreakdown
    extends CommissionStatementTaxBreakdown {
  @override
  final int commissionExclusiveCentavos;
  @override
  final int vatCentavos;
  @override
  final int totalInclusiveCentavos;

  factory _$CommissionStatementTaxBreakdown(
          [void Function(CommissionStatementTaxBreakdownBuilder)? updates]) =>
      (CommissionStatementTaxBreakdownBuilder()..update(updates))._build();

  _$CommissionStatementTaxBreakdown._(
      {required this.commissionExclusiveCentavos,
      required this.vatCentavos,
      required this.totalInclusiveCentavos})
      : super._();
  @override
  CommissionStatementTaxBreakdown rebuild(
          void Function(CommissionStatementTaxBreakdownBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CommissionStatementTaxBreakdownBuilder toBuilder() =>
      CommissionStatementTaxBreakdownBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CommissionStatementTaxBreakdown &&
        commissionExclusiveCentavos == other.commissionExclusiveCentavos &&
        vatCentavos == other.vatCentavos &&
        totalInclusiveCentavos == other.totalInclusiveCentavos;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, commissionExclusiveCentavos.hashCode);
    _$hash = $jc(_$hash, vatCentavos.hashCode);
    _$hash = $jc(_$hash, totalInclusiveCentavos.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CommissionStatementTaxBreakdown')
          ..add('commissionExclusiveCentavos', commissionExclusiveCentavos)
          ..add('vatCentavos', vatCentavos)
          ..add('totalInclusiveCentavos', totalInclusiveCentavos))
        .toString();
  }
}

class CommissionStatementTaxBreakdownBuilder
    implements
        Builder<CommissionStatementTaxBreakdown,
            CommissionStatementTaxBreakdownBuilder> {
  _$CommissionStatementTaxBreakdown? _$v;

  int? _commissionExclusiveCentavos;
  int? get commissionExclusiveCentavos => _$this._commissionExclusiveCentavos;
  set commissionExclusiveCentavos(int? commissionExclusiveCentavos) =>
      _$this._commissionExclusiveCentavos = commissionExclusiveCentavos;

  int? _vatCentavos;
  int? get vatCentavos => _$this._vatCentavos;
  set vatCentavos(int? vatCentavos) => _$this._vatCentavos = vatCentavos;

  int? _totalInclusiveCentavos;
  int? get totalInclusiveCentavos => _$this._totalInclusiveCentavos;
  set totalInclusiveCentavos(int? totalInclusiveCentavos) =>
      _$this._totalInclusiveCentavos = totalInclusiveCentavos;

  CommissionStatementTaxBreakdownBuilder() {
    CommissionStatementTaxBreakdown._defaults(this);
  }

  CommissionStatementTaxBreakdownBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _commissionExclusiveCentavos = $v.commissionExclusiveCentavos;
      _vatCentavos = $v.vatCentavos;
      _totalInclusiveCentavos = $v.totalInclusiveCentavos;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CommissionStatementTaxBreakdown other) {
    _$v = other as _$CommissionStatementTaxBreakdown;
  }

  @override
  void update(void Function(CommissionStatementTaxBreakdownBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CommissionStatementTaxBreakdown build() => _build();

  _$CommissionStatementTaxBreakdown _build() {
    final _$result = _$v ??
        _$CommissionStatementTaxBreakdown._(
          commissionExclusiveCentavos: BuiltValueNullFieldError.checkNotNull(
              commissionExclusiveCentavos,
              r'CommissionStatementTaxBreakdown',
              'commissionExclusiveCentavos'),
          vatCentavos: BuiltValueNullFieldError.checkNotNull(
              vatCentavos, r'CommissionStatementTaxBreakdown', 'vatCentavos'),
          totalInclusiveCentavos: BuiltValueNullFieldError.checkNotNull(
              totalInclusiveCentavos,
              r'CommissionStatementTaxBreakdown',
              'totalInclusiveCentavos'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
