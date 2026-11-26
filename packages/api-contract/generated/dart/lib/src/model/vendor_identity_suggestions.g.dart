// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_identity_suggestions.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorIdentitySuggestions extends VendorIdentitySuggestions {
  @override
  final String? surname;
  @override
  final String? firstName;
  @override
  final String? middleName;
  @override
  final String? suffix;
  @override
  final String? fullName;
  @override
  final String? idNumber;

  factory _$VendorIdentitySuggestions(
          [void Function(VendorIdentitySuggestionsBuilder)? updates]) =>
      (VendorIdentitySuggestionsBuilder()..update(updates))._build();

  _$VendorIdentitySuggestions._(
      {this.surname,
      this.firstName,
      this.middleName,
      this.suffix,
      this.fullName,
      this.idNumber})
      : super._();
  @override
  VendorIdentitySuggestions rebuild(
          void Function(VendorIdentitySuggestionsBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorIdentitySuggestionsBuilder toBuilder() =>
      VendorIdentitySuggestionsBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorIdentitySuggestions &&
        surname == other.surname &&
        firstName == other.firstName &&
        middleName == other.middleName &&
        suffix == other.suffix &&
        fullName == other.fullName &&
        idNumber == other.idNumber;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, surname.hashCode);
    _$hash = $jc(_$hash, firstName.hashCode);
    _$hash = $jc(_$hash, middleName.hashCode);
    _$hash = $jc(_$hash, suffix.hashCode);
    _$hash = $jc(_$hash, fullName.hashCode);
    _$hash = $jc(_$hash, idNumber.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorIdentitySuggestions')
          ..add('surname', surname)
          ..add('firstName', firstName)
          ..add('middleName', middleName)
          ..add('suffix', suffix)
          ..add('fullName', fullName)
          ..add('idNumber', idNumber))
        .toString();
  }
}

class VendorIdentitySuggestionsBuilder
    implements
        Builder<VendorIdentitySuggestions, VendorIdentitySuggestionsBuilder> {
  _$VendorIdentitySuggestions? _$v;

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

  String? _fullName;
  String? get fullName => _$this._fullName;
  set fullName(String? fullName) => _$this._fullName = fullName;

  String? _idNumber;
  String? get idNumber => _$this._idNumber;
  set idNumber(String? idNumber) => _$this._idNumber = idNumber;

  VendorIdentitySuggestionsBuilder() {
    VendorIdentitySuggestions._defaults(this);
  }

  VendorIdentitySuggestionsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _surname = $v.surname;
      _firstName = $v.firstName;
      _middleName = $v.middleName;
      _suffix = $v.suffix;
      _fullName = $v.fullName;
      _idNumber = $v.idNumber;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorIdentitySuggestions other) {
    _$v = other as _$VendorIdentitySuggestions;
  }

  @override
  void update(void Function(VendorIdentitySuggestionsBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorIdentitySuggestions build() => _build();

  _$VendorIdentitySuggestions _build() {
    final _$result = _$v ??
        _$VendorIdentitySuggestions._(
          surname: surname,
          firstName: firstName,
          middleName: middleName,
          suffix: suffix,
          fullName: fullName,
          idNumber: idNumber,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
