// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_verification_private_draft_envelope.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorVerificationPrivateDraftEnvelope
    extends VendorVerificationPrivateDraftEnvelope {
  @override
  final VendorVerificationPrivateDraft data;
  @override
  final BuiltMap<String, JsonObject?> meta;
  @override
  final BuiltList<BuiltMap<String, JsonObject?>> errors;

  factory _$VendorVerificationPrivateDraftEnvelope(
          [void Function(VendorVerificationPrivateDraftEnvelopeBuilder)?
              updates]) =>
      (VendorVerificationPrivateDraftEnvelopeBuilder()..update(updates))
          ._build();

  _$VendorVerificationPrivateDraftEnvelope._(
      {required this.data, required this.meta, required this.errors})
      : super._();
  @override
  VendorVerificationPrivateDraftEnvelope rebuild(
          void Function(VendorVerificationPrivateDraftEnvelopeBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorVerificationPrivateDraftEnvelopeBuilder toBuilder() =>
      VendorVerificationPrivateDraftEnvelopeBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorVerificationPrivateDraftEnvelope &&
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
            r'VendorVerificationPrivateDraftEnvelope')
          ..add('data', data)
          ..add('meta', meta)
          ..add('errors', errors))
        .toString();
  }
}

class VendorVerificationPrivateDraftEnvelopeBuilder
    implements
        Builder<VendorVerificationPrivateDraftEnvelope,
            VendorVerificationPrivateDraftEnvelopeBuilder> {
  _$VendorVerificationPrivateDraftEnvelope? _$v;

  VendorVerificationPrivateDraftBuilder? _data;
  VendorVerificationPrivateDraftBuilder get data =>
      _$this._data ??= VendorVerificationPrivateDraftBuilder();
  set data(VendorVerificationPrivateDraftBuilder? data) => _$this._data = data;

  MapBuilder<String, JsonObject?>? _meta;
  MapBuilder<String, JsonObject?> get meta =>
      _$this._meta ??= MapBuilder<String, JsonObject?>();
  set meta(MapBuilder<String, JsonObject?>? meta) => _$this._meta = meta;

  ListBuilder<BuiltMap<String, JsonObject?>>? _errors;
  ListBuilder<BuiltMap<String, JsonObject?>> get errors =>
      _$this._errors ??= ListBuilder<BuiltMap<String, JsonObject?>>();
  set errors(ListBuilder<BuiltMap<String, JsonObject?>>? errors) =>
      _$this._errors = errors;

  VendorVerificationPrivateDraftEnvelopeBuilder() {
    VendorVerificationPrivateDraftEnvelope._defaults(this);
  }

  VendorVerificationPrivateDraftEnvelopeBuilder get _$this {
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
  void replace(VendorVerificationPrivateDraftEnvelope other) {
    _$v = other as _$VendorVerificationPrivateDraftEnvelope;
  }

  @override
  void update(
      void Function(VendorVerificationPrivateDraftEnvelopeBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorVerificationPrivateDraftEnvelope build() => _build();

  _$VendorVerificationPrivateDraftEnvelope _build() {
    _$VendorVerificationPrivateDraftEnvelope _$result;
    try {
      _$result = _$v ??
          _$VendorVerificationPrivateDraftEnvelope._(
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
            r'VendorVerificationPrivateDraftEnvelope',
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
