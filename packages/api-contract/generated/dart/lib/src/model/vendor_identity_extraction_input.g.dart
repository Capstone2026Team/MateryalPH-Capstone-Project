// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_identity_extraction_input.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorIdentityExtractionInput extends VendorIdentityExtractionInput {
  @override
  final GovernmentIdType idType;

  factory _$VendorIdentityExtractionInput(
          [void Function(VendorIdentityExtractionInputBuilder)? updates]) =>
      (VendorIdentityExtractionInputBuilder()..update(updates))._build();

  _$VendorIdentityExtractionInput._({required this.idType}) : super._();
  @override
  VendorIdentityExtractionInput rebuild(
          void Function(VendorIdentityExtractionInputBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorIdentityExtractionInputBuilder toBuilder() =>
      VendorIdentityExtractionInputBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorIdentityExtractionInput && idType == other.idType;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, idType.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorIdentityExtractionInput')
          ..add('idType', idType))
        .toString();
  }
}

class VendorIdentityExtractionInputBuilder
    implements
        Builder<VendorIdentityExtractionInput,
            VendorIdentityExtractionInputBuilder> {
  _$VendorIdentityExtractionInput? _$v;

  GovernmentIdType? _idType;
  GovernmentIdType? get idType => _$this._idType;
  set idType(GovernmentIdType? idType) => _$this._idType = idType;

  VendorIdentityExtractionInputBuilder() {
    VendorIdentityExtractionInput._defaults(this);
  }

  VendorIdentityExtractionInputBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _idType = $v.idType;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorIdentityExtractionInput other) {
    _$v = other as _$VendorIdentityExtractionInput;
  }

  @override
  void update(void Function(VendorIdentityExtractionInputBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorIdentityExtractionInput build() => _build();

  _$VendorIdentityExtractionInput _build() {
    final _$result = _$v ??
        _$VendorIdentityExtractionInput._(
          idType: BuiltValueNullFieldError.checkNotNull(
              idType, r'VendorIdentityExtractionInput', 'idType'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
