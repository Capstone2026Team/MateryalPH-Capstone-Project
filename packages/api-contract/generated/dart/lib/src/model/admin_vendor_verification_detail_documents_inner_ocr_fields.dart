//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/date.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_vendor_verification_detail_documents_inner_ocr_fields.g.dart';

/// AdminVendorVerificationDetailDocumentsInnerOcrFields
///
/// Properties:
/// * [surname]
/// * [firstName]
/// * [middleName]
/// * [suffix]
/// * [idNumberLast4]
/// * [tinLast4]
/// * [vatCategory]
/// * [registeredName]
/// * [birCorReference]
/// * [issueDate]
/// * [expirationDate]
@BuiltValue()
abstract class AdminVendorVerificationDetailDocumentsInnerOcrFields implements Built<AdminVendorVerificationDetailDocumentsInnerOcrFields, AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder> {
  @BuiltValueField(wireName: r'surname')
  String? get surname;

  @BuiltValueField(wireName: r'first_name')
  String? get firstName;

  @BuiltValueField(wireName: r'middle_name')
  String? get middleName;

  @BuiltValueField(wireName: r'suffix')
  String? get suffix;

  @BuiltValueField(wireName: r'id_number_last4')
  String? get idNumberLast4;

  @BuiltValueField(wireName: r'tin_last4')
  String? get tinLast4;

  @BuiltValueField(wireName: r'vat_category')
  AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum? get vatCategory;
  // enum vatCategoryEnum {  VAT,  NON_VAT,  };

  @BuiltValueField(wireName: r'registered_name')
  String? get registeredName;

  @BuiltValueField(wireName: r'bir_cor_reference')
  String? get birCorReference;

  @BuiltValueField(wireName: r'issue_date')
  Date? get issueDate;

  @BuiltValueField(wireName: r'expiration_date')
  Date? get expirationDate;

  AdminVendorVerificationDetailDocumentsInnerOcrFields._();

  factory AdminVendorVerificationDetailDocumentsInnerOcrFields([void updates(AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder b)]) = _$AdminVendorVerificationDetailDocumentsInnerOcrFields;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminVendorVerificationDetailDocumentsInnerOcrFields> get serializer => _$AdminVendorVerificationDetailDocumentsInnerOcrFieldsSerializer();
}

class _$AdminVendorVerificationDetailDocumentsInnerOcrFieldsSerializer implements PrimitiveSerializer<AdminVendorVerificationDetailDocumentsInnerOcrFields> {
  @override
  final Iterable<Type> types = const [AdminVendorVerificationDetailDocumentsInnerOcrFields, _$AdminVendorVerificationDetailDocumentsInnerOcrFields];

  @override
  final String wireName = r'AdminVendorVerificationDetailDocumentsInnerOcrFields';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminVendorVerificationDetailDocumentsInnerOcrFields object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.surname != null) {
      yield r'surname';
      yield serializers.serialize(
        object.surname,
        specifiedType: const FullType(String),
      );
    }
    if (object.firstName != null) {
      yield r'first_name';
      yield serializers.serialize(
        object.firstName,
        specifiedType: const FullType(String),
      );
    }
    if (object.middleName != null) {
      yield r'middle_name';
      yield serializers.serialize(
        object.middleName,
        specifiedType: const FullType(String),
      );
    }
    if (object.suffix != null) {
      yield r'suffix';
      yield serializers.serialize(
        object.suffix,
        specifiedType: const FullType(String),
      );
    }
    if (object.idNumberLast4 != null) {
      yield r'id_number_last4';
      yield serializers.serialize(
        object.idNumberLast4,
        specifiedType: const FullType(String),
      );
    }
    if (object.tinLast4 != null) {
      yield r'tin_last4';
      yield serializers.serialize(
        object.tinLast4,
        specifiedType: const FullType(String),
      );
    }
    if (object.vatCategory != null) {
      yield r'vat_category';
      yield serializers.serialize(
        object.vatCategory,
        specifiedType: const FullType(AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum),
      );
    }
    if (object.registeredName != null) {
      yield r'registered_name';
      yield serializers.serialize(
        object.registeredName,
        specifiedType: const FullType(String),
      );
    }
    if (object.birCorReference != null) {
      yield r'bir_cor_reference';
      yield serializers.serialize(
        object.birCorReference,
        specifiedType: const FullType(String),
      );
    }
    if (object.issueDate != null) {
      yield r'issue_date';
      yield serializers.serialize(
        object.issueDate,
        specifiedType: const FullType(Date),
      );
    }
    if (object.expirationDate != null) {
      yield r'expiration_date';
      yield serializers.serialize(
        object.expirationDate,
        specifiedType: const FullType(Date),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminVendorVerificationDetailDocumentsInnerOcrFields object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'surname':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.surname = valueDes;
          break;
        case r'first_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.firstName = valueDes;
          break;
        case r'middle_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.middleName = valueDes;
          break;
        case r'suffix':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.suffix = valueDes;
          break;
        case r'id_number_last4':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.idNumberLast4 = valueDes;
          break;
        case r'tin_last4':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.tinLast4 = valueDes;
          break;
        case r'vat_category':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum),
          ) as AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum?;
          if (valueDes == null) continue;
          result.vatCategory = valueDes;
          break;
        case r'registered_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.registeredName = valueDes;
          break;
        case r'bir_cor_reference':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.birCorReference = valueDes;
          break;
        case r'issue_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(Date),
          ) as Date?;
          if (valueDes == null) continue;
          result.issueDate = valueDes;
          break;
        case r'expiration_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(Date),
          ) as Date?;
          if (valueDes == null) continue;
          result.expirationDate = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminVendorVerificationDetailDocumentsInnerOcrFields deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminVendorVerificationDetailDocumentsInnerOcrFieldsBuilder();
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


class AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'VAT')
  static const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum VAT = _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_VAT;
  @BuiltValueEnumConst(wireName: r'NON_VAT')
  static const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum NON_VAT = _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum_NON_VAT;

  static Serializer<AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum> get serializer => _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumSerializer;

  const AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum._(String name): super(name);

  static BuiltSet<AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum> get values => _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumValues;
  static AdminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnum valueOf(String name) => _$adminVendorVerificationDetailDocumentsInnerOcrFieldsVatCategoryEnumValueOf(name);
}

