// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_vendor_xendit_wallet200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetVendorXenditWallet200Response
    extends GetVendorXenditWallet200Response {
  @override
  final VendorXenditWallet data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$GetVendorXenditWallet200Response(
          [void Function(GetVendorXenditWallet200ResponseBuilder)? updates]) =>
      (GetVendorXenditWallet200ResponseBuilder()..update(updates))._build();

  _$GetVendorXenditWallet200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  GetVendorXenditWallet200Response rebuild(
          void Function(GetVendorXenditWallet200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetVendorXenditWallet200ResponseBuilder toBuilder() =>
      GetVendorXenditWallet200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetVendorXenditWallet200Response &&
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
    return (newBuiltValueToStringHelper(r'GetVendorXenditWallet200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class GetVendorXenditWallet200ResponseBuilder
    implements
        Builder<GetVendorXenditWallet200Response,
            GetVendorXenditWallet200ResponseBuilder> {
  _$GetVendorXenditWallet200Response? _$v;

  VendorXenditWalletBuilder? _data;
  VendorXenditWalletBuilder get data =>
      _$this._data ??= VendorXenditWalletBuilder();
  set data(VendorXenditWalletBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  GetVendorXenditWallet200ResponseBuilder() {
    GetVendorXenditWallet200Response._defaults(this);
  }

  GetVendorXenditWallet200ResponseBuilder get _$this {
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
  void replace(GetVendorXenditWallet200Response other) {
    _$v = other as _$GetVendorXenditWallet200Response;
  }

  @override
  void update(void Function(GetVendorXenditWallet200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetVendorXenditWallet200Response build() => _build();

  _$GetVendorXenditWallet200Response _build() {
    _$GetVendorXenditWallet200Response _$result;
    try {
      _$result = _$v ??
          _$GetVendorXenditWallet200Response._(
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
            r'GetVendorXenditWallet200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
