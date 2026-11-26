// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_identity_extraction_envelope.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorIdentityExtractionEnvelope
    extends VendorIdentityExtractionEnvelope {
  @override
  final VendorIdentityExtraction data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<BuiltMap<String, JsonObject?>> errors;

  factory _$VendorIdentityExtractionEnvelope(
          [void Function(VendorIdentityExtractionEnvelopeBuilder)? updates]) =>
      (VendorIdentityExtractionEnvelopeBuilder()..update(updates))._build();

  _$VendorIdentityExtractionEnvelope._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  VendorIdentityExtractionEnvelope rebuild(
          void Function(VendorIdentityExtractionEnvelopeBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorIdentityExtractionEnvelopeBuilder toBuilder() =>
      VendorIdentityExtractionEnvelopeBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorIdentityExtractionEnvelope &&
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
    return (newBuiltValueToStringHelper(r'VendorIdentityExtractionEnvelope')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class VendorIdentityExtractionEnvelopeBuilder
    implements
        Builder<VendorIdentityExtractionEnvelope,
            VendorIdentityExtractionEnvelopeBuilder> {
  _$VendorIdentityExtractionEnvelope? _$v;

  VendorIdentityExtractionBuilder? _data;
  VendorIdentityExtractionBuilder get data =>
      _$this._data ??= VendorIdentityExtractionBuilder();
  set data(VendorIdentityExtractionBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<BuiltMap<String, JsonObject?>>? _errors;
  ListBuilder<BuiltMap<String, JsonObject?>> get errors =>
      _$this._errors ??= ListBuilder<BuiltMap<String, JsonObject?>>();
  set errors(ListBuilder<BuiltMap<String, JsonObject?>>? errors) =>
      _$this._errors = errors;

  VendorIdentityExtractionEnvelopeBuilder() {
    VendorIdentityExtractionEnvelope._defaults(this);
  }

  VendorIdentityExtractionEnvelopeBuilder get _$this {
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
  void replace(VendorIdentityExtractionEnvelope other) {
    _$v = other as _$VendorIdentityExtractionEnvelope;
  }

  @override
  void update(void Function(VendorIdentityExtractionEnvelopeBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorIdentityExtractionEnvelope build() => _build();

  _$VendorIdentityExtractionEnvelope _build() {
    _$VendorIdentityExtractionEnvelope _$result;
    try {
      _$result = _$v ??
          _$VendorIdentityExtractionEnvelope._(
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
            r'VendorIdentityExtractionEnvelope', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
