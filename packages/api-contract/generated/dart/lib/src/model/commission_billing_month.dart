//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/date.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'commission_billing_month.g.dart';

/// Current Philippine calendar month. Completed, unbilled commission after approved credits; no payment is due until the month closes and its bill is issued. Dispute-held fees are separate. Earlier unbilled months remain in summary.unbilled_centavos.
///
/// Properties:
/// * [label]
/// * [endsOn]
/// * [billsAt] - Scheduled billing at 00:05 Asia/Manila on the first of the next month. Actual issuance may be later.
/// * [accruedCentavos]
/// * [heldCentavos]
@BuiltValue()
abstract class CommissionBillingMonth implements Built<CommissionBillingMonth, CommissionBillingMonthBuilder> {
  @BuiltValueField(wireName: r'label')
  String get label;

  @BuiltValueField(wireName: r'ends_on')
  Date get endsOn;

  /// Scheduled billing at 00:05 Asia/Manila on the first of the next month. Actual issuance may be later.
  @BuiltValueField(wireName: r'bills_at')
  DateTime get billsAt;

  @BuiltValueField(wireName: r'accrued_centavos')
  int get accruedCentavos;

  @BuiltValueField(wireName: r'held_centavos')
  int get heldCentavos;

  CommissionBillingMonth._();

  factory CommissionBillingMonth([void updates(CommissionBillingMonthBuilder b)]) = _$CommissionBillingMonth;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CommissionBillingMonthBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CommissionBillingMonth> get serializer => _$CommissionBillingMonthSerializer();
}

class _$CommissionBillingMonthSerializer implements PrimitiveSerializer<CommissionBillingMonth> {
  @override
  final Iterable<Type> types = const [CommissionBillingMonth, _$CommissionBillingMonth];

  @override
  final String wireName = r'CommissionBillingMonth';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CommissionBillingMonth object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'label';
    yield serializers.serialize(
      object.label,
      specifiedType: const FullType(String),
    );
    yield r'ends_on';
    yield serializers.serialize(
      object.endsOn,
      specifiedType: const FullType(Date),
    );
    yield r'bills_at';
    yield serializers.serialize(
      object.billsAt,
      specifiedType: const FullType(DateTime),
    );
    yield r'accrued_centavos';
    yield serializers.serialize(
      object.accruedCentavos,
      specifiedType: const FullType(int),
    );
    yield r'held_centavos';
    yield serializers.serialize(
      object.heldCentavos,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CommissionBillingMonth object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CommissionBillingMonthBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'label':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.label = valueDes;
          break;
        case r'ends_on':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(Date),
          ) as Date;
          result.endsOn = valueDes;
          break;
        case r'bills_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.billsAt = valueDes;
          break;
        case r'accrued_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.accruedCentavos = valueDes;
          break;
        case r'held_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.heldCentavos = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CommissionBillingMonth deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CommissionBillingMonthBuilder();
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


