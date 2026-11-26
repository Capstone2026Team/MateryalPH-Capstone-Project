//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:materyalph_api_client/src/model/vendor_monthly_earnings_months_inner.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_monthly_earnings.g.dart';

/// VendorMonthlyEarnings
///
/// Properties:
/// * [environment]
/// * [currency]
/// * [year]
/// * [currentYear]
/// * [earliestYear]
/// * [annualEarningsCentavos] - Sum of all twelve monthly online and physical collections totals.
/// * [months]
@BuiltValue()
abstract class VendorMonthlyEarnings implements Built<VendorMonthlyEarnings, VendorMonthlyEarningsBuilder> {
  @BuiltValueField(wireName: r'environment')
  VendorMonthlyEarningsEnvironmentEnum get environment;
  // enum environmentEnum {  TEST,  };

  @BuiltValueField(wireName: r'currency')
  VendorMonthlyEarningsCurrencyEnum get currency;
  // enum currencyEnum {  PHP,  };

  @BuiltValueField(wireName: r'year')
  int get year;

  @BuiltValueField(wireName: r'current_year')
  int get currentYear;

  @BuiltValueField(wireName: r'earliest_year')
  int get earliestYear;

  /// Sum of all twelve monthly online and physical collections totals.
  @BuiltValueField(wireName: r'annual_earnings_centavos')
  int get annualEarningsCentavos;

  @BuiltValueField(wireName: r'months')
  BuiltList<VendorMonthlyEarningsMonthsInner> get months;

  VendorMonthlyEarnings._();

  factory VendorMonthlyEarnings([void updates(VendorMonthlyEarningsBuilder b)]) = _$VendorMonthlyEarnings;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorMonthlyEarningsBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorMonthlyEarnings> get serializer => _$VendorMonthlyEarningsSerializer();
}

class _$VendorMonthlyEarningsSerializer implements PrimitiveSerializer<VendorMonthlyEarnings> {
  @override
  final Iterable<Type> types = const [VendorMonthlyEarnings, _$VendorMonthlyEarnings];

  @override
  final String wireName = r'VendorMonthlyEarnings';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorMonthlyEarnings object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'environment';
    yield serializers.serialize(
      object.environment,
      specifiedType: const FullType(VendorMonthlyEarningsEnvironmentEnum),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(VendorMonthlyEarningsCurrencyEnum),
    );
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(int),
    );
    yield r'current_year';
    yield serializers.serialize(
      object.currentYear,
      specifiedType: const FullType(int),
    );
    yield r'earliest_year';
    yield serializers.serialize(
      object.earliestYear,
      specifiedType: const FullType(int),
    );
    yield r'annual_earnings_centavos';
    yield serializers.serialize(
      object.annualEarningsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'months';
    yield serializers.serialize(
      object.months,
      specifiedType: const FullType(BuiltList, [FullType(VendorMonthlyEarningsMonthsInner)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorMonthlyEarnings object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorMonthlyEarningsBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'environment':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorMonthlyEarningsEnvironmentEnum),
          ) as VendorMonthlyEarningsEnvironmentEnum;
          result.environment = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(VendorMonthlyEarningsCurrencyEnum),
          ) as VendorMonthlyEarningsCurrencyEnum;
          result.currency = valueDes;
          break;
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.year = valueDes;
          break;
        case r'current_year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.currentYear = valueDes;
          break;
        case r'earliest_year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.earliestYear = valueDes;
          break;
        case r'annual_earnings_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.annualEarningsCentavos = valueDes;
          break;
        case r'months':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(VendorMonthlyEarningsMonthsInner)]),
          ) as BuiltList<VendorMonthlyEarningsMonthsInner>;
          result.months.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorMonthlyEarnings deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorMonthlyEarningsBuilder();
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


class VendorMonthlyEarningsEnvironmentEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'TEST')
  static const VendorMonthlyEarningsEnvironmentEnum TEST = _$vendorMonthlyEarningsEnvironmentEnum_TEST;

  static Serializer<VendorMonthlyEarningsEnvironmentEnum> get serializer => _$vendorMonthlyEarningsEnvironmentEnumSerializer;

  const VendorMonthlyEarningsEnvironmentEnum._(String name): super(name);

  static BuiltSet<VendorMonthlyEarningsEnvironmentEnum> get values => _$vendorMonthlyEarningsEnvironmentEnumValues;
  static VendorMonthlyEarningsEnvironmentEnum valueOf(String name) => _$vendorMonthlyEarningsEnvironmentEnumValueOf(name);
}

class VendorMonthlyEarningsCurrencyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PHP')
  static const VendorMonthlyEarningsCurrencyEnum PHP = _$vendorMonthlyEarningsCurrencyEnum_PHP;

  static Serializer<VendorMonthlyEarningsCurrencyEnum> get serializer => _$vendorMonthlyEarningsCurrencyEnumSerializer;

  const VendorMonthlyEarningsCurrencyEnum._(String name): super(name);

  static BuiltSet<VendorMonthlyEarningsCurrencyEnum> get values => _$vendorMonthlyEarningsCurrencyEnumValues;
  static VendorMonthlyEarningsCurrencyEnum valueOf(String name) => _$vendorMonthlyEarningsCurrencyEnumValueOf(name);
}

