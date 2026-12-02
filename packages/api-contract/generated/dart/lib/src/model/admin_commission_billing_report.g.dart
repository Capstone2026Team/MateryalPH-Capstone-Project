// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_commission_billing_report.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdminCommissionBillingReport extends AdminCommissionBillingReport {
  @override
  final int year;
  @override
  final BuiltList<AdminCommissionBillingMonth> months;
  @override
  final int refundsOwedCentavos;
  @override
  final int pendingCreditCount;

  factory _$AdminCommissionBillingReport(
          [void Function(AdminCommissionBillingReportBuilder)? updates]) =>
      (AdminCommissionBillingReportBuilder()..update(updates))._build();

  _$AdminCommissionBillingReport._(
      {required this.year,
      required this.months,
      required this.refundsOwedCentavos,
      required this.pendingCreditCount})
      : super._();
  @override
  AdminCommissionBillingReport rebuild(
          void Function(AdminCommissionBillingReportBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminCommissionBillingReportBuilder toBuilder() =>
      AdminCommissionBillingReportBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminCommissionBillingReport &&
        year == other.year &&
        months == other.months &&
        refundsOwedCentavos == other.refundsOwedCentavos &&
        pendingCreditCount == other.pendingCreditCount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, year.hashCode);
    _$hash = $jc(_$hash, months.hashCode);
    _$hash = $jc(_$hash, refundsOwedCentavos.hashCode);
    _$hash = $jc(_$hash, pendingCreditCount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdminCommissionBillingReport')
          ..add('year', year)
          ..add('months', months)
          ..add('refundsOwedCentavos', refundsOwedCentavos)
          ..add('pendingCreditCount', pendingCreditCount))
        .toString();
  }
}

class AdminCommissionBillingReportBuilder
    implements
        Builder<AdminCommissionBillingReport,
            AdminCommissionBillingReportBuilder> {
  _$AdminCommissionBillingReport? _$v;

  int? _year;
  int? get year => _$this._year;
  set year(int? year) => _$this._year = year;

  ListBuilder<AdminCommissionBillingMonth>? _months;
  ListBuilder<AdminCommissionBillingMonth> get months =>
      _$this._months ??= ListBuilder<AdminCommissionBillingMonth>();
  set months(ListBuilder<AdminCommissionBillingMonth>? months) =>
      _$this._months = months;

  int? _refundsOwedCentavos;
  int? get refundsOwedCentavos => _$this._refundsOwedCentavos;
  set refundsOwedCentavos(int? refundsOwedCentavos) =>
      _$this._refundsOwedCentavos = refundsOwedCentavos;

  int? _pendingCreditCount;
  int? get pendingCreditCount => _$this._pendingCreditCount;
  set pendingCreditCount(int? pendingCreditCount) =>
      _$this._pendingCreditCount = pendingCreditCount;

  AdminCommissionBillingReportBuilder() {
    AdminCommissionBillingReport._defaults(this);
  }

  AdminCommissionBillingReportBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _year = $v.year;
      _months = $v.months.toBuilder();
      _refundsOwedCentavos = $v.refundsOwedCentavos;
      _pendingCreditCount = $v.pendingCreditCount;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminCommissionBillingReport other) {
    _$v = other as _$AdminCommissionBillingReport;
  }

  @override
  void update(void Function(AdminCommissionBillingReportBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminCommissionBillingReport build() => _build();

  _$AdminCommissionBillingReport _build() {
    _$AdminCommissionBillingReport _$result;
    try {
      _$result = _$v ??
          _$AdminCommissionBillingReport._(
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'AdminCommissionBillingReport', 'year'),
            months: months.build(),
            refundsOwedCentavos: BuiltValueNullFieldError.checkNotNull(
                refundsOwedCentavos,
                r'AdminCommissionBillingReport',
                'refundsOwedCentavos'),
            pendingCreditCount: BuiltValueNullFieldError.checkNotNull(
                pendingCreditCount,
                r'AdminCommissionBillingReport',
                'pendingCreditCount'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'months';
        months.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'AdminCommissionBillingReport', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
