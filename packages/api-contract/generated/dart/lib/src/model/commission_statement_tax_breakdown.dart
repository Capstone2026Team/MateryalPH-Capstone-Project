//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'commission_statement_tax_breakdown.g.dart';

/// Recorded platform service VAT after fee credits, summed from original PLATFORM_FEE postings and reversals. Independent of current tax configuration, Vendor materials VAT and payments. Null when historical posting evidence is incomplete. Non-VAT postings disclose zero VAT. The total includes VAT; no surcharge is added.
///
/// Properties:
/// * [commissionExclusiveCentavos]
/// * [vatCentavos]
/// * [totalInclusiveCentavos]
@BuiltValue()
abstract class CommissionStatementTaxBreakdown implements Built<CommissionStatementTaxBreakdown, CommissionStatementTaxBreakdownBuilder> {
  @BuiltValueField(wireName: r'commission_exclusive_centavos')
  int get commissionExclusiveCentavos;

  @BuiltValueField(wireName: r'vat_centavos')
  int get vatCentavos;

  @BuiltValueField(wireName: r'total_inclusive_centavos')
  int get totalInclusiveCentavos;

  CommissionStatementTaxBreakdown._();

  factory CommissionStatementTaxBreakdown([void updates(CommissionStatementTaxBreakdownBuilder b)]) = _$CommissionStatementTaxBreakdown;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CommissionStatementTaxBreakdownBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CommissionStatementTaxBreakdown> get serializer => _$CommissionStatementTaxBreakdownSerializer();
}

class _$CommissionStatementTaxBreakdownSerializer implements PrimitiveSerializer<CommissionStatementTaxBreakdown> {
  @override
  final Iterable<Type> types = const [CommissionStatementTaxBreakdown, _$CommissionStatementTaxBreakdown];

  @override
  final String wireName = r'CommissionStatementTaxBreakdown';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CommissionStatementTaxBreakdown object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'commission_exclusive_centavos';
    yield serializers.serialize(
      object.commissionExclusiveCentavos,
      specifiedType: const FullType(int),
    );
    yield r'vat_centavos';
    yield serializers.serialize(
      object.vatCentavos,
      specifiedType: const FullType(int),
    );
    yield r'total_inclusive_centavos';
    yield serializers.serialize(
      object.totalInclusiveCentavos,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CommissionStatementTaxBreakdown object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CommissionStatementTaxBreakdownBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'commission_exclusive_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.commissionExclusiveCentavos = valueDes;
          break;
        case r'vat_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.vatCentavos = valueDes;
          break;
        case r'total_inclusive_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.totalInclusiveCentavos = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CommissionStatementTaxBreakdown deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CommissionStatementTaxBreakdownBuilder();
    final serializedList = (serialized as Iterable<Object?>).toList();
    final unhandled = <Object?>[];
    _deserializeProperties(
      serializers,
      serialized,
      specifiedType: specifiedType,
      serializedList: serializedList,
      unhandled: unhandled,
      result: result,
    );
    return result.build();
  }
}


