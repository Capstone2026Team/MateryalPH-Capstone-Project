//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/json_object.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'generic_data_envelope.g.dart';

/// GenericDataEnvelope
///
/// Properties:
/// * [data]
/// * [meta]
/// * [errors]
@BuiltValue(instantiable: false)
abstract class GenericDataEnvelope  {
  @BuiltValueField(wireName: r'data')
  BuiltMap<String, JsonObject?> get data;

  @BuiltValueField(wireName: r'meta')
  BuiltMap<String, JsonObject?> get meta;

  @BuiltValueField(wireName: r'errors')
  BuiltList<BuiltMap<String, JsonObject?>> get errors;

  @BuiltValueSerializer(custom: true)
  static Serializer<GenericDataEnvelope> get serializer => _$GenericDataEnvelopeSerializer();
}

class _$GenericDataEnvelopeSerializer implements PrimitiveSerializer<GenericDataEnvelope> {
  @override
  final Iterable<Type> types = const [GenericDataEnvelope];

  @override
  final String wireName = r'GenericDataEnvelope';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GenericDataEnvelope object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'data';
    yield serializers.serialize(
      object.data,
      specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
    );
    yield r'meta';
    yield serializers.serialize(
      object.meta,
      specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
    );
    yield r'errors';
    yield serializers.serialize(
      object.errors,
      specifiedType: const FullType(BuiltList, [FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)])]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    GenericDataEnvelope object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  @override
  GenericDataEnvelope deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return serializers.deserialize(serialized, specifiedType: FullType($GenericDataEnvelope)) as $GenericDataEnvelope;
  }
}


/// a concrete implementation of [GenericDataEnvelope], since [GenericDataEnvelope] is not instantiable
@BuiltValue(instantiable: true)
abstract class $GenericDataEnvelope implements GenericDataEnvelope, Built<$GenericDataEnvelope, $GenericDataEnvelopeBuilder> {
  $GenericDataEnvelope._();

  factory $GenericDataEnvelope([void Function($GenericDataEnvelopeBuilder)? updates]) = _$$GenericDataEnvelope;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults($GenericDataEnvelopeBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<$GenericDataEnvelope> get serializer => _$$GenericDataEnvelopeSerializer();
}

class _$$GenericDataEnvelopeSerializer implements PrimitiveSerializer<$GenericDataEnvelope> {
  @override
  final Iterable<Type> types = const [$GenericDataEnvelope, _$$GenericDataEnvelope];

  @override
  final String wireName = r'$GenericDataEnvelope';

  @override
  Object serialize(
    Serializers serializers,
    $GenericDataEnvelope object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return serializers.serialize(object, specifiedType: FullType(GenericDataEnvelope))!;
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GenericDataEnvelopeBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'data':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
          ) as BuiltMap<String, JsonObject?>;
          result.data.replace(valueDes);
          break;
        case r'meta':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)]),
          ) as BuiltMap<String, JsonObject?>;
          result.meta.replace(valueDes);
          break;
        case r'errors':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(BuiltMap, [FullType(String), FullType.nullable(JsonObject)])]),
          ) as BuiltList<BuiltMap<String, JsonObject?>>;
          result.errors.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  $GenericDataEnvelope deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = $GenericDataEnvelopeBuilder();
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

