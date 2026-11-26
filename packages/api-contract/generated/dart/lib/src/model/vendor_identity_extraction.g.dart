// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_identity_extraction.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorIdentityExtractionSource_Enum
    _$vendorIdentityExtractionSourceEnum_OCR =
    const VendorIdentityExtractionSource_Enum._('OCR');

VendorIdentityExtractionSource_Enum _$vendorIdentityExtractionSourceEnumValueOf(
    String name) {
  switch (name) {
    case 'OCR':
      return _$vendorIdentityExtractionSourceEnum_OCR;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorIdentityExtractionSource_Enum>
    _$vendorIdentityExtractionSourceEnumValues = BuiltSet<
        VendorIdentityExtractionSource_Enum>(const <VendorIdentityExtractionSource_Enum>[
  _$vendorIdentityExtractionSourceEnum_OCR,
]);

const VendorIdentityExtractionProviderEnum
    _$vendorIdentityExtractionProviderEnum_TESSERACT =
    const VendorIdentityExtractionProviderEnum._('TESSERACT');

VendorIdentityExtractionProviderEnum
    _$vendorIdentityExtractionProviderEnumValueOf(String name) {
  switch (name) {
    case 'TESSERACT':
      return _$vendorIdentityExtractionProviderEnum_TESSERACT;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorIdentityExtractionProviderEnum>
    _$vendorIdentityExtractionProviderEnumValues = BuiltSet<
        VendorIdentityExtractionProviderEnum>(const <VendorIdentityExtractionProviderEnum>[
  _$vendorIdentityExtractionProviderEnum_TESSERACT,
]);

const VendorIdentityExtractionStatusEnum
    _$vendorIdentityExtractionStatusEnum_EXTRACTED =
    const VendorIdentityExtractionStatusEnum._('EXTRACTED');
const VendorIdentityExtractionStatusEnum
    _$vendorIdentityExtractionStatusEnum_FAILED =
    const VendorIdentityExtractionStatusEnum._('FAILED');
const VendorIdentityExtractionStatusEnum
    _$vendorIdentityExtractionStatusEnum_UNAVAILABLE =
    const VendorIdentityExtractionStatusEnum._('UNAVAILABLE');
const VendorIdentityExtractionStatusEnum
    _$vendorIdentityExtractionStatusEnum_UNSUPPORTED =
    const VendorIdentityExtractionStatusEnum._('UNSUPPORTED');

VendorIdentityExtractionStatusEnum _$vendorIdentityExtractionStatusEnumValueOf(
    String name) {
  switch (name) {
    case 'EXTRACTED':
      return _$vendorIdentityExtractionStatusEnum_EXTRACTED;
    case 'FAILED':
      return _$vendorIdentityExtractionStatusEnum_FAILED;
    case 'UNAVAILABLE':
      return _$vendorIdentityExtractionStatusEnum_UNAVAILABLE;
    case 'UNSUPPORTED':
      return _$vendorIdentityExtractionStatusEnum_UNSUPPORTED;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorIdentityExtractionStatusEnum>
    _$vendorIdentityExtractionStatusEnumValues = BuiltSet<
        VendorIdentityExtractionStatusEnum>(const <VendorIdentityExtractionStatusEnum>[
  _$vendorIdentityExtractionStatusEnum_EXTRACTED,
  _$vendorIdentityExtractionStatusEnum_FAILED,
  _$vendorIdentityExtractionStatusEnum_UNAVAILABLE,
  _$vendorIdentityExtractionStatusEnum_UNSUPPORTED,
]);

Serializer<VendorIdentityExtractionSource_Enum>
    _$vendorIdentityExtractionSourceEnumSerializer =
    _$VendorIdentityExtractionSource_EnumSerializer();
Serializer<VendorIdentityExtractionProviderEnum>
    _$vendorIdentityExtractionProviderEnumSerializer =
    _$VendorIdentityExtractionProviderEnumSerializer();
Serializer<VendorIdentityExtractionStatusEnum>
    _$vendorIdentityExtractionStatusEnumSerializer =
    _$VendorIdentityExtractionStatusEnumSerializer();

class _$VendorIdentityExtractionSource_EnumSerializer
    implements PrimitiveSerializer<VendorIdentityExtractionSource_Enum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'OCR': 'OCR',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'OCR': 'OCR',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorIdentityExtractionSource_Enum
  ];
  @override
  final String wireName = 'VendorIdentityExtractionSource_Enum';

  @override
  Object serialize(
          Serializers serializers, VendorIdentityExtractionSource_Enum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorIdentityExtractionSource_Enum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorIdentityExtractionSource_Enum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorIdentityExtractionProviderEnumSerializer
    implements PrimitiveSerializer<VendorIdentityExtractionProviderEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'TESSERACT': 'TESSERACT',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'TESSERACT': 'TESSERACT',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorIdentityExtractionProviderEnum
  ];
  @override
  final String wireName = 'VendorIdentityExtractionProviderEnum';

  @override
  Object serialize(
          Serializers serializers, VendorIdentityExtractionProviderEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorIdentityExtractionProviderEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorIdentityExtractionProviderEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorIdentityExtractionStatusEnumSerializer
    implements PrimitiveSerializer<VendorIdentityExtractionStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'EXTRACTED': 'EXTRACTED',
    'FAILED': 'FAILED',
    'UNAVAILABLE': 'UNAVAILABLE',
    'UNSUPPORTED': 'UNSUPPORTED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'EXTRACTED': 'EXTRACTED',
    'FAILED': 'FAILED',
    'UNAVAILABLE': 'UNAVAILABLE',
    'UNSUPPORTED': 'UNSUPPORTED',
  };

  @override
  final Iterable<Type> types = const <Type>[VendorIdentityExtractionStatusEnum];
  @override
  final String wireName = 'VendorIdentityExtractionStatusEnum';

  @override
  Object serialize(
          Serializers serializers, VendorIdentityExtractionStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorIdentityExtractionStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorIdentityExtractionStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorIdentityExtraction extends VendorIdentityExtraction {
  @override
  final String id;
  @override
  final String fileId;
  @override
  final GovernmentIdType idType;
  @override
  final VendorIdentityExtractionSource_Enum source_;
  @override
  final VendorIdentityExtractionProviderEnum provider;
  @override
  final VendorIdentityExtractionStatusEnum status;
  @override
  final num? confidence;
  @override
  final VendorIdentitySuggestions suggestions;

  factory _$VendorIdentityExtraction(
          [void Function(VendorIdentityExtractionBuilder)? updates]) =>
      (VendorIdentityExtractionBuilder()..update(updates))._build();

  _$VendorIdentityExtraction._(
      {required this.id,
      required this.fileId,
      required this.idType,
      required this.source_,
      required this.provider,
      required this.status,
      this.confidence,
      required this.suggestions})
      : super._();
  @override
  VendorIdentityExtraction rebuild(
          void Function(VendorIdentityExtractionBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorIdentityExtractionBuilder toBuilder() =>
      VendorIdentityExtractionBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorIdentityExtraction &&
        id == other.id &&
        fileId == other.fileId &&
        idType == other.idType &&
        source_ == other.source_ &&
        provider == other.provider &&
        status == other.status &&
        confidence == other.confidence &&
        suggestions == other.suggestions;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, fileId.hashCode);
    _$hash = $jc(_$hash, idType.hashCode);
    _$hash = $jc(_$hash, source_.hashCode);
    _$hash = $jc(_$hash, provider.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, confidence.hashCode);
    _$hash = $jc(_$hash, suggestions.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorIdentityExtraction')
          ..add('id', id)
          ..add('fileId', fileId)
          ..add('idType', idType)
          ..add('source_', source_)
          ..add('provider', provider)
          ..add('status', status)
          ..add('confidence', confidence)
          ..add('suggestions', suggestions))
        .toString();
  }
}

class VendorIdentityExtractionBuilder
    implements
        Builder<VendorIdentityExtraction, VendorIdentityExtractionBuilder> {
  _$VendorIdentityExtraction? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _fileId;
  String? get fileId => _$this._fileId;
  set fileId(String? fileId) => _$this._fileId = fileId;

  GovernmentIdType? _idType;
  GovernmentIdType? get idType => _$this._idType;
  set idType(GovernmentIdType? idType) => _$this._idType = idType;

  VendorIdentityExtractionSource_Enum? _source_;
  VendorIdentityExtractionSource_Enum? get source_ => _$this._source_;
  set source_(VendorIdentityExtractionSource_Enum? source_) =>
      _$this._source_ = source_;

  VendorIdentityExtractionProviderEnum? _provider;
  VendorIdentityExtractionProviderEnum? get provider => _$this._provider;
  set provider(VendorIdentityExtractionProviderEnum? provider) =>
      _$this._provider = provider;

  VendorIdentityExtractionStatusEnum? _status;
  VendorIdentityExtractionStatusEnum? get status => _$this._status;
  set status(VendorIdentityExtractionStatusEnum? status) =>
      _$this._status = status;

  num? _confidence;
  num? get confidence => _$this._confidence;
  set confidence(num? confidence) => _$this._confidence = confidence;

  VendorIdentitySuggestionsBuilder? _suggestions;
  VendorIdentitySuggestionsBuilder get suggestions =>
      _$this._suggestions ??= VendorIdentitySuggestionsBuilder();
  set suggestions(VendorIdentitySuggestionsBuilder? suggestions) =>
      _$this._suggestions = suggestions;

  VendorIdentityExtractionBuilder() {
    VendorIdentityExtraction._defaults(this);
  }

  VendorIdentityExtractionBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _fileId = $v.fileId;
      _idType = $v.idType;
      _source_ = $v.source_;
      _provider = $v.provider;
      _status = $v.status;
      _confidence = $v.confidence;
      _suggestions = $v.suggestions.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorIdentityExtraction other) {
    _$v = other as _$VendorIdentityExtraction;
  }

  @override
  void update(void Function(VendorIdentityExtractionBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorIdentityExtraction build() => _build();

  _$VendorIdentityExtraction _build() {
    _$VendorIdentityExtraction _$result;
    try {
      _$result = _$v ??
          _$VendorIdentityExtraction._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'VendorIdentityExtraction', 'id'),
            fileId: BuiltValueNullFieldError.checkNotNull(
                fileId, r'VendorIdentityExtraction', 'fileId'),
            idType: BuiltValueNullFieldError.checkNotNull(
                idType, r'VendorIdentityExtraction', 'idType'),
            source_: BuiltValueNullFieldError.checkNotNull(
                source_, r'VendorIdentityExtraction', 'source_'),
            provider: BuiltValueNullFieldError.checkNotNull(
                provider, r'VendorIdentityExtraction', 'provider'),
            status: BuiltValueNullFieldError.checkNotNull(
                status, r'VendorIdentityExtraction', 'status'),
            confidence: confidence,
            suggestions: suggestions.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'suggestions';
        suggestions.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'VendorIdentityExtraction', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
