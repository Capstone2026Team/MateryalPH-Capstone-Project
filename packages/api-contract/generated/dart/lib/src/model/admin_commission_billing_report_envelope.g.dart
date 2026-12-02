// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_commission_billing_report_envelope.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdminCommissionBillingReportEnvelope
    extends AdminCommissionBillingReportEnvelope {
  @override
  final AdminCommissionBillingReport data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$AdminCommissionBillingReportEnvelope(
          [void Function(AdminCommissionBillingReportEnvelopeBuilder)?
              updates]) =>
      (AdminCommissionBillingReportEnvelopeBuilder()..update(updates))._build();

  _$AdminCommissionBillingReportEnvelope._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  AdminCommissionBillingReportEnvelope rebuild(
          void Function(AdminCommissionBillingReportEnvelopeBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminCommissionBillingReportEnvelopeBuilder toBuilder() =>
      AdminCommissionBillingReportEnvelopeBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminCommissionBillingReportEnvelope &&
        data == other.data &&
        meta == other.meta &&
        errors == other.errors;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, data.hashCode);
    _$hash = $jc(_$hash, meta.hashCode);
    _$hash = $jc(_$hash, errors.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdminCommissionBillingReportEnvelope')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class AdminCommissionBillingReportEnvelopeBuilder
    implements
        Builder<AdminCommissionBillingReportEnvelope,
            AdminCommissionBillingReportEnvelopeBuilder> {
  _$AdminCommissionBillingReportEnvelope? _$v;

  AdminCommissionBillingReportBuilder? _data;
  AdminCommissionBillingReportBuilder get data =>
      _$this._data ??= AdminCommissionBillingReportBuilder();
  set data(AdminCommissionBillingReportBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  AdminCommissionBillingReportEnvelopeBuilder() {
    AdminCommissionBillingReportEnvelope._defaults(this);
  }

  AdminCommissionBillingReportEnvelopeBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _data = $v.data.toBuilder();
      _meta = $v.meta.toBuilder();
      _errors = $v.errors.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminCommissionBillingReportEnvelope other) {
    _$v = other as _$AdminCommissionBillingReportEnvelope;
  }

  @override
  void update(
      void Function(AdminCommissionBillingReportEnvelopeBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminCommissionBillingReportEnvelope build() => _build();

  _$AdminCommissionBillingReportEnvelope _build() {
    _$AdminCommissionBillingReportEnvelope _$result;
    try {
      _$result = _$v ??
          _$AdminCommissionBillingReportEnvelope._(
            data: data.build(),
            meta: meta.build(),
            errors: errors.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'data';
        data.build();
        _$failedField = 'meta';
        meta.build();
        _$failedField = 'errors';
        errors.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'AdminCommissionBillingReportEnvelope',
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
