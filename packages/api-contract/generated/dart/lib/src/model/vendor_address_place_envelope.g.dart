// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_address_place_envelope.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorAddressPlaceEnvelope extends VendorAddressPlaceEnvelope {
  @override
  final VendorAddressGeocode data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<BuiltMap<String, JsonObject?>> errors;

  factory _$VendorAddressPlaceEnvelope(
          [void Function(VendorAddressPlaceEnvelopeBuilder)? updates]) =>
      (VendorAddressPlaceEnvelopeBuilder()..update(updates))._build();

  _$VendorAddressPlaceEnvelope._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  VendorAddressPlaceEnvelope rebuild(
          void Function(VendorAddressPlaceEnvelopeBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorAddressPlaceEnvelopeBuilder toBuilder() =>
      VendorAddressPlaceEnvelopeBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorAddressPlaceEnvelope &&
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
    return (newBuiltValueToStringHelper(r'VendorAddressPlaceEnvelope')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class VendorAddressPlaceEnvelopeBuilder
    implements
        Builder<VendorAddressPlaceEnvelope, VendorAddressPlaceEnvelopeBuilder> {
  _$VendorAddressPlaceEnvelope? _$v;

  VendorAddressGeocodeBuilder? _data;
  VendorAddressGeocodeBuilder get data =>
      _$this._data ??= VendorAddressGeocodeBuilder();
  set data(VendorAddressGeocodeBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<BuiltMap<String, JsonObject?>>? _errors;
  ListBuilder<BuiltMap<String, JsonObject?>> get errors =>
      _$this._errors ??= ListBuilder<BuiltMap<String, JsonObject?>>();
  set errors(ListBuilder<BuiltMap<String, JsonObject?>>? errors) =>
      _$this._errors = errors;

  VendorAddressPlaceEnvelopeBuilder() {
    VendorAddressPlaceEnvelope._defaults(this);
  }

  VendorAddressPlaceEnvelopeBuilder get _$this {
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
  void replace(VendorAddressPlaceEnvelope other) {
    _$v = other as _$VendorAddressPlaceEnvelope;
  }

  @override
  void update(void Function(VendorAddressPlaceEnvelopeBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorAddressPlaceEnvelope build() => _build();

  _$VendorAddressPlaceEnvelope _build() {
    _$VendorAddressPlaceEnvelope _$result;
    try {
      _$result = _$v ??
          _$VendorAddressPlaceEnvelope._(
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
            r'VendorAddressPlaceEnvelope', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
