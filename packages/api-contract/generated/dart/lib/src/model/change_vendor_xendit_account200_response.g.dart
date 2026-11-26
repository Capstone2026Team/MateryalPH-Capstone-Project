// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'change_vendor_xendit_account200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ChangeVendorXenditAccount200Response
    extends ChangeVendorXenditAccount200Response {
  @override
  final ChangeVendorXenditAccount200ResponseData data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$ChangeVendorXenditAccount200Response(
          [void Function(ChangeVendorXenditAccount200ResponseBuilder)?
              updates]) =>
      (ChangeVendorXenditAccount200ResponseBuilder()..update(updates))._build();

  _$ChangeVendorXenditAccount200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  ChangeVendorXenditAccount200Response rebuild(
          void Function(ChangeVendorXenditAccount200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ChangeVendorXenditAccount200ResponseBuilder toBuilder() =>
      ChangeVendorXenditAccount200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ChangeVendorXenditAccount200Response &&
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
    return (newBuiltValueToStringHelper(r'ChangeVendorXenditAccount200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class ChangeVendorXenditAccount200ResponseBuilder
    implements
        Builder<ChangeVendorXenditAccount200Response,
            ChangeVendorXenditAccount200ResponseBuilder> {
  _$ChangeVendorXenditAccount200Response? _$v;

  ChangeVendorXenditAccount200ResponseDataBuilder? _data;
  ChangeVendorXenditAccount200ResponseDataBuilder get data =>
      _$this._data ??= ChangeVendorXenditAccount200ResponseDataBuilder();
  set data(ChangeVendorXenditAccount200ResponseDataBuilder? data) =>
      _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  ChangeVendorXenditAccount200ResponseBuilder() {
    ChangeVendorXenditAccount200Response._defaults(this);
  }

  ChangeVendorXenditAccount200ResponseBuilder get _$this {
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
  void replace(ChangeVendorXenditAccount200Response other) {
    _$v = other as _$ChangeVendorXenditAccount200Response;
  }

  @override
  void update(
      void Function(ChangeVendorXenditAccount200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ChangeVendorXenditAccount200Response build() => _build();

  _$ChangeVendorXenditAccount200Response _build() {
    _$ChangeVendorXenditAccount200Response _$result;
    try {
      _$result = _$v ??
          _$ChangeVendorXenditAccount200Response._(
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
            r'ChangeVendorXenditAccount200Response',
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
