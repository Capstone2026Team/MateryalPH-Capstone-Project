//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_business_evidence_suggestions.g.dart';

/// VendorBusinessEvidenceSuggestions
///
/// Properties:
/// * [registeredName]
/// * [tradeName]
/// * [tin]
/// * [vatCategory]
/// * [birCorReference]
/// * [registrationDate] - Legacy suggestion. Current scans do not return an establishment or registration date.
@BuiltValue()
abstract class VendorBusinessEvidenceSuggestions implements Built<VendorBusinessEvidenceSuggestions, VendorBusinessEvidenceSuggestionsBuilder> {
  @BuiltValueField(wireName: r'registered_name')
  String? get registeredName;

  @BuiltValueField(wireName: r'trade_name')
  String? get tradeName;

  @BuiltValueField(wireName: r'tin')
  String? get tin;

  @BuiltValueField(wireName: r'vat_category')
  VendorBusinessEvidenceSuggestionsVatCategoryEnum? get vatCategory;
  // enum vatCategoryEnum {  VAT,  NON_VAT,  };

  @BuiltValueField(wireName: r'bir_cor_reference')
  String? get birCorReference;

  /// Legacy suggestion. Current scans do not return an establishment or registration date.
  @Deprecated('registrationDate has been deprecated')
  @BuiltValueField(wireName: r'registration_date')
  String? get registrationDate;

  VendorBusinessEvidenceSuggestions._();

  factory VendorBusinessEvidenceSuggestions([void updates(VendorBusinessEvidenceSuggestionsBuilder b)]) = _$VendorBusinessEvidenceSuggestions;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorBusinessEvidenceSuggestionsBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorBusinessEvidenceSuggestions> get serializer => _$VendorBusinessEvidenceSuggestionsSerializer();
}

class _$VendorBusinessEvidenceSuggestionsSerializer implements PrimitiveSerializer<VendorBusinessEvidenceSuggestions> {
  @override
  final Iterable<Type> types = const [VendorBusinessEvidenceSuggestions, _$VendorBusinessEvidenceSuggestions];

  @override
  final String wireName = r'VendorBusinessEvidenceSuggestions';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorBusinessEvidenceSuggestions object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.registeredName != null) {
      yield r'registered_name';
      yield serializers.serialize(
        object.registeredName,
        specifiedType: const FullType(String),
      );
    }
    if (object.tradeName != null) {
      yield r'trade_name';
      yield serializers.serialize(
        object.tradeName,
        specifiedType: const FullType(String),
      );
    }
    if (object.tin != null) {
      yield r'tin';
      yield serializers.serialize(
        object.tin,
        specifiedType: const FullType(String),
      );
    }
    if (object.vatCategory != null) {
      yield r'vat_category';
      yield serializers.serialize(
        object.vatCategory,
        specifiedType: const FullType(VendorBusinessEvidenceSuggestionsVatCategoryEnum),
      );
    }
    if (object.birCorReference != null) {
      yield r'bir_cor_reference';
      yield serializers.serialize(
        object.birCorReference,
        specifiedType: const FullType(String),
      );
    }
    if (object.registrationDate != null) {
      yield r'registration_date';
      yield serializers.serialize(
        object.registrationDate,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorBusinessEvidenceSuggestions object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorBusinessEvidenceSuggestionsBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'registered_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.registeredName = valueDes;
          break;
        case r'trade_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.tradeName = valueDes;
          break;
        case r'tin':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.tin = valueDes;
          break;
        case r'vat_category':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(VendorBusinessEvidenceSuggestionsVatCategoryEnum),
          ) as VendorBusinessEvidenceSuggestionsVatCategoryEnum?;
          if (valueDes == null) continue;
          result.vatCategory = valueDes;
          break;
        case r'bir_cor_reference':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.birCorReference = valueDes;
          break;
        case r'registration_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.registrationDate = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorBusinessEvidenceSuggestions deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorBusinessEvidenceSuggestionsBuilder();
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


class VendorBusinessEvidenceSuggestionsVatCategoryEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'VAT')
  static const VendorBusinessEvidenceSuggestionsVatCategoryEnum VAT = _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_VAT;
  @BuiltValueEnumConst(wireName: r'NON_VAT')
  static const VendorBusinessEvidenceSuggestionsVatCategoryEnum NON_VAT = _$vendorBusinessEvidenceSuggestionsVatCategoryEnum_NON_VAT;

  static Serializer<VendorBusinessEvidenceSuggestionsVatCategoryEnum> get serializer => _$vendorBusinessEvidenceSuggestionsVatCategoryEnumSerializer;

  const VendorBusinessEvidenceSuggestionsVatCategoryEnum._(String name): super(name);

  static BuiltSet<VendorBusinessEvidenceSuggestionsVatCategoryEnum> get values => _$vendorBusinessEvidenceSuggestionsVatCategoryEnumValues;
  static VendorBusinessEvidenceSuggestionsVatCategoryEnum valueOf(String name) => _$vendorBusinessEvidenceSuggestionsVatCategoryEnumValueOf(name);
}

