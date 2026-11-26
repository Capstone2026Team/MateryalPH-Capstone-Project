// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'verify_vendor_xendit_account200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VerifyVendorXenditAccount200Response
    extends VerifyVendorXenditAccount200Response {
  @override
  final VerifyVendorXenditAccount200ResponseData data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$VerifyVendorXenditAccount200Response(
          [void Function(VerifyVendorXenditAccount200ResponseBuilder)?
              updates]) =>
      (VerifyVendorXenditAccount200ResponseBuilder()..update(updates))._build();

  _$VerifyVendorXenditAccount200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  VerifyVendorXenditAccount200Response rebuild(
          void Function(VerifyVendorXenditAccount200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VerifyVendorXenditAccount200ResponseBuilder toBuilder() =>
      VerifyVendorXenditAccount200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VerifyVendorXenditAccount200Response &&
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
    return (newBuiltValueToStringHelper(r'VerifyVendorXenditAccount200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class VerifyVendorXenditAccount200ResponseBuilder
    implements
        Builder<VerifyVendorXenditAccount200Response,
            VerifyVendorXenditAccount200ResponseBuilder> {
  _$VerifyVendorXenditAccount200Response? _$v;

  VerifyVendorXenditAccount200ResponseDataBuilder? _data;
  VerifyVendorXenditAccount200ResponseDataBuilder get data =>
      _$this._data ??= VerifyVendorXenditAccount200ResponseDataBuilder();
  set data(VerifyVendorXenditAccount200ResponseDataBuilder? data) =>
      _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  VerifyVendorXenditAccount200ResponseBuilder() {
    VerifyVendorXenditAccount200Response._defaults(this);
  }

  VerifyVendorXenditAccount200ResponseBuilder get _$this {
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
  void replace(VerifyVendorXenditAccount200Response other) {
    _$v = other as _$VerifyVendorXenditAccount200Response;
  }

  @override
  void update(
      void Function(VerifyVendorXenditAccount200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VerifyVendorXenditAccount200Response build() => _build();

  _$VerifyVendorXenditAccount200Response _build() {
    _$VerifyVendorXenditAccount200Response _$result;
    try {
      _$result = _$v ??
          _$VerifyVendorXenditAccount200Response._(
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
            r'VerifyVendorXenditAccount200Response',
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
