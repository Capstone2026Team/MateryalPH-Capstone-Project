// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_business_evidence_extraction.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorBusinessEvidenceExtractionRequirementKeyEnum
    _$vendorBusinessEvidenceExtractionRequirementKeyEnum_birCor =
    const VendorBusinessEvidenceExtractionRequirementKeyEnum._('birCor');
const VendorBusinessEvidenceExtractionRequirementKeyEnum
    _$vendorBusinessEvidenceExtractionRequirementKeyEnum_businessRegistration =
    const VendorBusinessEvidenceExtractionRequirementKeyEnum._(
        'businessRegistration');
const VendorBusinessEvidenceExtractionRequirementKeyEnum
    _$vendorBusinessEvidenceExtractionRequirementKeyEnum_lguPermit =
    const VendorBusinessEvidenceExtractionRequirementKeyEnum._('lguPermit');

VendorBusinessEvidenceExtractionRequirementKeyEnum
    _$vendorBusinessEvidenceExtractionRequirementKeyEnumValueOf(String name) {
  switch (name) {
    case 'birCor':
      return _$vendorBusinessEvidenceExtractionRequirementKeyEnum_birCor;
    case 'businessRegistration':
      return _$vendorBusinessEvidenceExtractionRequirementKeyEnum_businessRegistration;
    case 'lguPermit':
      return _$vendorBusinessEvidenceExtractionRequirementKeyEnum_lguPermit;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorBusinessEvidenceExtractionRequirementKeyEnum>
    _$vendorBusinessEvidenceExtractionRequirementKeyEnumValues = BuiltSet<
        VendorBusinessEvidenceExtractionRequirementKeyEnum>(const <VendorBusinessEvidenceExtractionRequirementKeyEnum>[
  _$vendorBusinessEvidenceExtractionRequirementKeyEnum_birCor,
  _$vendorBusinessEvidenceExtractionRequirementKeyEnum_businessRegistration,
  _$vendorBusinessEvidenceExtractionRequirementKeyEnum_lguPermit,
]);

const VendorBusinessEvidenceExtractionStatusEnum
    _$vendorBusinessEvidenceExtractionStatusEnum_EXTRACTED =
    const VendorBusinessEvidenceExtractionStatusEnum._('EXTRACTED');
const VendorBusinessEvidenceExtractionStatusEnum
    _$vendorBusinessEvidenceExtractionStatusEnum_FAILED =
    const VendorBusinessEvidenceExtractionStatusEnum._('FAILED');
const VendorBusinessEvidenceExtractionStatusEnum
    _$vendorBusinessEvidenceExtractionStatusEnum_UNAVAILABLE =
    const VendorBusinessEvidenceExtractionStatusEnum._('UNAVAILABLE');

VendorBusinessEvidenceExtractionStatusEnum
    _$vendorBusinessEvidenceExtractionStatusEnumValueOf(String name) {
  switch (name) {
    case 'EXTRACTED':
      return _$vendorBusinessEvidenceExtractionStatusEnum_EXTRACTED;
    case 'FAILED':
      return _$vendorBusinessEvidenceExtractionStatusEnum_FAILED;
    case 'UNAVAILABLE':
      return _$vendorBusinessEvidenceExtractionStatusEnum_UNAVAILABLE;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorBusinessEvidenceExtractionStatusEnum>
    _$vendorBusinessEvidenceExtractionStatusEnumValues = BuiltSet<
        VendorBusinessEvidenceExtractionStatusEnum>(const <VendorBusinessEvidenceExtractionStatusEnum>[
  _$vendorBusinessEvidenceExtractionStatusEnum_EXTRACTED,
  _$vendorBusinessEvidenceExtractionStatusEnum_FAILED,
  _$vendorBusinessEvidenceExtractionStatusEnum_UNAVAILABLE,
]);

Serializer<VendorBusinessEvidenceExtractionRequirementKeyEnum>
    _$vendorBusinessEvidenceExtractionRequirementKeyEnumSerializer =
    _$VendorBusinessEvidenceExtractionRequirementKeyEnumSerializer();
Serializer<VendorBusinessEvidenceExtractionStatusEnum>
    _$vendorBusinessEvidenceExtractionStatusEnumSerializer =
    _$VendorBusinessEvidenceExtractionStatusEnumSerializer();

class _$VendorBusinessEvidenceExtractionRequirementKeyEnumSerializer
    implements
        PrimitiveSerializer<
            VendorBusinessEvidenceExtractionRequirementKeyEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'birCor': 'bir_cor',
    'businessRegistration': 'business_registration',
    'lguPermit': 'lgu_permit',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'bir_cor': 'birCor',
    'business_registration': 'businessRegistration',
    'lgu_permit': 'lguPermit',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorBusinessEvidenceExtractionRequirementKeyEnum
  ];
  @override
  final String wireName = 'VendorBusinessEvidenceExtractionRequirementKeyEnum';

  @override
  Object serialize(Serializers serializers,
          VendorBusinessEvidenceExtractionRequirementKeyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorBusinessEvidenceExtractionRequirementKeyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorBusinessEvidenceExtractionRequirementKeyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorBusinessEvidenceExtractionStatusEnumSerializer
    implements PrimitiveSerializer<VendorBusinessEvidenceExtractionStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'EXTRACTED': 'EXTRACTED',
    'FAILED': 'FAILED',
    'UNAVAILABLE': 'UNAVAILABLE',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'EXTRACTED': 'EXTRACTED',
    'FAILED': 'FAILED',
    'UNAVAILABLE': 'UNAVAILABLE',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorBusinessEvidenceExtractionStatusEnum
  ];
  @override
  final String wireName = 'VendorBusinessEvidenceExtractionStatusEnum';

  @override
  Object serialize(Serializers serializers,
          VendorBusinessEvidenceExtractionStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorBusinessEvidenceExtractionStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorBusinessEvidenceExtractionStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorBusinessEvidenceExtraction
    extends VendorBusinessEvidenceExtraction {
  @override
  final String fileId;
  @override
  final VendorBusinessEvidenceExtractionRequirementKeyEnum requirementKey;
  @override
  final VendorBusinessEvidenceExtractionStatusEnum status;
  @override
  final num? confidence;
  @override
  final VendorBusinessEvidenceSuggestions suggestions;

  factory _$VendorBusinessEvidenceExtraction(
          [void Function(VendorBusinessEvidenceExtractionBuilder)? updates]) =>
      (VendorBusinessEvidenceExtractionBuilder()..update(updates))._build();

  _$VendorBusinessEvidenceExtraction._(
      {required this.fileId,
      required this.requirementKey,
      required this.status,
      this.confidence,
      required this.suggestions})
      : super._();
  @override
  VendorBusinessEvidenceExtraction rebuild(
          void Function(VendorBusinessEvidenceExtractionBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorBusinessEvidenceExtractionBuilder toBuilder() =>
      VendorBusinessEvidenceExtractionBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorBusinessEvidenceExtraction &&
        fileId == other.fileId &&
        requirementKey == other.requirementKey &&
        status == other.status &&
        confidence == other.confidence &&
        suggestions == other.suggestions;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, fileId.hashCode);
    _$hash = $jc(_$hash, requirementKey.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, confidence.hashCode);
    _$hash = $jc(_$hash, suggestions.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorBusinessEvidenceExtraction')
          ..add('fileId', fileId)
          ..add('requirementKey', requirementKey)
          ..add('status', status)
          ..add('confidence', confidence)
          ..add('suggestions', suggestions))
        .toString();
  }
}

class VendorBusinessEvidenceExtractionBuilder
    implements
        Builder<VendorBusinessEvidenceExtraction,
            VendorBusinessEvidenceExtractionBuilder> {
  _$VendorBusinessEvidenceExtraction? _$v;

  String? _fileId;
  String? get fileId => _$this._fileId;
  set fileId(String? fileId) => _$this._fileId = fileId;

  VendorBusinessEvidenceExtractionRequirementKeyEnum? _requirementKey;
  VendorBusinessEvidenceExtractionRequirementKeyEnum? get requirementKey =>
      _$this._requirementKey;
  set requirementKey(
          VendorBusinessEvidenceExtractionRequirementKeyEnum? requirementKey) =>
      _$this._requirementKey = requirementKey;

  VendorBusinessEvidenceExtractionStatusEnum? _status;
  VendorBusinessEvidenceExtractionStatusEnum? get status => _$this._status;
  set status(VendorBusinessEvidenceExtractionStatusEnum? status) =>
      _$this._status = status;

  num? _confidence;
  num? get confidence => _$this._confidence;
  set confidence(num? confidence) => _$this._confidence = confidence;

  VendorBusinessEvidenceSuggestionsBuilder? _suggestions;
  VendorBusinessEvidenceSuggestionsBuilder get suggestions =>
      _$this._suggestions ??= VendorBusinessEvidenceSuggestionsBuilder();
  set suggestions(VendorBusinessEvidenceSuggestionsBuilder? suggestions) =>
      _$this._suggestions = suggestions;

  VendorBusinessEvidenceExtractionBuilder() {
    VendorBusinessEvidenceExtraction._defaults(this);
  }

  VendorBusinessEvidenceExtractionBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _fileId = $v.fileId;
      _requirementKey = $v.requirementKey;
      _status = $v.status;
      _confidence = $v.confidence;
      _suggestions = $v.suggestions.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorBusinessEvidenceExtraction other) {
    _$v = other as _$VendorBusinessEvidenceExtraction;
  }

  @override
  void update(void Function(VendorBusinessEvidenceExtractionBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorBusinessEvidenceExtraction build() => _build();

  _$VendorBusinessEvidenceExtraction _build() {
    _$VendorBusinessEvidenceExtraction _$result;
    try {
      _$result = _$v ??
          _$VendorBusinessEvidenceExtraction._(
            fileId: BuiltValueNullFieldError.checkNotNull(
                fileId, r'VendorBusinessEvidenceExtraction', 'fileId'),
            requirementKey: BuiltValueNullFieldError.checkNotNull(
                requirementKey,
                r'VendorBusinessEvidenceExtraction',
                'requirementKey'),
            status: BuiltValueNullFieldError.checkNotNull(
                status, r'VendorBusinessEvidenceExtraction', 'status'),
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
            r'VendorBusinessEvidenceExtraction', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
