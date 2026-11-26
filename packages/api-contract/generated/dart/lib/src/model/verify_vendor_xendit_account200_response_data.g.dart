// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'verify_vendor_xendit_account200_response_data.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VerifyVendorXenditAccount200ResponseData
    extends VerifyVendorXenditAccount200ResponseData {
  @override
  final VendorXenditAccountDetails account;
  @override
  final int lockVersion;

  factory _$VerifyVendorXenditAccount200ResponseData(
          [void Function(VerifyVendorXenditAccount200ResponseDataBuilder)?
              updates]) =>
      (VerifyVendorXenditAccount200ResponseDataBuilder()..update(updates))
          ._build();

  _$VerifyVendorXenditAccount200ResponseData._(
      {required this.account, required this.lockVersion})
      : super._();
  @override
  VerifyVendorXenditAccount200ResponseData rebuild(
          void Function(VerifyVendorXenditAccount200ResponseDataBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VerifyVendorXenditAccount200ResponseDataBuilder toBuilder() =>
      VerifyVendorXenditAccount200ResponseDataBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VerifyVendorXenditAccount200ResponseData &&
        account == other.account &&
        lockVersion == other.lockVersion;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, account.hashCode);
    _$hash = $jc(_$hash, lockVersion.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'VerifyVendorXenditAccount200ResponseData')
          ..add('account', account)
          ..add('lockVersion', lockVersion))
        .toString();
  }
}

class VerifyVendorXenditAccount200ResponseDataBuilder
    implements
        Builder<VerifyVendorXenditAccount200ResponseData,
            VerifyVendorXenditAccount200ResponseDataBuilder> {
  _$VerifyVendorXenditAccount200ResponseData? _$v;

  VendorXenditAccountDetailsBuilder? _account;
  VendorXenditAccountDetailsBuilder get account =>
      _$this._account ??= VendorXenditAccountDetailsBuilder();
  set account(VendorXenditAccountDetailsBuilder? account) =>
      _$this._account = account;

  int? _lockVersion;
  int? get lockVersion => _$this._lockVersion;
  set lockVersion(int? lockVersion) => _$this._lockVersion = lockVersion;

  VerifyVendorXenditAccount200ResponseDataBuilder() {
    VerifyVendorXenditAccount200ResponseData._defaults(this);
  }

  VerifyVendorXenditAccount200ResponseDataBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _account = $v.account.toBuilder();
      _lockVersion = $v.lockVersion;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VerifyVendorXenditAccount200ResponseData other) {
    _$v = other as _$VerifyVendorXenditAccount200ResponseData;
  }

  @override
  void update(
      void Function(VerifyVendorXenditAccount200ResponseDataBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VerifyVendorXenditAccount200ResponseData build() => _build();

  _$VerifyVendorXenditAccount200ResponseData _build() {
    _$VerifyVendorXenditAccount200ResponseData _$result;
    try {
      _$result = _$v ??
          _$VerifyVendorXenditAccount200ResponseData._(
            account: account.build(),
            lockVersion: BuiltValueNullFieldError.checkNotNull(lockVersion,
                r'VerifyVendorXenditAccount200ResponseData', 'lockVersion'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'account';
        account.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'VerifyVendorXenditAccount200ResponseData',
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
