// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'verify_vendor_xendit_account_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VerifyVendorXenditAccountRequest
    extends VerifyVendorXenditAccountRequest {
  @override
  final String providerAccountId;

  factory _$VerifyVendorXenditAccountRequest(
          [void Function(VerifyVendorXenditAccountRequestBuilder)? updates]) =>
      (VerifyVendorXenditAccountRequestBuilder()..update(updates))._build();

  _$VerifyVendorXenditAccountRequest._({required this.providerAccountId})
      : super._();
  @override
  VerifyVendorXenditAccountRequest rebuild(
          void Function(VerifyVendorXenditAccountRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VerifyVendorXenditAccountRequestBuilder toBuilder() =>
      VerifyVendorXenditAccountRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VerifyVendorXenditAccountRequest &&
        providerAccountId == other.providerAccountId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, providerAccountId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VerifyVendorXenditAccountRequest')
          ..add('providerAccountId', providerAccountId))
        .toString();
  }
}

class VerifyVendorXenditAccountRequestBuilder
    implements
        Builder<VerifyVendorXenditAccountRequest,
            VerifyVendorXenditAccountRequestBuilder> {
  _$VerifyVendorXenditAccountRequest? _$v;

  String? _providerAccountId;
  String? get providerAccountId => _$this._providerAccountId;
  set providerAccountId(String? providerAccountId) =>
      _$this._providerAccountId = providerAccountId;

  VerifyVendorXenditAccountRequestBuilder() {
    VerifyVendorXenditAccountRequest._defaults(this);
  }

  VerifyVendorXenditAccountRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _providerAccountId = $v.providerAccountId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VerifyVendorXenditAccountRequest other) {
    _$v = other as _$VerifyVendorXenditAccountRequest;
  }

  @override
  void update(void Function(VerifyVendorXenditAccountRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VerifyVendorXenditAccountRequest build() => _build();

  _$VerifyVendorXenditAccountRequest _build() {
    final _$result = _$v ??
        _$VerifyVendorXenditAccountRequest._(
          providerAccountId: BuiltValueNullFieldError.checkNotNull(
              providerAccountId,
              r'VerifyVendorXenditAccountRequest',
              'providerAccountId'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
