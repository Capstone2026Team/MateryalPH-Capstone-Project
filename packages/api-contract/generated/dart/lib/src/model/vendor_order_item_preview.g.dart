// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor_order_item_preview.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VendorOrderItemPreview extends VendorOrderItemPreview {
  @override
  final String id;
  @override
  final String displayName;
  @override
  final ListingImage? image;

  factory _$VendorOrderItemPreview(
          [void Function(VendorOrderItemPreviewBuilder)? updates]) =>
      (VendorOrderItemPreviewBuilder()..update(updates))._build();

  _$VendorOrderItemPreview._(
      {required this.id, required this.displayName, this.image})
      : super._();
  @override
  VendorOrderItemPreview rebuild(
          void Function(VendorOrderItemPreviewBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VendorOrderItemPreviewBuilder toBuilder() =>
      VendorOrderItemPreviewBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VendorOrderItemPreview &&
        id == other.id &&
        displayName == other.displayName &&
        image == other.image;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, displayName.hashCode);
    _$hash = $jc(_$hash, image.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VendorOrderItemPreview')
          ..add('id', id)
          ..add('displayName', displayName)
          ..add('image', image))
        .toString();
  }
}

class VendorOrderItemPreviewBuilder
    implements Builder<VendorOrderItemPreview, VendorOrderItemPreviewBuilder> {
  _$VendorOrderItemPreview? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _displayName;
  String? get displayName => _$this._displayName;
  set displayName(String? displayName) => _$this._displayName = displayName;

  ListingImageBuilder? _image;
  ListingImageBuilder get image => _$this._image ??= ListingImageBuilder();
  set image(ListingImageBuilder? image) => _$this._image = image;

  VendorOrderItemPreviewBuilder() {
    VendorOrderItemPreview._defaults(this);
  }

  VendorOrderItemPreviewBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _displayName = $v.displayName;
      _image = $v.image?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VendorOrderItemPreview other) {
    _$v = other as _$VendorOrderItemPreview;
  }

  @override
  void update(void Function(VendorOrderItemPreviewBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VendorOrderItemPreview build() => _build();

  _$VendorOrderItemPreview _build() {
    _$VendorOrderItemPreview _$result;
    try {
      _$result = _$v ??
          _$VendorOrderItemPreview._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'VendorOrderItemPreview', 'id'),
            displayName: BuiltValueNullFieldError.checkNotNull(
                displayName, r'VendorOrderItemPreview', 'displayName'),
            image: _image?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'image';
        _image?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'VendorOrderItemPreview', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
