// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'government_id_type.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const GovernmentIdType _$NATIONAL_ID = const GovernmentIdType._('NATIONAL_ID');
const GovernmentIdType _$DRIVERS_LICENSE =
    const GovernmentIdType._('DRIVERS_LICENSE');
const GovernmentIdType _$PASSPORT = const GovernmentIdType._('PASSPORT');
const GovernmentIdType _$UMID = const GovernmentIdType._('UMID');

GovernmentIdType _$valueOf(String name) {
  switch (name) {
    case 'NATIONAL_ID':
      return _$NATIONAL_ID;
    case 'DRIVERS_LICENSE':
      return _$DRIVERS_LICENSE;
    case 'PASSPORT':
      return _$PASSPORT;
    case 'UMID':
      return _$UMID;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<GovernmentIdType> _$values =
    BuiltSet<GovernmentIdType>(const <GovernmentIdType>[
  _$NATIONAL_ID,
  _$DRIVERS_LICENSE,
  _$PASSPORT,
  _$UMID,
]);

class _$GovernmentIdTypeMeta {
  const _$GovernmentIdTypeMeta();
  GovernmentIdType get NATIONAL_ID => _$NATIONAL_ID;
  GovernmentIdType get DRIVERS_LICENSE => _$DRIVERS_LICENSE;
  GovernmentIdType get PASSPORT => _$PASSPORT;
  GovernmentIdType get UMID => _$UMID;
  GovernmentIdType valueOf(String name) => _$valueOf(name);
  BuiltSet<GovernmentIdType> get values => _$values;
}

abstract class _$GovernmentIdTypeMixin {
  // ignore: non_constant_identifier_names
  _$GovernmentIdTypeMeta get GovernmentIdType => const _$GovernmentIdTypeMeta();
}

Serializer<GovernmentIdType> _$governmentIdTypeSerializer =
    _$GovernmentIdTypeSerializer();

class _$GovernmentIdTypeSerializer
    implements PrimitiveSerializer<GovernmentIdType> {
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
  final Iterable<Type> types = const <Type>[GovernmentIdType];
  @override
  final String wireName = 'GovernmentIdType';

  @override
  Object serialize(Serializers serializers, GovernmentIdType object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  GovernmentIdType deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      GovernmentIdType.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
