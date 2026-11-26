// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_admin_commission_statement200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetAdminCommissionStatement200Response
    extends GetAdminCommissionStatement200Response {
  @override
  final BuiltMap<String, JsonObject?> data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<BuiltMap<String, JsonObject?>> errors;

  factory _$GetAdminCommissionStatement200Response(
          [void Function(GetAdminCommissionStatement200ResponseBuilder)?
              updates]) =>
      (GetAdminCommissionStatement200ResponseBuilder()..update(updates))
          ._build();

  _$GetAdminCommissionStatement200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  GetAdminCommissionStatement200Response rebuild(
          void Function(GetAdminCommissionStatement200ResponseBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetAdminCommissionStatement200ResponseBuilder toBuilder() =>
      GetAdminCommissionStatement200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetAdminCommissionStatement200Response &&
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
    return (newBuiltValueToStringHelper(
            r'GetAdminCommissionStatement200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class GetAdminCommissionStatement200ResponseBuilder
    implements
        Builder<GetAdminCommissionStatement200Response,
            GetAdminCommissionStatement200ResponseBuilder>,
        GenericDataEnvelopeBuilder {
  _$GetAdminCommissionStatement200Response? _$v;

  MapBuilder<String, JsonObject?>? _data;
  MapBuilder<String, JsonObject?> get data =>
      _$this._data ??= MapBuilder<String, JsonObject?>();
  set data(covariant MapBuilder<String, JsonObject?>? data) =>
      _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(covariant MapBuilder<String, JsonObject?>? meta) =>
      _$this._meta = meta;

  ListBuilder<BuiltMap<String, JsonObject?>>? _errors;
  ListBuilder<BuiltMap<String, JsonObject?>> get errors =>
      _$this._errors ??= ListBuilder<BuiltMap<String, JsonObject?>>();
  set errors(covariant ListBuilder<BuiltMap<String, JsonObject?>>? errors) =>
      _$this._errors = errors;

  GetAdminCommissionStatement200ResponseBuilder() {
    GetAdminCommissionStatement200Response._defaults(this);
  }

  GetAdminCommissionStatement200ResponseBuilder get _$this {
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
  void replace(covariant GetAdminCommissionStatement200Response other) {
    _$v = other as _$GetAdminCommissionStatement200Response;
  }

  @override
  void update(
      void Function(GetAdminCommissionStatement200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetAdminCommissionStatement200Response build() => _build();

  _$GetAdminCommissionStatement200Response _build() {
    _$GetAdminCommissionStatement200Response _$result;
    try {
      _$result = _$v ??
          _$GetAdminCommissionStatement200Response._(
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
            r'GetAdminCommissionStatement200Response',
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
