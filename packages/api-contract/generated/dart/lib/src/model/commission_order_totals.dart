//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'commission_order_totals.g.dart';

/// Full current Philippine month assessment totals before pagination, using earned_at for completed fees and created_at (acceptance) for estimates and cancellations. Materials value sums the displayed original materials bases, including cancelled orders. Estimated commission excludes earned and cancelled fees. Final commission sums earned commission less approved reductions, including dispute-held amounts; it is not the amount currently payable.
///
/// Properties:
/// * [materialsValueCentavos]
/// * [estimatedCommissionCentavos]
/// * [finalCommissionCentavos]
@BuiltValue()
abstract class CommissionOrderTotals implements Built<CommissionOrderTotals, CommissionOrderTotalsBuilder> {
  @BuiltValueField(wireName: r'materials_value_centavos')
  int get materialsValueCentavos;

  @BuiltValueField(wireName: r'estimated_commission_centavos')
  int get estimatedCommissionCentavos;

  @BuiltValueField(wireName: r'final_commission_centavos')
  int get finalCommissionCentavos;

  CommissionOrderTotals._();

  factory CommissionOrderTotals([void updates(CommissionOrderTotalsBuilder b)]) = _$CommissionOrderTotals;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CommissionOrderTotalsBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CommissionOrderTotals> get serializer => _$CommissionOrderTotalsSerializer();
}

class _$CommissionOrderTotalsSerializer implements PrimitiveSerializer<CommissionOrderTotals> {
  @override
  final Iterable<Type> types = const [CommissionOrderTotals, _$CommissionOrderTotals];

  @override
  final String wireName = r'CommissionOrderTotals';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CommissionOrderTotals object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'materials_value_centavos';
    yield serializers.serialize(
      object.materialsValueCentavos,
      specifiedType: const FullType(int),
    );
    yield r'estimated_commission_centavos';
    yield serializers.serialize(
      object.estimatedCommissionCentavos,
      specifiedType: const FullType(int),
    );
    yield r'final_commission_centavos';
    yield serializers.serialize(
      object.finalCommissionCentavos,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CommissionOrderTotals object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CommissionOrderTotalsBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'materials_value_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.materialsValueCentavos = valueDes;
          break;
        case r'estimated_commission_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.estimatedCommissionCentavos = valueDes;
          break;
        case r'final_commission_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.finalCommissionCentavos = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CommissionOrderTotals deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CommissionOrderTotalsBuilder();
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


