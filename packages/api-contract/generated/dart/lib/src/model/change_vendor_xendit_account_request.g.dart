// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'change_vendor_xendit_account_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const ChangeVendorXenditAccountRequestConfirmedEnum
    _$changeVendorXenditAccountRequestConfirmedEnum_true_ =
    const ChangeVendorXenditAccountRequestConfirmedEnum._('true_');

ChangeVendorXenditAccountRequestConfirmedEnum
    _$changeVendorXenditAccountRequestConfirmedEnumValueOf(String name) {
  switch (name) {
    case 'true_':
      return _$changeVendorXenditAccountRequestConfirmedEnum_true_;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<ChangeVendorXenditAccountRequestConfirmedEnum>
    _$changeVendorXenditAccountRequestConfirmedEnumValues = BuiltSet<
        ChangeVendorXenditAccountRequestConfirmedEnum>(const <ChangeVendorXenditAccountRequestConfirmedEnum>[
  _$changeVendorXenditAccountRequestConfirmedEnum_true_,
]);

Serializer<ChangeVendorXenditAccountRequestConfirmedEnum>
    _$changeVendorXenditAccountRequestConfirmedEnumSerializer =
    _$ChangeVendorXenditAccountRequestConfirmedEnumSerializer();

class _$ChangeVendorXenditAccountRequestConfirmedEnumSerializer
    implements
        PrimitiveSerializer<ChangeVendorXenditAccountRequestConfirmedEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'true_': 'true',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'true': 'true_',
  };

  @override
  final Iterable<Type> types = const <Type>[
    ChangeVendorXenditAccountRequestConfirmedEnum
  ];
  @override
  final String wireName = 'ChangeVendorXenditAccountRequestConfirmedEnum';

  @override
  Object serialize(Serializers serializers,
          ChangeVendorXenditAccountRequestConfirmedEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  ChangeVendorXenditAccountRequestConfirmedEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      ChangeVendorXenditAccountRequestConfirmedEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$ChangeVendorXenditAccountRequest
    extends ChangeVendorXenditAccountRequest {
  @override
  final String providerAccountId;
  @override
  final int lockVersion;
  @override
  final ChangeVendorXenditAccountRequestConfirmedEnum confirmed;

  factory _$ChangeVendorXenditAccountRequest(
          [void Function(ChangeVendorXenditAccountRequestBuilder)? updates]) =>
      (ChangeVendorXenditAccountRequestBuilder()..update(updates))._build();

  _$ChangeVendorXenditAccountRequest._(
      {required this.providerAccountId,
      required this.lockVersion,
      required this.confirmed})
      : super._();
  @override
  ChangeVendorXenditAccountRequest rebuild(
          void Function(ChangeVendorXenditAccountRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ChangeVendorXenditAccountRequestBuilder toBuilder() =>
      ChangeVendorXenditAccountRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ChangeVendorXenditAccountRequest &&
        providerAccountId == other.providerAccountId &&
        lockVersion == other.lockVersion &&
        confirmed == other.confirmed;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, providerAccountId.hashCode);
    _$hash = $jc(_$hash, lockVersion.hashCode);
    _$hash = $jc(_$hash, confirmed.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ChangeVendorXenditAccountRequest')
          ..add('providerAccountId', providerAccountId)
          ..add('lockVersion', lockVersion)
          ..add('confirmed', confirmed))
        .toString();
  }
}

class ChangeVendorXenditAccountRequestBuilder
    implements
        Builder<ChangeVendorXenditAccountRequest,
            ChangeVendorXenditAccountRequestBuilder> {
  _$ChangeVendorXenditAccountRequest? _$v;

  String? _providerAccountId;
  String? get providerAccountId => _$this._providerAccountId;
  set providerAccountId(String? providerAccountId) =>
      _$this._providerAccountId = providerAccountId;

  int? _lockVersion;
  int? get lockVersion => _$this._lockVersion;
  set lockVersion(int? lockVersion) => _$this._lockVersion = lockVersion;

  ChangeVendorXenditAccountRequestConfirmedEnum? _confirmed;
  ChangeVendorXenditAccountRequestConfirmedEnum? get confirmed =>
      _$this._confirmed;
  set confirmed(ChangeVendorXenditAccountRequestConfirmedEnum? confirmed) =>
      _$this._confirmed = confirmed;

  ChangeVendorXenditAccountRequestBuilder() {
    ChangeVendorXenditAccountRequest._defaults(this);
  }

  ChangeVendorXenditAccountRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _providerAccountId = $v.providerAccountId;
      _lockVersion = $v.lockVersion;
      _confirmed = $v.confirmed;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ChangeVendorXenditAccountRequest other) {
    _$v = other as _$ChangeVendorXenditAccountRequest;
  }

  @override
  void update(void Function(ChangeVendorXenditAccountRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ChangeVendorXenditAccountRequest build() => _build();

  _$ChangeVendorXenditAccountRequest _build() {
    final _$result = _$v ??
        _$ChangeVendorXenditAccountRequest._(
          providerAccountId: BuiltValueNullFieldError.checkNotNull(
              providerAccountId,
              r'ChangeVendorXenditAccountRequest',
              'providerAccountId'),
          lockVersion: BuiltValueNullFieldError.checkNotNull(
              lockVersion, r'ChangeVendorXenditAccountRequest', 'lockVersion'),
          confirmed: BuiltValueNullFieldError.checkNotNull(
              confirmed, r'ChangeVendorXenditAccountRequest', 'confirmed'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
