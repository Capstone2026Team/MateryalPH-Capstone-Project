//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/commission_statement_tax_breakdown.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_admin_commission_statement200_response_all_of_data.g.dart';

/// GetAdminCommissionStatement200ResponseAllOfData
///
/// Properties:
/// * [taxBreakdown]
@BuiltValue()
abstract class GetAdminCommissionStatement200ResponseAllOfData implements Built<GetAdminCommissionStatement200ResponseAllOfData, GetAdminCommissionStatement200ResponseAllOfDataBuilder> {
  @BuiltValueField(wireName: r'tax_breakdown')
  CommissionStatementTaxBreakdown? get taxBreakdown;

  GetAdminCommissionStatement200ResponseAllOfData._();

  factory GetAdminCommissionStatement200ResponseAllOfData([void updates(GetAdminCommissionStatement200ResponseAllOfDataBuilder b)]) = _$GetAdminCommissionStatement200ResponseAllOfData;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetAdminCommissionStatement200ResponseAllOfDataBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetAdminCommissionStatement200ResponseAllOfData> get serializer => _$GetAdminCommissionStatement200ResponseAllOfDataSerializer();
}

class _$GetAdminCommissionStatement200ResponseAllOfDataSerializer implements PrimitiveSerializer<GetAdminCommissionStatement200ResponseAllOfData> {
  @override
  final Iterable<Type> types = const [GetAdminCommissionStatement200ResponseAllOfData, _$GetAdminCommissionStatement200ResponseAllOfData];

  @override
  final String wireName = r'GetAdminCommissionStatement200ResponseAllOfData';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetAdminCommissionStatement200ResponseAllOfData object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'tax_breakdown';
    yield object.taxBreakdown == null ? null : serializers.serialize(
      object.taxBreakdown,
      specifiedType: const FullType.nullable(CommissionStatementTaxBreakdown),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    GetAdminCommissionStatement200ResponseAllOfData object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetAdminCommissionStatement200ResponseAllOfDataBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'tax_breakdown':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(CommissionStatementTaxBreakdown),
          ) as CommissionStatementTaxBreakdown?;
          if (valueDes == null) continue;
          result.taxBreakdown.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  GetAdminCommissionStatement200ResponseAllOfData deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetAdminCommissionStatement200ResponseAllOfDataBuilder();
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


