//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_xendit_wallet_months_inner.g.dart';

/// VendorXenditWalletMonthsInner
///
/// Properties:
/// * [month]
/// * [earningsCentavos] - Verified online order principal less completed principal refunds
/// * [paymentCount]
@BuiltValue()
abstract class VendorXenditWalletMonthsInner implements Built<VendorXenditWalletMonthsInner, VendorXenditWalletMonthsInnerBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  /// Verified online order principal less completed principal refunds
  @BuiltValueField(wireName: r'earnings_centavos')
  int get earningsCentavos;

  @BuiltValueField(wireName: r'payment_count')
  int get paymentCount;

  VendorXenditWalletMonthsInner._();

  factory VendorXenditWalletMonthsInner([void updates(VendorXenditWalletMonthsInnerBuilder b)]) = _$VendorXenditWalletMonthsInner;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorXenditWalletMonthsInnerBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorXenditWalletMonthsInner> get serializer => _$VendorXenditWalletMonthsInnerSerializer();
}

class _$VendorXenditWalletMonthsInnerSerializer implements PrimitiveSerializer<VendorXenditWalletMonthsInner> {
  @override
  final Iterable<Type> types = const [VendorXenditWalletMonthsInner, _$VendorXenditWalletMonthsInner];

  @override
  final String wireName = r'VendorXenditWalletMonthsInner';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorXenditWalletMonthsInner object, {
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
    yield r'payment_count';
    yield serializers.serialize(
      object.paymentCount,
      specifiedType: const FullType(int),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorXenditWalletMonthsInner object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorXenditWalletMonthsInnerBuilder result,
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
  VendorXenditWalletMonthsInner deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorXenditWalletMonthsInnerBuilder();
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


