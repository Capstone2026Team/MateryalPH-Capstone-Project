//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:materyalph_api_client/src/model/listing_image.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'vendor_order_item_preview.g.dart';

/// VendorOrderItemPreview
///
/// Properties:
/// * [id] - Ordered line identifier.
/// * [displayName] - Item name saved on the ordered line.
/// * [image]
@BuiltValue()
abstract class VendorOrderItemPreview implements Built<VendorOrderItemPreview, VendorOrderItemPreviewBuilder> {
  /// Ordered line identifier.
  @BuiltValueField(wireName: r'id')
  String get id;

  /// Item name saved on the ordered line.
  @BuiltValueField(wireName: r'display_name')
  String get displayName;

  @BuiltValueField(wireName: r'image')
  ListingImage? get image;

  VendorOrderItemPreview._();

  factory VendorOrderItemPreview([void updates(VendorOrderItemPreviewBuilder b)]) = _$VendorOrderItemPreview;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VendorOrderItemPreviewBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VendorOrderItemPreview> get serializer => _$VendorOrderItemPreviewSerializer();
}

class _$VendorOrderItemPreviewSerializer implements PrimitiveSerializer<VendorOrderItemPreview> {
  @override
  final Iterable<Type> types = const [VendorOrderItemPreview, _$VendorOrderItemPreview];

  @override
  final String wireName = r'VendorOrderItemPreview';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VendorOrderItemPreview object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
      specifiedType: const FullType(String),
    );
    yield r'display_name';
    yield serializers.serialize(
      object.displayName,
      specifiedType: const FullType(String),
    );
    yield r'image';
    yield object.image == null ? null : serializers.serialize(
      object.image,
      specifiedType: const FullType.nullable(ListingImage),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VendorOrderItemPreview object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VendorOrderItemPreviewBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.id = valueDes;
          break;
        case r'display_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.displayName = valueDes;
          break;
        case r'image':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(ListingImage),
          ) as ListingImage?;
          if (valueDes == null) continue;
          result.image.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VendorOrderItemPreview deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VendorOrderItemPreviewBuilder();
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


