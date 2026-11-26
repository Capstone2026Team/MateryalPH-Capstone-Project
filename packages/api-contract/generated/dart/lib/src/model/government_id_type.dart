//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'government_id_type.g.dart';

class GovernmentIdType extends EnumClass {

  @BuiltValueEnumConst(wireName: r'NATIONAL_ID')
  static const GovernmentIdType NATIONAL_ID = _$NATIONAL_ID;
  @BuiltValueEnumConst(wireName: r'DRIVERS_LICENSE')
  static const GovernmentIdType DRIVERS_LICENSE = _$DRIVERS_LICENSE;
  @BuiltValueEnumConst(wireName: r'PASSPORT')
  static const GovernmentIdType PASSPORT = _$PASSPORT;
  @BuiltValueEnumConst(wireName: r'UMID')
  static const GovernmentIdType UMID = _$UMID;

  static Serializer<GovernmentIdType> get serializer => _$governmentIdTypeSerializer;

  const GovernmentIdType._(String name): super(name);

  static BuiltSet<GovernmentIdType> get values => _$values;
  static GovernmentIdType valueOf(String name) => _$valueOf(name);
}

/// Optionally, enum_class can generate a mixin to go with your enum for use
/// with Angular. It exposes your enum constants as getters. So, if you mix it
/// in to your Dart component class, the values become available to the
/// corresponding Angular template.
///
/// Trigger mixin generation by writing a line like this one next to your enum.
abstract class GovernmentIdTypeMixin = Object with _$GovernmentIdTypeMixin;

