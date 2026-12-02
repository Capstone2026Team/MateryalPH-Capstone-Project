// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_business_evidence_suggestions.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorBusinessEvidenceSuggestionsVatCategoryEnum
    _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_VAT =
    const VendorBusinessEvidenceSuggestionsVatCategoryEnum._('VAT');
const VendorBusinessEvidenceSuggestionsVatCategoryEnum
    _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_NON_VAT =
    const VendorBusinessEvidenceSuggestionsVatCategoryEnum._('NON_VAT');

VendorBusinessEvidenceSuggestionsVatCategoryEnum
    _$vendorBusinessEvidenceSuggestionsVatCategoryEnumValueOf(String name) {
  switch (name) {
    case 'VAT':
      return _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_VAT;
    case 'NON_VAT':
      return _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_NON_VAT;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorBusinessEvidenceSuggestionsVatCategoryEnum>
    _$vendorBusinessEvidenceSuggestionsVatCategoryEnumValues = BuiltSet<
        VendorBusinessEvidenceSuggestionsVatCategoryEnum>(const <VendorBusinessEvidenceSuggestionsVatCategoryEnum>[
  _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_VAT,
  _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_NON_VAT,
]);

Serializer<VendorBusinessEvidenceSuggestionsVatCategoryEnum>
    _$vendorBusinessEvidenceSuggestionsVatCategoryEnumSerializer =
    _$VendorBusinessEvidenceSuggestionsVatCategoryEnumSerializer();

class _$VendorBusinessEvidenceSuggestionsVatCategoryEnumSerializer
    implements
        PrimitiveSerializer<VendorBusinessEvidenceSuggestionsVatCategoryEnum> {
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
    VendorBusinessEvidenceSuggestionsVatCategoryEnum
  ];
  @override
  final String wireName = 'VendorBusinessEvidenceSuggestionsVatCategoryEnum';

  @override
  Object serialize(Serializers serializers,
          VendorBusinessEvidenceSuggestionsVatCategoryEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorBusinessEvidenceSuggestionsVatCategoryEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorBusinessEvidenceSuggestionsVatCategoryEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorBusinessEvidenceSuggestions
    extends VendorBusinessEvidenceSuggestions {
  @override
  final String? registeredName;
  @override
  final String? tradeName;
  @override
  final String? tin;
  @override
  final VendorBusinessEvidenceSuggestionsVatCategoryEnum? vatCategory;
  @override
  final String? birCorReference;
  @override
  final String? registrationDate;

  factory _$VendorBusinessEvidenceSuggestions(
          [void Function(VendorBusinessEvidenceSuggestionsBuilder)? updates]) =>
      (VendorBusinessEvidenceSuggestionsBuilder()..update(updates))._build();

  _$VendorBusinessEvidenceSuggestions._(
      {this.registeredName,
      this.tradeName,
      this.tin,
      this.vatCategory,
      this.birCorReference,
      this.registrationDate})
      : super._();
  @override
  VendorBusinessEvidenceSuggestions rebuild(
          void Function(VendorBusinessEvidenceSuggestionsBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorBusinessEvidenceSuggestionsBuilder toBuilder() =>
      VendorBusinessEvidenceSuggestionsBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorBusinessEvidenceSuggestions &&
        registeredName == other.registeredName &&
        tradeName == other.tradeName &&
        tin == other.tin &&
        vatCategory == other.vatCategory &&
        birCorReference == other.birCorReference &&
        registrationDate == other.registrationDate;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, registeredName.hashCode);
    _$hash = $jc(_$hash, tradeName.hashCode);
    _$hash = $jc(_$hash, tin.hashCode);
    _$hash = $jc(_$hash, vatCategory.hashCode);
    _$hash = $jc(_$hash, birCorReference.hashCode);
    _$hash = $jc(_$hash, registrationDate.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorBusinessEvidenceSuggestions')
          ..add('registeredName', registeredName)
          ..add('tradeName', tradeName)
          ..add('tin', tin)
          ..add('vatCategory', vatCategory)
          ..add('birCorReference', birCorReference)
          ..add('registrationDate', registrationDate))
        .toString();
  }
}

class VendorBusinessEvidenceSuggestionsBuilder
    implements
        Builder<VendorBusinessEvidenceSuggestions,
            VendorBusinessEvidenceSuggestionsBuilder> {
  _$VendorBusinessEvidenceSuggestions? _$v;

  String? _registeredName;
  String? get registeredName => _$this._registeredName;
  set registeredName(String? registeredName) =>
      _$this._registeredName = registeredName;

  String? _tradeName;
  String? get tradeName => _$this._tradeName;
  set tradeName(String? tradeName) => _$this._tradeName = tradeName;

  String? _tin;
  String? get tin => _$this._tin;
  set tin(String? tin) => _$this._tin = tin;

  VendorBusinessEvidenceSuggestionsVatCategoryEnum? _vatCategory;
  VendorBusinessEvidenceSuggestionsVatCategoryEnum? get vatCategory =>
      _$this._vatCategory;
  set vatCategory(
          VendorBusinessEvidenceSuggestionsVatCategoryEnum? vatCategory) =>
      _$this._vatCategory = vatCategory;

  String? _birCorReference;
  String? get birCorReference => _$this._birCorReference;
  set birCorReference(String? birCorReference) =>
      _$this._birCorReference = birCorReference;

  String? _registrationDate;
  String? get registrationDate => _$this._registrationDate;
  set registrationDate(String? registrationDate) =>
      _$this._registrationDate = registrationDate;

  VendorBusinessEvidenceSuggestionsBuilder() {
    VendorBusinessEvidenceSuggestions._defaults(this);
  }

  VendorBusinessEvidenceSuggestionsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _registeredName = $v.registeredName;
      _tradeName = $v.tradeName;
      _tin = $v.tin;
      _vatCategory = $v.vatCategory;
      _birCorReference = $v.birCorReference;
      _registrationDate = $v.registrationDate;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorBusinessEvidenceSuggestions other) {
    _$v = other as _$VendorBusinessEvidenceSuggestions;
  }

  @override
  void update(
      void Function(VendorBusinessEvidenceSuggestionsBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorBusinessEvidenceSuggestions build() => _build();

  _$VendorBusinessEvidenceSuggestions _build() {
    final _$result = _$v ??
        _$VendorBusinessEvidenceSuggestions._(
          registeredName: registeredName,
          tradeName: tradeName,
          tin: tin,
          vatCategory: vatCategory,
          birCorReference: birCorReference,
          registrationDate: registrationDate,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
