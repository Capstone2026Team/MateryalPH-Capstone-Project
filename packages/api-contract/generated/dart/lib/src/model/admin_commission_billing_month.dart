//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_commission_billing_month.g.dart';

/// AdminCommissionBillingMonth
///
/// Properties:
/// * [month]
/// * [billedCentavos]
/// * [creditsCentavos]
/// * [outstandingCentavos]
/// * [overdueCentavos]
/// * [collectedCentavos]
/// * [refundedCentavos]
@BuiltValue()
abstract class AdminCommissionBillingMonth implements Built<AdminCommissionBillingMonth, AdminCommissionBillingMonthBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'billed_centavos')
  int get billedCentavos;

  @BuiltValueField(wireName: r'credits_centavos')
  int get creditsCentavos;

  @BuiltValueField(wireName: r'outstanding_centavos')
  int get outstandingCentavos;

  @BuiltValueField(wireName: r'overdue_centavos')
  int get overdueCentavos;

  @BuiltValueField(wireName: r'collected_centavos')
  int get collectedCentavos;

  @BuiltValueField(wireName: r'refunded_centavos')
  int get refundedCentavos;

  AdminCommissionBillingMonth._();

  factory AdminCommissionBillingMonth([void updates(AdminCommissionBillingMonthBuilder b)]) = _$AdminCommissionBillingMonth;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminCommissionBillingMonthBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminCommissionBillingMonth> get serializer => _$AdminCommissionBillingMonthSerializer();
}

class _$AdminCommissionBillingMonthSerializer implements PrimitiveSerializer<AdminCommissionBillingMonth> {
  @override
  final Iterable<Type> types = const [AdminCommissionBillingMonth, _$AdminCommissionBillingMonth];

  @override
  final String wireName = r'AdminCommissionBillingMonth';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminCommissionBillingMonth object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'billed_centavos';
    yield serializers.serialize(
      object.billedCentavos,
      specifiedType: const FullType(int),
    );
    yield r'credits_centavos';
    yield serializers.serialize(
      object.creditsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'outstanding_centavos';
    yield serializers.serialize(
      object.outstandingCentavos,
      specifiedType: const FullType(int),
    );
    yield r'overdue_centavos';
    yield serializers.serialize(
      object.overdueCentavos,
      specifiedType: const FullType(int),
    );
    yield r'collected_centavos';
    yield serializers.serialize(
      object.collectedCentavos,
      specifiedType: const FullType(int),
    );
    yield r'refunded_centavos';
    yield serializers.serialize(
      object.refundedCentavos,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminCommissionBillingMonth object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminCommissionBillingMonthBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.month = valueDes;
          break;
        case r'billed_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.billedCentavos = valueDes;
          break;
        case r'credits_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.creditsCentavos = valueDes;
          break;
        case r'outstanding_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.outstandingCentavos = valueDes;
          break;
        case r'overdue_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.overdueCentavos = valueDes;
          break;
        case r'collected_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.collectedCentavos = valueDes;
          break;
        case r'refunded_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.refundedCentavos = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminCommissionBillingMonth deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminCommissionBillingMonthBuilder();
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


