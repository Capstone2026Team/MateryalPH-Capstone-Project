// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_vendor_verification_detail_documents_inner.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdminVendorVerificationDetailDocumentsInner
    extends AdminVendorVerificationDetailDocumentsInner {
  @override
  final AdminVendorVerificationDetailDocumentsInnerOcrFields? ocrFields;

  factory _$AdminVendorVerificationDetailDocumentsInner(
          [void Function(AdminVendorVerificationDetailDocumentsInnerBuilder)?
              updates]) =>
      (AdminVendorVerificationDetailDocumentsInnerBuilder()..update(updates))
          ._build();

  _$AdminVendorVerificationDetailDocumentsInner._({this.ocrFields}) : super._();
  @override
  AdminVendorVerificationDetailDocumentsInner rebuild(
          void Function(AdminVendorVerificationDetailDocumentsInnerBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminVendorVerificationDetailDocumentsInnerBuilder toBuilder() =>
      AdminVendorVerificationDetailDocumentsInnerBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminVendorVerificationDetailDocumentsInner &&
        ocrFields == other.ocrFields;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, ocrFields.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'AdminVendorVerificationDetailDocumentsInner')
          ..add('ocrFields', ocrFields))
        .toString();
  }
}

class AdminVendorVerificationDetailDocumentsInnerBuilder
    implements
        Builder<AdminVendorVerificationDetailDocumentsInner,
            AdminVendorVerificationDetailDocumentsInnerBuilder> {
  _$AdminVendorVerificationDetailDocumentsInner? _$v;

  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder? _ocrFields;
  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder get ocrFields =>
      _$this._ocrFields ??=
          AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder();
  set ocrFields(
          AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder?
              ocrFields) =>
      _$this._ocrFields = ocrFields;

  AdminVendorVerificationDetailDocumentsInnerBuilder() {
    AdminVendorVerificationDetailDocumentsInner._defaults(this);
  }

  AdminVendorVerificationDetailDocumentsInnerBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _ocrFields = $v.ocrFields?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminVendorVerificationDetailDocumentsInner other) {
    _$v = other as _$AdminVendorVerificationDetailDocumentsInner;
  }

  @override
  void update(
      void Function(AdminVendorVerificationDetailDocumentsInnerBuilder)?
          updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminVendorVerificationDetailDocumentsInner build() => _build();

  _$AdminVendorVerificationDetailDocumentsInner _build() {
    _$AdminVendorVerificationDetailDocumentsInner _$result;
    try {
      _$result = _$v ??
          _$AdminVendorVerificationDetailDocumentsInner._(
            ocrFields: _ocrFields?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'ocrFields';
        _ocrFields?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'AdminVendorVerificationDetailDocumentsInner',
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
