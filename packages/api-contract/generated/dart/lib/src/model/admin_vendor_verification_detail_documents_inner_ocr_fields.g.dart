// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_vendor_verification_detail_documents_inner_ocr_fields.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
    _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_VAT =
    const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum._(
        'VAT');
const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
    _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_NON_VAT =
    const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum._(
        'NON_VAT');

AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
    _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumValueOf(
        String name) {
  switch (name) {
    case 'VAT':
      return _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_VAT;
    case 'NON_VAT':
      return _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_NON_VAT;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<
        AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum>
    _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumValues =
    BuiltSet<
        AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum>(const <AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum>[
  _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_VAT,
  _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_NON_VAT,
]);

Serializer<AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum>
    _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumSerializer =
    _$AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumSerializer();

class _$AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumSerializer
    implements
        PrimitiveSerializer<
            AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'VAT': 'VAT',
    'NON_VAT': 'NON_VAT',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'VAT': 'VAT',
    'NON_VAT': 'NON_VAT',
  };

  @override
  final Iterable<Type> types = const <Type>[
    AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
  ];
  @override
  final String wireName =
      'AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum';

  @override
  Object serialize(
          Serializers serializers,
          AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
              object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
      deserialize(Serializers serializers, Object serialized,
              {FullType specifiedType = FullType.unspecified}) =>
          AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum
              .valueOf(_fromWire[serialized] ??
                  (serialized is String ? serialized : ''));
}

class _$AdminVendorVerificationDetailDocumentsInnerOcrFields
    extends AdminVendorVerificationDetailDocumentsInnerOcrFields {
  @override
  final String? surname;
  @override
  final String? firstName;
  @override
  final String? middleName;
  @override
  final String? suffix;
  @override
  final String? idNumberLast4;
  @override
  final String? tinLast4;
  @override
  final AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum?
      vatCategory;
  @override
  final String? registeredName;
  @override
  final String? birCorReference;
  @override
  final Date? issueDate;
  @override
  final Date? expirationDate;

  factory _$AdminVendorVerificationDetailDocumentsInnerOcrFields(
          [void Function(
                  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder)?
              updates]) =>
      (AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder()
            ..update(updates))
          ._build();

  _$AdminVendorVerificationDetailDocumentsInnerOcrFields._(
      {this.surname,
      this.firstName,
      this.middleName,
      this.suffix,
      this.idNumberLast4,
      this.tinLast4,
      this.vatCategory,
      this.registeredName,
      this.birCorReference,
      this.issueDate,
      this.expirationDate})
      : super._();
  @override
  AdminVendorVerificationDetailDocumentsInnerOcrFields rebuild(
          void Function(
                  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder toBuilder() =>
      AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder()
        ..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminVendorVerificationDetailDocumentsInnerOcrFields &&
        surname == other.surname &&
        firstName == other.firstName &&
        middleName == other.middleName &&
        suffix == other.suffix &&
        idNumberLast4 == other.idNumberLast4 &&
        tinLast4 == other.tinLast4 &&
        vatCategory == other.vatCategory &&
        registeredName == other.registeredName &&
        birCorReference == other.birCorReference &&
        issueDate == other.issueDate &&
        expirationDate == other.expirationDate;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, surname.hashCode);
    _$hash = $jc(_$hash, firstName.hashCode);
    _$hash = $jc(_$hash, middleName.hashCode);
    _$hash = $jc(_$hash, suffix.hashCode);
    _$hash = $jc(_$hash, idNumberLast4.hashCode);
    _$hash = $jc(_$hash, tinLast4.hashCode);
    _$hash = $jc(_$hash, vatCategory.hashCode);
    _$hash = $jc(_$hash, registeredName.hashCode);
    _$hash = $jc(_$hash, birCorReference.hashCode);
    _$hash = $jc(_$hash, issueDate.hashCode);
    _$hash = $jc(_$hash, expirationDate.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'AdminVendorVerificationDetailDocumentsInnerOcrFields')
          ..add('surname', surname)
          ..add('firstName', firstName)
          ..add('middleName', middleName)
          ..add('suffix', suffix)
          ..add('idNumberLast4', idNumberLast4)
          ..add('tinLast4', tinLast4)
          ..add('vatCategory', vatCategory)
          ..add('registeredName', registeredName)
          ..add('birCorReference', birCorReference)
          ..add('issueDate', issueDate)
          ..add('expirationDate', expirationDate))
        .toString();
  }
}

class AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder
    implements
        Builder<AdminVendorVerificationDetailDocumentsInnerOcrFields,
            AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder> {
  _$AdminVendorVerificationDetailDocumentsInnerOcrFields? _$v;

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

  String? _idNumberLast4;
  String? get idNumberLast4 => _$this._idNumberLast4;
  set idNumberLast4(String? idNumberLast4) =>
      _$this._idNumberLast4 = idNumberLast4;

  String? _tinLast4;
  String? get tinLast4 => _$this._tinLast4;
  set tinLast4(String? tinLast4) => _$this._tinLast4 = tinLast4;

  AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum?
      _vatCategory;
  AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum?
      get vatCategory => _$this._vatCategory;
  set vatCategory(
          AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum?
              vatCategory) =>
      _$this._vatCategory = vatCategory;

  String? _registeredName;
  String? get registeredName => _$this._registeredName;
  set registeredName(String? registeredName) =>
      _$this._registeredName = registeredName;

  String? _birCorReference;
  String? get birCorReference => _$this._birCorReference;
  set birCorReference(String? birCorReference) =>
      _$this._birCorReference = birCorReference;

  Date? _issueDate;
  Date? get issueDate => _$this._issueDate;
  set issueDate(Date? issueDate) => _$this._issueDate = issueDate;

  Date? _expirationDate;
  Date? get expirationDate => _$this._expirationDate;
  set expirationDate(Date? expirationDate) =>
      _$this._expirationDate = expirationDate;

  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder() {
    AdminVendorVerificationDetailDocumentsInnerOcrFields._defaults(this);
  }

  AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _surname = $v.surname;
      _firstName = $v.firstName;
      _middleName = $v.middleName;
      _suffix = $v.suffix;
      _idNumberLast4 = $v.idNumberLast4;
      _tinLast4 = $v.tinLast4;
      _vatCategory = $v.vatCategory;
      _registeredName = $v.registeredName;
      _birCorReference = $v.birCorReference;
      _issueDate = $v.issueDate;
      _expirationDate = $v.expirationDate;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminVendorVerificationDetailDocumentsInnerOcrFields other) {
    _$v = other as _$AdminVendorVerificationDetailDocumentsInnerOcrFields;
  }

  @override
  void update(
      void Function(
              AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder)?
          updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminVendorVerificationDetailDocumentsInnerOcrFields build() => _build();

  _$AdminVendorVerificationDetailDocumentsInnerOcrFields _build() {
    final _$result = _$v ??
        _$AdminVendorVerificationDetailDocumentsInnerOcrFields._(
          surname: surname,
          firstName: firstName,
          middleName: middleName,
          suffix: suffix,
          idNumberLast4: idNumberLast4,
          tinLast4: tinLast4,
          vatCategory: vatCategory,
          registeredName: registeredName,
          birCorReference: birCorReference,
          issueDate: issueDate,
          expirationDate: expirationDate,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
