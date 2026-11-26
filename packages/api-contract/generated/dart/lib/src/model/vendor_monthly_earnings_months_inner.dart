//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_monthly_earnings_months_inner.g.dart';

/// VendorMonthlyEarningsMonthsInner
///
/// Properties:
/// * [month]
/// * [earningsCentavos] - Online collections plus physical collections for this month.
/// * [onlineCollectionsCentavos] - Verified online principal less completed principal refunds by original paid date in Asia/Manila.
/// * [physicalCollectionsCentavos] - Recorded COD and In-Store COLLECTION receipts by recorded_at in Asia/Manila using the Finance overview scope.
/// * [paymentCount] - Verified online payments plus recorded physical collection receipts.
@BuiltValue()
abstract class VendorMonthlyEarningsMonthsInner implements Built<VendorMonthlyEarningsMonthsInner, VendorMonthlyEarningsMonthsInnerBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  /// Online collections plus physical collections for this month.
  @BuiltValueField(wireName: r'earnings_centavos')
  int get earningsCentavos;

  /// Verified online principal less completed principal refunds by original paid date in Asia/Manila.
  @BuiltValueField(wireName: r'online_collections_centavos')
  int get onlineCollectionsCentavos;

  /// Recorded COD and In-Store COLLECTION receipts by recorded_at in Asia/Manila using the Finance overview scope.
  @BuiltValueField(wireName: r'physical_collections_centavos')
  int get physicalCollectionsCentavos;

  /// Verified online payments plus recorded physical collection receipts.
  @BuiltValueField(wireName: r'payment_count')
  int get paymentCount;

  VendorMonthlyEarningsMonthsInner._();

  factory VendorMonthlyEarningsMonthsInner([void updates(VendorMonthlyEarningsMonthsInnerBuilder b)]) = _$VendorMonthlyEarningsMonthsInner;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorMonthlyEarningsMonthsInnerBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorMonthlyEarningsMonthsInner> get serializer => _$VendorMonthlyEarningsMonthsInnerSerializer();
}

class _$VendorMonthlyEarningsMonthsInnerSerializer implements PrimitiveSerializer<VendorMonthlyEarningsMonthsInner> {
  @override
  final Iterable<Type> types = const [VendorMonthlyEarningsMonthsInner, _$VendorMonthlyEarningsMonthsInner];

  @override
  final String wireName = r'VendorMonthlyEarningsMonthsInner';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorMonthlyEarningsMonthsInner object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'earnings_centavos';
    yield serializers.serialize(
      object.earningsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'online_collections_centavos';
    yield serializers.serialize(
      object.onlineCollectionsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'physical_collections_centavos';
    yield serializers.serialize(
      object.physicalCollectionsCentavos,
      specifiedType: const FullType(int),
    );
    yield r'payment_count';
    yield serializers.serialize(
      object.paymentCount,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorMonthlyEarningsMonthsInner object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorMonthlyEarningsMonthsInnerBuilder result,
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
        case r'earnings_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.earningsCentavos = valueDes;
          break;
        case r'online_collections_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.onlineCollectionsCentavos = valueDes;
          break;
        case r'physical_collections_centavos':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.physicalCollectionsCentavos = valueDes;
          break;
        case r'payment_count':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(int),
          ) as int;
          result.paymentCount = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorMonthlyEarningsMonthsInner deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorMonthlyEarningsMonthsInnerBuilder();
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


