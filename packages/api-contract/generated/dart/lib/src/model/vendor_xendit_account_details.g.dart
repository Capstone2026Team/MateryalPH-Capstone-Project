// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_xendit_account_details.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const VendorXenditAccountDetailsStatusEnum
    _$vendorXenditAccountDetailsStatusEnum_AVAILABLE =
    const VendorXenditAccountDetailsStatusEnum._('AVAILABLE');
const VendorXenditAccountDetailsStatusEnum
    _$vendorXenditAccountDetailsStatusEnum_UNAVAILABLE =
    const VendorXenditAccountDetailsStatusEnum._('UNAVAILABLE');
const VendorXenditAccountDetailsStatusEnum
    _$vendorXenditAccountDetailsStatusEnum_NOT_CONNECTED =
    const VendorXenditAccountDetailsStatusEnum._('NOT_CONNECTED');

VendorXenditAccountDetailsStatusEnum
    _$vendorXenditAccountDetailsStatusEnumValueOf(String name) {
  switch (name) {
    case 'AVAILABLE':
      return _$vendorXenditAccountDetailsStatusEnum_AVAILABLE;
    case 'UNAVAILABLE':
      return _$vendorXenditAccountDetailsStatusEnum_UNAVAILABLE;
    case 'NOT_CONNECTED':
      return _$vendorXenditAccountDetailsStatusEnum_NOT_CONNECTED;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditAccountDetailsStatusEnum>
    _$vendorXenditAccountDetailsStatusEnumValues = BuiltSet<
        VendorXenditAccountDetailsStatusEnum>(const <VendorXenditAccountDetailsStatusEnum>[
  _$vendorXenditAccountDetailsStatusEnum_AVAILABLE,
  _$vendorXenditAccountDetailsStatusEnum_UNAVAILABLE,
  _$vendorXenditAccountDetailsStatusEnum_NOT_CONNECTED,
]);

const VendorXenditAccountDetailsTypeEnum
    _$vendorXenditAccountDetailsTypeEnum_OWNED =
    const VendorXenditAccountDetailsTypeEnum._('OWNED');
const VendorXenditAccountDetailsTypeEnum
    _$vendorXenditAccountDetailsTypeEnum_MANAGED =
    const VendorXenditAccountDetailsTypeEnum._('MANAGED');

VendorXenditAccountDetailsTypeEnum _$vendorXenditAccountDetailsTypeEnumValueOf(
    String name) {
  switch (name) {
    case 'OWNED':
      return _$vendorXenditAccountDetailsTypeEnum_OWNED;
    case 'MANAGED':
      return _$vendorXenditAccountDetailsTypeEnum_MANAGED;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditAccountDetailsTypeEnum>
    _$vendorXenditAccountDetailsTypeEnumValues = BuiltSet<
        VendorXenditAccountDetailsTypeEnum>(const <VendorXenditAccountDetailsTypeEnum>[
  _$vendorXenditAccountDetailsTypeEnum_OWNED,
  _$vendorXenditAccountDetailsTypeEnum_MANAGED,
]);

const VendorXenditAccountDetailsCountryEnum
    _$vendorXenditAccountDetailsCountryEnum_PH =
    const VendorXenditAccountDetailsCountryEnum._('PH');

VendorXenditAccountDetailsCountryEnum
    _$vendorXenditAccountDetailsCountryEnumValueOf(String name) {
  switch (name) {
    case 'PH':
      return _$vendorXenditAccountDetailsCountryEnum_PH;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditAccountDetailsCountryEnum>
    _$vendorXenditAccountDetailsCountryEnumValues = BuiltSet<
        VendorXenditAccountDetailsCountryEnum>(const <VendorXenditAccountDetailsCountryEnum>[
  _$vendorXenditAccountDetailsCountryEnum_PH,
]);

const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_INVITED =
    const VendorXenditAccountDetailsProviderStatusEnum._('INVITED');
const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_REGISTERED =
    const VendorXenditAccountDetailsProviderStatusEnum._('REGISTERED');
const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_AWAITING_DOCS =
    const VendorXenditAccountDetailsProviderStatusEnum._('AWAITING_DOCS');
const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_PENDING_VERIFICATION =
    const VendorXenditAccountDetailsProviderStatusEnum._(
        'PENDING_VERIFICATION');
const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_LIVE =
    const VendorXenditAccountDetailsProviderStatusEnum._('LIVE');
const VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnum_SUSPENDED =
    const VendorXenditAccountDetailsProviderStatusEnum._('SUSPENDED');

VendorXenditAccountDetailsProviderStatusEnum
    _$vendorXenditAccountDetailsProviderStatusEnumValueOf(String name) {
  switch (name) {
    case 'INVITED':
      return _$vendorXenditAccountDetailsProviderStatusEnum_INVITED;
    case 'REGISTERED':
      return _$vendorXenditAccountDetailsProviderStatusEnum_REGISTERED;
    case 'AWAITING_DOCS':
      return _$vendorXenditAccountDetailsProviderStatusEnum_AWAITING_DOCS;
    case 'PENDING_VERIFICATION':
      return _$vendorXenditAccountDetailsProviderStatusEnum_PENDING_VERIFICATION;
    case 'LIVE':
      return _$vendorXenditAccountDetailsProviderStatusEnum_LIVE;
    case 'SUSPENDED':
      return _$vendorXenditAccountDetailsProviderStatusEnum_SUSPENDED;
    default:
      throw ArgumentError(name);
  }
}

final BuiltSet<VendorXenditAccountDetailsProviderStatusEnum>
    _$vendorXenditAccountDetailsProviderStatusEnumValues = BuiltSet<
        VendorXenditAccountDetailsProviderStatusEnum>(const <VendorXenditAccountDetailsProviderStatusEnum>[
  _$vendorXenditAccountDetailsProviderStatusEnum_INVITED,
  _$vendorXenditAccountDetailsProviderStatusEnum_REGISTERED,
  _$vendorXenditAccountDetailsProviderStatusEnum_AWAITING_DOCS,
  _$vendorXenditAccountDetailsProviderStatusEnum_PENDING_VERIFICATION,
  _$vendorXenditAccountDetailsProviderStatusEnum_LIVE,
  _$vendorXenditAccountDetailsProviderStatusEnum_SUSPENDED,
]);

Serializer<VendorXenditAccountDetailsStatusEnum>
    _$vendorXenditAccountDetailsStatusEnumSerializer =
    _$VendorXenditAccountDetailsStatusEnumSerializer();
Serializer<VendorXenditAccountDetailsTypeEnum>
    _$vendorXenditAccountDetailsTypeEnumSerializer =
    _$VendorXenditAccountDetailsTypeEnumSerializer();
Serializer<VendorXenditAccountDetailsCountryEnum>
    _$vendorXenditAccountDetailsCountryEnumSerializer =
    _$VendorXenditAccountDetailsCountryEnumSerializer();
Serializer<VendorXenditAccountDetailsProviderStatusEnum>
    _$vendorXenditAccountDetailsProviderStatusEnumSerializer =
    _$VendorXenditAccountDetailsProviderStatusEnumSerializer();

class _$VendorXenditAccountDetailsStatusEnumSerializer
    implements PrimitiveSerializer<VendorXenditAccountDetailsStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
    'NOT_CONNECTED': 'NOT_CONNECTED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'AVAILABLE': 'AVAILABLE',
    'UNAVAILABLE': 'UNAVAILABLE',
    'NOT_CONNECTED': 'NOT_CONNECTED',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorXenditAccountDetailsStatusEnum
  ];
  @override
  final String wireName = 'VendorXenditAccountDetailsStatusEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditAccountDetailsStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditAccountDetailsStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditAccountDetailsStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditAccountDetailsTypeEnumSerializer
    implements PrimitiveSerializer<VendorXenditAccountDetailsTypeEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'OWNED': 'OWNED',
    'MANAGED': 'MANAGED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'OWNED': 'OWNED',
    'MANAGED': 'MANAGED',
  };

  @override
  final Iterable<Type> types = const <Type>[VendorXenditAccountDetailsTypeEnum];
  @override
  final String wireName = 'VendorXenditAccountDetailsTypeEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditAccountDetailsTypeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditAccountDetailsTypeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditAccountDetailsTypeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditAccountDetailsCountryEnumSerializer
    implements PrimitiveSerializer<VendorXenditAccountDetailsCountryEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PH': 'PH',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PH': 'PH',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorXenditAccountDetailsCountryEnum
  ];
  @override
  final String wireName = 'VendorXenditAccountDetailsCountryEnum';

  @override
  Object serialize(
          Serializers serializers, VendorXenditAccountDetailsCountryEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditAccountDetailsCountryEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditAccountDetailsCountryEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditAccountDetailsProviderStatusEnumSerializer
    implements
        PrimitiveSerializer<VendorXenditAccountDetailsProviderStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'INVITED': 'INVITED',
    'REGISTERED': 'REGISTERED',
    'AWAITING_DOCS': 'AWAITING_DOCS',
    'PENDING_VERIFICATION': 'PENDING_VERIFICATION',
    'LIVE': 'LIVE',
    'SUSPENDED': 'SUSPENDED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'INVITED': 'INVITED',
    'REGISTERED': 'REGISTERED',
    'AWAITING_DOCS': 'AWAITING_DOCS',
    'PENDING_VERIFICATION': 'PENDING_VERIFICATION',
    'LIVE': 'LIVE',
    'SUSPENDED': 'SUSPENDED',
  };

  @override
  final Iterable<Type> types = const <Type>[
    VendorXenditAccountDetailsProviderStatusEnum
  ];
  @override
  final String wireName = 'VendorXenditAccountDetailsProviderStatusEnum';

  @override
  Object serialize(Serializers serializers,
          VendorXenditAccountDetailsProviderStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  VendorXenditAccountDetailsProviderStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      VendorXenditAccountDetailsProviderStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$VendorXenditAccountDetails extends VendorXenditAccountDetails {
  @override
  final VendorXenditAccountDetailsStatusEnum status;
  @override
  final String? accountId;
  @override
  final String? businessName;
  @override
  final String? email;
  @override
  final VendorXenditAccountDetailsTypeEnum? type;
  @override
  final VendorXenditAccountDetailsCountryEnum? country;
  @override
  final VendorXenditAccountDetailsProviderStatusEnum? providerStatus;
  @override
  final DateTime? createdAt;
  @override
  final DateTime? connectedAt;
  @override
  final DateTime? verifiedAt;

  factory _$VendorXenditAccountDetails(
          [void Function(VendorXenditAccountDetailsBuilder)? updates]) =>
      (VendorXenditAccountDetailsBuilder()..update(updates))._build();

  _$VendorXenditAccountDetails._(
      {required this.status,
      this.accountId,
      this.businessName,
      this.email,
      this.type,
      this.country,
      this.providerStatus,
      this.createdAt,
      this.connectedAt,
      this.verifiedAt})
      : super._();
  @override
  VendorXenditAccountDetails rebuild(
          void Function(VendorXenditAccountDetailsBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorXenditAccountDetailsBuilder toBuilder() =>
      VendorXenditAccountDetailsBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorXenditAccountDetails &&
        status == other.status &&
        accountId == other.accountId &&
        businessName == other.businessName &&
        email == other.email &&
        type == other.type &&
        country == other.country &&
        providerStatus == other.providerStatus &&
        createdAt == other.createdAt &&
        connectedAt == other.connectedAt &&
        verifiedAt == other.verifiedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, accountId.hashCode);
    _$hash = $jc(_$hash, businessName.hashCode);
    _$hash = $jc(_$hash, email.hashCode);
    _$hash = $jc(_$hash, type.hashCode);
    _$hash = $jc(_$hash, country.hashCode);
    _$hash = $jc(_$hash, providerStatus.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, connectedAt.hashCode);
    _$hash = $jc(_$hash, verifiedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorXenditAccountDetails')
          ..add('status', status)
          ..add('accountId', accountId)
          ..add('businessName', businessName)
          ..add('email', email)
          ..add('type', type)
          ..add('country', country)
          ..add('providerStatus', providerStatus)
          ..add('createdAt', createdAt)
          ..add('connectedAt', connectedAt)
          ..add('verifiedAt', verifiedAt))
        .toString();
  }
}

class VendorXenditAccountDetailsBuilder
    implements
        Builder<VendorXenditAccountDetails, VendorXenditAccountDetailsBuilder> {
  _$VendorXenditAccountDetails? _$v;

  VendorXenditAccountDetailsStatusEnum? _status;
  VendorXenditAccountDetailsStatusEnum? get status => _$this._status;
  set status(VendorXenditAccountDetailsStatusEnum? status) =>
      _$this._status = status;

  String? _accountId;
  String? get accountId => _$this._accountId;
  set accountId(String? accountId) => _$this._accountId = accountId;

  String? _businessName;
  String? get businessName => _$this._businessName;
  set businessName(String? businessName) => _$this._businessName = businessName;

  String? _email;
  String? get email => _$this._email;
  set email(String? email) => _$this._email = email;

  VendorXenditAccountDetailsTypeEnum? _type;
  VendorXenditAccountDetailsTypeEnum? get type => _$this._type;
  set type(VendorXenditAccountDetailsTypeEnum? type) => _$this._type = type;

  VendorXenditAccountDetailsCountryEnum? _country;
  VendorXenditAccountDetailsCountryEnum? get country => _$this._country;
  set country(VendorXenditAccountDetailsCountryEnum? country) =>
      _$this._country = country;

  VendorXenditAccountDetailsProviderStatusEnum? _providerStatus;
  VendorXenditAccountDetailsProviderStatusEnum? get providerStatus =>
      _$this._providerStatus;
  set providerStatus(
          VendorXenditAccountDetailsProviderStatusEnum? providerStatus) =>
      _$this._providerStatus = providerStatus;

  DateTime? _createdAt;
  DateTime? get createdAt => _$this._createdAt;
  set createdAt(DateTime? createdAt) => _$this._createdAt = createdAt;

  DateTime? _connectedAt;
  DateTime? get connectedAt => _$this._connectedAt;
  set connectedAt(DateTime? connectedAt) => _$this._connectedAt = connectedAt;

  DateTime? _verifiedAt;
  DateTime? get verifiedAt => _$this._verifiedAt;
  set verifiedAt(DateTime? verifiedAt) => _$this._verifiedAt = verifiedAt;

  VendorXenditAccountDetailsBuilder() {
    VendorXenditAccountDetails._defaults(this);
  }

  VendorXenditAccountDetailsBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _status = $v.status;
      _accountId = $v.accountId;
      _businessName = $v.businessName;
      _email = $v.email;
      _type = $v.type;
      _country = $v.country;
      _providerStatus = $v.providerStatus;
      _createdAt = $v.createdAt;
      _connectedAt = $v.connectedAt;
      _verifiedAt = $v.verifiedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorXenditAccountDetails other) {
    _$v = other as _$VendorXenditAccountDetails;
  }

  @override
  void update(void Function(VendorXenditAccountDetailsBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorXenditAccountDetails build() => _build();

  _$VendorXenditAccountDetails _build() {
    final _$result = _$v ??
        _$VendorXenditAccountDetails._(
          status: BuiltValueNullFieldError.checkNotNull(
              status, r'VendorXenditAccountDetails', 'status'),
          accountId: accountId,
          businessName: businessName,
          email: email,
          type: type,
          country: country,
          providerStatus: providerStatus,
          createdAt: createdAt,
          connectedAt: connectedAt,
          verifiedAt: verifiedAt,
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
