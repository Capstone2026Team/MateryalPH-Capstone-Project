// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_earnings_trend_point.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorEarningsTrendPoint extends VendorEarningsTrendPoint {
  @override
  final Date date;
  @override
  final int commercialSalesCentavos;
  @override
  final int onlineCollectionsCentavos;
  @override
  final int onlineRefundsCentavos;
  @override
  final int buyerProcessingFeesCentavos;
  @override
  final int physicalCollectionsCentavos;
  @override
  final int earnedCommissionCentavos;

  factory _$VendorEarningsTrendPoint(
          [void Function(VendorEarningsTrendPointBuilder)? updates]) =>
      (VendorEarningsTrendPointBuilder()..update(updates))._build();

  _$VendorEarningsTrendPoint._(
      {required this.date,
      required this.commercialSalesCentavos,
      required this.onlineCollectionsCentavos,
      required this.onlineRefundsCentavos,
      required this.buyerProcessingFeesCentavos,
      required this.physicalCollectionsCentavos,
      required this.earnedCommissionCentavos})
      : super._();
  @override
  VendorEarningsTrendPoint rebuild(
          void Function(VendorEarningsTrendPointBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorEarningsTrendPointBuilder toBuilder() =>
      VendorEarningsTrendPointBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorEarningsTrendPoint &&
        date == other.date &&
        commercialSalesCentavos == other.commercialSalesCentavos &&
        onlineCollectionsCentavos == other.onlineCollectionsCentavos &&
        onlineRefundsCentavos == other.onlineRefundsCentavos &&
        buyerProcessingFeesCentavos == other.buyerProcessingFeesCentavos &&
        physicalCollectionsCentavos == other.physicalCollectionsCentavos &&
        earnedCommissionCentavos == other.earnedCommissionCentavos;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, commercialSalesCentavos.hashCode);
    _$hash = $jc(_$hash, onlineCollectionsCentavos.hashCode);
    _$hash = $jc(_$hash, onlineRefundsCentavos.hashCode);
    _$hash = $jc(_$hash, buyerProcessingFeesCentavos.hashCode);
    _$hash = $jc(_$hash, physicalCollectionsCentavos.hashCode);
    _$hash = $jc(_$hash, earnedCommissionCentavos.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorEarningsTrendPoint')
          ..add('date', date)
          ..add('commercialSalesCentavos', commercialSalesCentavos)
          ..add('onlineCollectionsCentavos', onlineCollectionsCentavos)
          ..add('onlineRefundsCentavos', onlineRefundsCentavos)
          ..add('buyerProcessingFeesCentavos', buyerProcessingFeesCentavos)
          ..add('physicalCollectionsCentavos', physicalCollectionsCentavos)
          ..add('earnedCommissionCentavos', earnedCommissionCentavos))
        .toString();
  }
}

class VendorEarningsTrendPointBuilder
    implements
        Builder<VendorEarningsTrendPoint, VendorEarningsTrendPointBuilder> {
  _$VendorEarningsTrendPoint? _$v;

  Date? _date;
  Date? get date => _$this._date;
  set date(Date? date) => _$this._date = date;

  int? _commercialSalesCentavos;
  int? get commercialSalesCentavos => _$this._commercialSalesCentavos;
  set commercialSalesCentavos(int? commercialSalesCentavos) =>
      _$this._commercialSalesCentavos = commercialSalesCentavos;

  int? _onlineCollectionsCentavos;
  int? get onlineCollectionsCentavos => _$this._onlineCollectionsCentavos;
  set onlineCollectionsCentavos(int? onlineCollectionsCentavos) =>
      _$this._onlineCollectionsCentavos = onlineCollectionsCentavos;

  int? _onlineRefundsCentavos;
  int? get onlineRefundsCentavos => _$this._onlineRefundsCentavos;
  set onlineRefundsCentavos(int? onlineRefundsCentavos) =>
      _$this._onlineRefundsCentavos = onlineRefundsCentavos;

  int? _buyerProcessingFeesCentavos;
  int? get buyerProcessingFeesCentavos => _$this._buyerProcessingFeesCentavos;
  set buyerProcessingFeesCentavos(int? buyerProcessingFeesCentavos) =>
      _$this._buyerProcessingFeesCentavos = buyerProcessingFeesCentavos;

  int? _physicalCollectionsCentavos;
  int? get physicalCollectionsCentavos => _$this._physicalCollectionsCentavos;
  set physicalCollectionsCentavos(int? physicalCollectionsCentavos) =>
      _$this._physicalCollectionsCentavos = physicalCollectionsCentavos;

  int? _earnedCommissionCentavos;
  int? get earnedCommissionCentavos => _$this._earnedCommissionCentavos;
  set earnedCommissionCentavos(int? earnedCommissionCentavos) =>
      _$this._earnedCommissionCentavos = earnedCommissionCentavos;

  VendorEarningsTrendPointBuilder() {
    VendorEarningsTrendPoint._defaults(this);
  }

  VendorEarningsTrendPointBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _date = $v.date;
      _commercialSalesCentavos = $v.commercialSalesCentavos;
      _onlineCollectionsCentavos = $v.onlineCollectionsCentavos;
      _onlineRefundsCentavos = $v.onlineRefundsCentavos;
      _buyerProcessingFeesCentavos = $v.buyerProcessingFeesCentavos;
      _physicalCollectionsCentavos = $v.physicalCollectionsCentavos;
      _earnedCommissionCentavos = $v.earnedCommissionCentavos;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorEarningsTrendPoint other) {
    _$v = other as _$VendorEarningsTrendPoint;
  }

  @override
  void update(void Function(VendorEarningsTrendPointBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorEarningsTrendPoint build() => _build();

  _$VendorEarningsTrendPoint _build() {
    final _$result = _$v ??
        _$VendorEarningsTrendPoint._(
          date: BuiltValueNullFieldError.checkNotNull(
              date, r'VendorEarningsTrendPoint', 'date'),
          commercialSalesCentavos: BuiltValueNullFieldError.checkNotNull(
              commercialSalesCentavos,
              r'VendorEarningsTrendPoint',
              'commercialSalesCentavos'),
          onlineCollectionsCentavos: BuiltValueNullFieldError.checkNotNull(
              onlineCollectionsCentavos,
              r'VendorEarningsTrendPoint',
              'onlineCollectionsCentavos'),
          onlineRefundsCentavos: BuiltValueNullFieldError.checkNotNull(
              onlineRefundsCentavos,
              r'VendorEarningsTrendPoint',
              'onlineRefundsCentavos'),
          buyerProcessingFeesCentavos: BuiltValueNullFieldError.checkNotNull(
              buyerProcessingFeesCentavos,
              r'VendorEarningsTrendPoint',
              'buyerProcessingFeesCentavos'),
          physicalCollectionsCentavos: BuiltValueNullFieldError.checkNotNull(
              physicalCollectionsCentavos,
              r'VendorEarningsTrendPoint',
              'physicalCollectionsCentavos'),
          earnedCommissionCentavos: BuiltValueNullFieldError.checkNotNull(
              earnedCommissionCentavos,
              r'VendorEarningsTrendPoint',
              'earnedCommissionCentavos'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
