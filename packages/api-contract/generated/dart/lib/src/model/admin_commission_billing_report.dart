//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/admin_commission_billing_month.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_commission_billing_report.g.dart';

/// AdminCommissionBillingReport
///
/// Properties:
/// * [year]
/// * [months]
/// * [refundsOwedCentavos]
/// * [pendingCreditCount]
@BuiltValue()
abstract class AdminCommissionBillingReport implements Built<AdminCommissionBillingReport, AdminCommissionBillingReportBuilder> {
  @BuiltValueField(wireName: r'year')
  int get year;

  @BuiltValueField(wireName: r'months')
  BuiltList<AdminCommissionBillingMonth> get months;

  @BuiltValueField(wireName: r'refunds_owed_centavos')
  int get refundsOwedCentavos;

  @BuiltValueField(wireName: r'pending_credit_count')
  int get pendingCreditCount;

  AdminCommissionBillingReport._();

  factory AdminCommissionBillingReport([void updates(AdminCommissionBillingReportBuilder b)]) = _$AdminCommissionBillingReport;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminCommissionBillingReportBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminCommissionBillingReport> get serializer => _$AdminCommissionBillingReportSerializer();
}

class _$AdminCommissionBillingReportSerializer implements PrimitiveSerializer<AdminCommissionBillingReport> {
  @override
  final Iterable<Type> types = const [AdminCommissionBillingReport, _$AdminCommissionBillingReport];

  @override
  final String wireName = r'AdminCommissionBillingReport';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminCommissionBillingReport object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(int),
    );
    yield r'months';
    yield serializers.serialize(
      object.months,
      specifiedType: const FullType(BuiltList, [FullType(AdminCommissionBillingMonth)]),
    );
    yield r'refunds_owed_centavos';
    yield serializers.serialize(
      object.refundsOwedCentavos,
      specifiedType: const FullType(int),
    );
    yield r'pending_credit_count';
    yield serializers.serialize(
      object.pendingCreditCount,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminCommissionBillingReport object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminCommissionBillingReportBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.year = valueDes;
          break;
        case r'months':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(AdminCommissionBillingMonth)]),
          ) as BuiltList<AdminCommissionBillingMonth>;
          result.months.replace(valueDes);
          break;
        case r'refunds_owed_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.refundsOwedCentavos = valueDes;
          break;
        case r'pending_credit_count':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.pendingCreditCount = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminCommissionBillingReport deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminCommissionBillingReportBuilder();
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


