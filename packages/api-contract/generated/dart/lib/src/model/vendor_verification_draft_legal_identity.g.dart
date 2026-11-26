// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_verification_draft_legal_identity.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorVerificationDraftLegalIdentityIdTypeEnum
    _$vendorVerificationDraftLegalIdentityIdTypeEnum_NATIONAL_ID =
    const VendorVerificationDraftLegalIdentityIdTypeEnum._('NATIONAL_ID');
const VendorVerificationDraftLegalIdentityIdTypeEnum
    _$vendorVerificationDraftLegalIdentityIdTypeEnum_DRIVERS_LICENSE =
    const VendorVerificationDraftLegalIdentityIdTypeEnum._('DRIVERS_LICENSE');
const VendorVerificationDraftLegalIdentityIdTypeEnum
    _$vendorVerificationDraftLegalIdentityIdTypeEnum_PASSPORT =
    const VendorVerificationDraftLegalIdentityIdTypeEnum._('PASSPORT');
const VendorVerificationDraftLegalIdentityIdTypeEnum
    _$vendorVerificationDraftLegalIdentityIdTypeEnum_UMID =
    const VendorVerificationDraftLegalIdentityIdTypeEnum._('UMID');

VendorVerificationDraftLegalIdentityIdTypeEnum
    _$vendorVerificationDraftLegalIdentityIdTypeEnumValueOf(String name) {
  switch (name) {
    case 'NATIONAL_ID':
      return _$vendorVerificationDraftLegalIdentityIdTypeEnum_NATIONAL_ID;
    case 'DRIVERS_LICENSE':
      return _$vendorVerificationDraftLegalIdentityIdTypeEnum_DRIVERS_LICENSE;
    case 'PASSPORT':
      return _$vendorVerificationDraftLegalIdentityIdTypeEnum_PASSPORT;
    case 'UMID':
      return _$vendorVerificationDraftLegalIdentityIdTypeEnum_UMID;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorVerificationDraftLegalIdentityIdTypeEnum>
    _$vendorVerificationDraftLegalIdentityIdTypeEnumValues = BuiltSet<
        VendorVerificationDraftLegalIdentityIdTypeEnum>(const <VendorVerificationDraftLegalIdentityIdTypeEnum>[
  _$vendorVerificationDraftLegalIdentityIdTypeEnum_NATIONAL_ID,
  _$vendorVerificationDraftLegalIdentityIdTypeEnum_DRIVERS_LICENSE,
  _$vendorVerificationDraftLegalIdentityIdTypeEnum_PASSPORT,
  _$vendorVerificationDraftLegalIdentityIdTypeEnum_UMID,
]);

Serializer<VendorVerificationDraftLegalIdentityIdTypeEnum>
    _$vendorVerificationDraftLegalIdentityIdTypeEnumSerializer =
    _$VendorVerificationDraftLegalIdentityIdTypeEnumSerializer();

class _$VendorVerificationDraftLegalIdentityIdTypeEnumSerializer
    implements
        PrimitiveSerializer<VendorVerificationDraftLegalIdentityIdTypeEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'NATIONAL_ID': 'NATIONAL_ID',
    'DRIVERS_LICENSE': 'DRIVERS_LICENSE',
    'PASSPORT': 'PASSPORT',
    'UMID': 'UMID',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'NATIONAL_ID': 'NATIONAL_ID',
    'DRIVERS_LICENSE': 'DRIVERS_LICENSE',
    'PASSPORT': 'PASSPORT',
    'UMID': 'UMID',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorVerificationDraftLegalIdentityIdTypeEnum
  ];
  @override
  final String wireName = 'VendorVerificationDraftLegalIdentityIdTypeEnum';

  @override
  Object serialize(Serializers serializers,
          VendorVerificationDraftLegalIdentityIdTypeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorVerificationDraftLegalIdentityIdTypeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorVerificationDraftLegalIdentityIdTypeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorVerificationDraftLegalIdentity
    extends VendorVerificationDraftLegalIdentity {
  @override
  final bool? sameAsOwner;
  @override
  final String? surname;
  @override
  final String? firstName;
  @override
  final String? middleName;
  @override
  final String? suffix;
  @override
  final String? companyRegisteredName;
  @override
  final VendorVerificationDraftLegalIdentityIdTypeEnum? idType;
  @override
  final String? idNumber;

  factory _$VendorVerificationDraftLegalIdentity(
          [void Function(VendorVerificationDraftLegalIdentityBuilder)?
              updates]) =>
      (VendorVerificationDraftLegalIdentityBuilder()..update(updates))._build();

  _$VendorVerificationDraftLegalIdentity._(
      {this.sameAsOwner,
      this.surname,
      this.firstName,
      this.middleName,
      this.suffix,
      this.companyRegisteredName,
      this.idType,
      this.idNumber})
      : super._();
  @override
  VendorVerificationDraftLegalIdentity rebuild(
          void Function(VendorVerificationDraftLegalIdentityBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorVerificationDraftLegalIdentityBuilder toBuilder() =>
      VendorVerificationDraftLegalIdentityBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorVerificationDraftLegalIdentity &&
        sameAsOwner == other.sameAsOwner &&
        surname == other.surname &&
        firstName == other.firstName &&
        middleName == other.middleName &&
        suffix == other.suffix &&
        companyRegisteredName == other.companyRegisteredName &&
        idType == other.idType &&
        idNumber == other.idNumber;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, sameAsOwner.hashCode);
    _$hash = $jc(_$hash, surname.hashCode);
    _$hash = $jc(_$hash, firstName.hashCode);
    _$hash = $jc(_$hash, middleName.hashCode);
    _$hash = $jc(_$hash, suffix.hashCode);
    _$hash = $jc(_$hash, companyRegisteredName.hashCode);
    _$hash = $jc(_$hash, idType.hashCode);
    _$hash = $jc(_$hash, idNumber.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorVerificationDraftLegalIdentity')
          ..add('sameAsOwner', sameAsOwner)
          ..add('surname', surname)
          ..add('firstName', firstName)
          ..add('middleName', middleName)
          ..add('suffix', suffix)
          ..add('companyRegisteredName', companyRegisteredName)
          ..add('idType', idType)
          ..add('idNumber', idNumber))
        .toString();
  }
}

class VendorVerificationDraftLegalIdentityBuilder
    implements
        Builder<VendorVerificationDraftLegalIdentity,
            VendorVerificationDraftLegalIdentityBuilder> {
  _$VendorVerificationDraftLegalIdentity? _$v;

  bool? _sameAsOwner;
  bool? get sameAsOwner => _$this._sameAsOwner;
  set sameAsOwner(bool? sameAsOwner) => _$this._sameAsOwner = sameAsOwner;

  String? _surname;
  String? get surname => _$this._surname;
  set surname(String? surname) => _$this._surname = surname;

  String? _firstName;
  String? get firstName => _$this._firstName;
  set firstName(String? firstName) => _$this._firstName = firstName;

  String? _middleName;
  String? get middleName => _$this._middleName;
  set middleName(String? middleName) => _$this._middleName = middleName;

  String? _suffix;
  String? get suffix => _$this._suffix;
  set suffix(String? suffix) => _$this._suffix = suffix;

  String? _companyRegisteredName;
  String? get companyRegisteredName => _$this._companyRegisteredName;
  set companyRegisteredName(String? companyRegisteredName) =>
      _$this._companyRegisteredName = companyRegisteredName;

  VendorVerificationDraftLegalIdentityIdTypeEnum? _idType;
  VendorVerificationDraftLegalIdentityIdTypeEnum? get idType => _$this._idType;
  set idType(VendorVerificationDraftLegalIdentityIdTypeEnum? idType) =>
      _$this._idType = idType;

  String? _idNumber;
  String? get idNumber => _$this._idNumber;
  set idNumber(String? idNumber) => _$this._idNumber = idNumber;

  VendorVerificationDraftLegalIdentityBuilder() {
    VendorVerificationDraftLegalIdentity._defaults(this);
  }

  VendorVerificationDraftLegalIdentityBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _sameAsOwner = $v.sameAsOwner;
      _surname = $v.surname;
      _firstName = $v.firstName;
      _middleName = $v.middleName;
      _suffix = $v.suffix;
      _companyRegisteredName = $v.companyRegisteredName;
      _idType = $v.idType;
      _idNumber = $v.idNumber;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorVerificationDraftLegalIdentity other) {
    _$v = other as _$VendorVerificationDraftLegalIdentity;
  }

  @override
  void update(
      void Function(VendorVerificationDraftLegalIdentityBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorVerificationDraftLegalIdentity build() => _build();

  _$VendorVerificationDraftLegalIdentity _build() {
    final _$result = _$v ??
        _$VendorVerificationDraftLegalIdentity._(
          sameAsOwner: sameAsOwner,
          surname: surname,
          firstName: firstName,
          middleName: middleName,
          suffix: suffix,
          companyRegisteredName: companyRegisteredName,
          idType: idType,
          idNumber: idNumber,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
