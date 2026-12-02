// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_address_place_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorAddressPlaceRequest extends VendorAddressPlaceRequest {
  @override
  final String placeId;
  @override
  final String sessionToken;

  factory _$VendorAddressPlaceRequest(
          [void Function(VendorAddressPlaceRequestBuilder)? updates]) =>
      (VendorAddressPlaceRequestBuilder()..update(updates))._build();

  _$VendorAddressPlaceRequest._(
      {required this.placeId, required this.sessionToken})
      : super._();
  @override
  VendorAddressPlaceRequest rebuild(
          void Function(VendorAddressPlaceRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorAddressPlaceRequestBuilder toBuilder() =>
      VendorAddressPlaceRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorAddressPlaceRequest &&
        placeId == other.placeId &&
        sessionToken == other.sessionToken;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, placeId.hashCode);
    _$hash = $jc(_$hash, sessionToken.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorAddressPlaceRequest')
          ..add('placeId', placeId)
          ..add('sessionToken', sessionToken))
        .toString();
  }
}

class VendorAddressPlaceRequestBuilder
    implements
        Builder<VendorAddressPlaceRequest, VendorAddressPlaceRequestBuilder> {
  _$VendorAddressPlaceRequest? _$v;

  String? _placeId;
  String? get placeId => _$this._placeId;
  set placeId(String? placeId) => _$this._placeId = placeId;

  String? _sessionToken;
  String? get sessionToken => _$this._sessionToken;
  set sessionToken(String? sessionToken) => _$this._sessionToken = sessionToken;

  VendorAddressPlaceRequestBuilder() {
    VendorAddressPlaceRequest._defaults(this);
  }

  VendorAddressPlaceRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _placeId = $v.placeId;
      _sessionToken = $v.sessionToken;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorAddressPlaceRequest other) {
    _$v = other as _$VendorAddressPlaceRequest;
  }

  @override
  void update(void Function(VendorAddressPlaceRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorAddressPlaceRequest build() => _build();

  _$VendorAddressPlaceRequest _build() {
    final _$result = _$v ??
        _$VendorAddressPlaceRequest._(
          placeId: BuiltValueNullFieldError.checkNotNull(
              placeId, r'VendorAddressPlaceRequest', 'placeId'),
          sessionToken: BuiltValueNullFieldError.checkNotNull(
              sessionToken, r'VendorAddressPlaceRequest', 'sessionToken'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
