// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_admin_commission_statement200_response_all_of_data.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetAdminCommissionStatement200ResponseAllOfData
    extends GetAdminCommissionStatement200ResponseAllOfData {
  @override
  final CommissionStatementTaxBreakdown? taxBreakdown;

  factory _$GetAdminCommissionStatement200ResponseAllOfData(
          [void Function(
                  GetAdminCommissionStatement200ResponseAllOfDataBuilder)?
              updates]) =>
      (GetAdminCommissionStatement200ResponseAllOfDataBuilder()
            ..update(updates))
          ._build();

  _$GetAdminCommissionStatement200ResponseAllOfData._({this.taxBreakdown})
      : super._();
  @override
  GetAdminCommissionStatement200ResponseAllOfData rebuild(
          void Function(GetAdminCommissionStatement200ResponseAllOfDataBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetAdminCommissionStatement200ResponseAllOfDataBuilder toBuilder() =>
      GetAdminCommissionStatement200ResponseAllOfDataBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetAdminCommissionStatement200ResponseAllOfData &&
        taxBreakdown == other.taxBreakdown;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, taxBreakdown.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'GetAdminCommissionStatement200ResponseAllOfData')
          ..add('taxBreakdown', taxBreakdown))
        .toString();
  }
}

class GetAdminCommissionStatement200ResponseAllOfDataBuilder
    implements
        Builder<GetAdminCommissionStatement200ResponseAllOfData,
            GetAdminCommissionStatement200ResponseAllOfDataBuilder> {
  _$GetAdminCommissionStatement200ResponseAllOfData? _$v;

  CommissionStatementTaxBreakdownBuilder? _taxBreakdown;
  CommissionStatementTaxBreakdownBuilder get taxBreakdown =>
      _$this._taxBreakdown ??= CommissionStatementTaxBreakdownBuilder();
  set taxBreakdown(CommissionStatementTaxBreakdownBuilder? taxBreakdown) =>
      _$this._taxBreakdown = taxBreakdown;

  GetAdminCommissionStatement200ResponseAllOfDataBuilder() {
    GetAdminCommissionStatement200ResponseAllOfData._defaults(this);
  }

  GetAdminCommissionStatement200ResponseAllOfDataBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _taxBreakdown = $v.taxBreakdown?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(GetAdminCommissionStatement200ResponseAllOfData other) {
    _$v = other as _$GetAdminCommissionStatement200ResponseAllOfData;
  }

  @override
  void update(
      void Function(GetAdminCommissionStatement200ResponseAllOfDataBuilder)?
          updates) {
    if (updates != null) updates(this);
  }

  @override
  GetAdminCommissionStatement200ResponseAllOfData build() => _build();

  _$GetAdminCommissionStatement200ResponseAllOfData _build() {
    _$GetAdminCommissionStatement200ResponseAllOfData _$result;
    try {
      _$result = _$v ??
          _$GetAdminCommissionStatement200ResponseAllOfData._(
            taxBreakdown: _taxBreakdown?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'taxBreakdown';
        _taxBreakdown?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'GetAdminCommissionStatement200ResponseAllOfData',
            _$failedField,
            e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
