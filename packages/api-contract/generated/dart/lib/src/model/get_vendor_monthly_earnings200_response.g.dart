// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_vendor_monthly_earnings200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetVendorMonthlyEarnings200Response
    extends GetVendorMonthlyEarnings200Response {
  @override
  final VendorMonthlyEarnings data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<ApiError> errors;

  factory _$GetVendorMonthlyEarnings200Response(
          [void Function(GetVendorMonthlyEarnings200ResponseBuilder)?
              updates]) =>
      (GetVendorMonthlyEarnings200ResponseBuilder()..update(updates))._build();

  _$GetVendorMonthlyEarnings200Response._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  GetVendorMonthlyEarnings200Response rebuild(
          void Function(GetVendorMonthlyEarnings200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetVendorMonthlyEarnings200ResponseBuilder toBuilder() =>
      GetVendorMonthlyEarnings200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetVendorMonthlyEarnings200Response &&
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
    return (newBuiltValueToStringHelper(r'GetVendorMonthlyEarnings200Response')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class GetVendorMonthlyEarnings200ResponseBuilder
    implements
        Builder<GetVendorMonthlyEarnings200Response,
            GetVendorMonthlyEarnings200ResponseBuilder> {
  _$GetVendorMonthlyEarnings200Response? _$v;

  VendorMonthlyEarningsBuilder? _data;
  VendorMonthlyEarningsBuilder get data =>
      _$this._data ??= VendorMonthlyEarningsBuilder();
  set data(VendorMonthlyEarningsBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<ApiError>? _errors;
  ListBuilder<ApiError> get errors =>
      _$this._errors ??= ListBuilder<ApiError>();
  set errors(ListBuilder<ApiError>? errors) => _$this._errors = errors;

  GetVendorMonthlyEarnings200ResponseBuilder() {
    GetVendorMonthlyEarnings200Response._defaults(this);
  }

  GetVendorMonthlyEarnings200ResponseBuilder get _$this {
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
  void replace(GetVendorMonthlyEarnings200Response other) {
    _$v = other as _$GetVendorMonthlyEarnings200Response;
  }

  @override
  void update(
      void Function(GetVendorMonthlyEarnings200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetVendorMonthlyEarnings200Response build() => _build();

  _$GetVendorMonthlyEarnings200Response _build() {
    _$GetVendorMonthlyEarnings200Response _$result;
    try {
      _$result = _$v ??
          _$GetVendorMonthlyEarnings200Response._(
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
        throw BuiltValueNestedFieldError(r'GetVendorMonthlyEarnings200Response',
            _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
