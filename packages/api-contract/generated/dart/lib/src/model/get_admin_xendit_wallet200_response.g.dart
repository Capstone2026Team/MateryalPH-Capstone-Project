// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_admin_xendit_wallet200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetAdminXenditWallet200Response
    extends GetAdminXenditWallet200Response {
  @override
  final AdminXenditWallet data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$GetAdminXenditWallet200Response(
          [void Function(GetAdminXenditWallet200ResponseBuilder)? updates]) =>
      (GetAdminXenditWallet200ResponseBuilder()..update(updates))._build();

  _$GetAdminXenditWallet200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  GetAdminXenditWallet200Response rebuild(
          void Function(GetAdminXenditWallet200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetAdminXenditWallet200ResponseBuilder toBuilder() =>
      GetAdminXenditWallet200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetAdminXenditWallet200Response &&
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
    return (newBuiltValueToStringHelper(r'GetAdminXenditWallet200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class GetAdminXenditWallet200ResponseBuilder
    implements
        Builder<GetAdminXenditWallet200Response,
            GetAdminXenditWallet200ResponseBuilder> {
  _$GetAdminXenditWallet200Response? _$v;

  AdminXenditWalletBuilder? _data;
  AdminXenditWalletBuilder get data =>
      _$this._data ??= AdminXenditWalletBuilder();
  set data(AdminXenditWalletBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  GetAdminXenditWallet200ResponseBuilder() {
    GetAdminXenditWallet200Response._defaults(this);
  }

  GetAdminXenditWallet200ResponseBuilder get _$this {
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
  void replace(GetAdminXenditWallet200Response other) {
    _$v = other as _$GetAdminXenditWallet200Response;
  }

  @override
  void update(void Function(GetAdminXenditWallet200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetAdminXenditWallet200Response build() => _build();

  _$GetAdminXenditWallet200Response _build() {
    _$GetAdminXenditWallet200Response _$result;
    try {
      _$result = _$v ??
          _$GetAdminXenditWallet200Response._(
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
            r'GetAdminXenditWallet200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
