// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_verification_private_draft.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorVerificationPrivateDraft extends VendorVerificationPrivateDraft {
  @override
  final String? identityIdNumber;
  @override
  final String? representativeIdNumber;
  @override
  final String? tin;

  factory _$VendorVerificationPrivateDraft(
          [void Function(VendorVerificationPrivateDraftBuilder)? updates]) =>
      (VendorVerificationPrivateDraftBuilder()..update(updates))._build();

  _$VendorVerificationPrivateDraft._(
      {this.identityIdNumber, this.representativeIdNumber, this.tin})
      : super._();
  @override
  VendorVerificationPrivateDraft rebuild(
          void Function(VendorVerificationPrivateDraftBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorVerificationPrivateDraftBuilder toBuilder() =>
      VendorVerificationPrivateDraftBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorVerificationPrivateDraft &&
        identityIdNumber == other.identityIdNumber &&
        representativeIdNumber == other.representativeIdNumber &&
        tin == other.tin;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, identityIdNumber.hashCode);
    _$hash = $jc(_$hash, representativeIdNumber.hashCode);
    _$hash = $jc(_$hash, tin.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorVerificationPrivateDraft')
          ..add('identityIdNumber', identityIdNumber)
          ..add('representativeIdNumber', representativeIdNumber)
          ..add('tin', tin))
        .toString();
  }
}

class VendorVerificationPrivateDraftBuilder
    implements
        Builder<VendorVerificationPrivateDraft,
            VendorVerificationPrivateDraftBuilder> {
  _$VendorVerificationPrivateDraft? _$v;

  String? _identityIdNumber;
  String? get identityIdNumber => _$this._identityIdNumber;
  set identityIdNumber(String? identityIdNumber) =>
      _$this._identityIdNumber = identityIdNumber;

  String? _representativeIdNumber;
  String? get representativeIdNumber => _$this._representativeIdNumber;
  set representativeIdNumber(String? representativeIdNumber) =>
      _$this._representativeIdNumber = representativeIdNumber;

  String? _tin;
  String? get tin => _$this._tin;
  set tin(String? tin) => _$this._tin = tin;

  VendorVerificationPrivateDraftBuilder() {
    VendorVerificationPrivateDraft._defaults(this);
  }

  VendorVerificationPrivateDraftBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _identityIdNumber = $v.identityIdNumber;
      _representativeIdNumber = $v.representativeIdNumber;
      _tin = $v.tin;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorVerificationPrivateDraft other) {
    _$v = other as _$VendorVerificationPrivateDraft;
  }

  @override
  void update(void Function(VendorVerificationPrivateDraftBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorVerificationPrivateDraft build() => _build();

  _$VendorVerificationPrivateDraft _build() {
    final _$result = _$v ??
        _$VendorVerificationPrivateDraft._(
          identityIdNumber: identityIdNumber,
          representativeIdNumber: representativeIdNumber,
          tin: tin,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
