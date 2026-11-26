// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'change_vendor_xendit_account200_response_data.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ChangeVendorXenditAccount200ResponseData
    extends ChangeVendorXenditAccount200ResponseData {
  @override
  final bool changed;
  @override
  final bool replayed;

  factory _$ChangeVendorXenditAccount200ResponseData(
          [void Function(ChangeVendorXenditAccount200ResponseDataBuilder)?
              updates]) =>
      (ChangeVendorXenditAccount200ResponseDataBuilder()..update(updates))
          ._build();

  _$ChangeVendorXenditAccount200ResponseData._(
      {required this.changed, required this.replayed})
      : super._();
  @override
  ChangeVendorXenditAccount200ResponseData rebuild(
          void Function(ChangeVendorXenditAccount200ResponseDataBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ChangeVendorXenditAccount200ResponseDataBuilder toBuilder() =>
      ChangeVendorXenditAccount200ResponseDataBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ChangeVendorXenditAccount200ResponseData &&
        changed == other.changed &&
        replayed == other.replayed;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, changed.hashCode);
    _$hash = $jc(_$hash, replayed.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'ChangeVendorXenditAccount200ResponseData')
          ..add('changed', changed)
          ..add('replayed', replayed))
        .toString();
  }
}

class ChangeVendorXenditAccount200ResponseDataBuilder
    implements
        Builder<ChangeVendorXenditAccount200ResponseData,
            ChangeVendorXenditAccount200ResponseDataBuilder> {
  _$ChangeVendorXenditAccount200ResponseData? _$v;

  bool? _changed;
  bool? get changed => _$this._changed;
  set changed(bool? changed) => _$this._changed = changed;

  bool? _replayed;
  bool? get replayed => _$this._replayed;
  set replayed(bool? replayed) => _$this._replayed = replayed;

  ChangeVendorXenditAccount200ResponseDataBuilder() {
    ChangeVendorXenditAccount200ResponseData._defaults(this);
  }

  ChangeVendorXenditAccount200ResponseDataBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _changed = $v.changed;
      _replayed = $v.replayed;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ChangeVendorXenditAccount200ResponseData other) {
    _$v = other as _$ChangeVendorXenditAccount200ResponseData;
  }

  @override
  void update(
      void Function(ChangeVendorXenditAccount200ResponseDataBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ChangeVendorXenditAccount200ResponseData build() => _build();

  _$ChangeVendorXenditAccount200ResponseData _build() {
    final _$result = _$v ??
        _$ChangeVendorXenditAccount200ResponseData._(
          changed: BuiltValueNullFieldError.checkNotNull(
              changed, r'ChangeVendorXenditAccount200ResponseData', 'changed'),
          replayed: BuiltValueNullFieldError.checkNotNull(replayed,
              r'ChangeVendorXenditAccount200ResponseData', 'replayed'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
