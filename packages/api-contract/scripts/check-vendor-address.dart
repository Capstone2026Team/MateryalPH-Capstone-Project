import 'package:materyalph_api_client/materyalph_api_client.dart';

void check(bool condition, String message) {
  if (!condition) throw StateError(message);
}

void main() {
  final address = VendorAddressSelection((builder) => builder
    ..province = 'Metro Manila'
    ..cityMunicipality = 'Quezon City'
    ..barangay = 'Alicia'
    ..street = '1 Test Street'
    ..postalCode = '1100'
    ..pinToken = 'fixture-pin');
  final wire = standardSerializers.serializeWith(
      VendorAddressSelection.serializer, address) as Map<String, Object?>;
  check(
      wire['city_municipality'] == 'Quezon City' &&
          wire['postal_code'] == '1100' &&
          wire['pin_token'] == 'fixture-pin',
      'Named address fields must use the API wire names');
  check(
      !wire.containsKey('province_code') &&
          !wire.containsKey('city_code') &&
          !wire.containsKey('psgc_code'),
      'Named addresses must not require codes');
  final restored = standardSerializers.deserializeWith(
      VendorAddressSelection.serializer, wire)!;
  check(
      restored.cityMunicipality == address.cityMunicipality &&
          restored.provinceCode == null,
      'Named addresses must round trip');

  const session = '12345678-1234-4234-8234-123456789abc';
  final place = VendorAddressPlaceRequest((builder) => builder
    ..placeId = 'fixture-place-id'
    ..sessionToken = session);
  final placeWire = standardSerializers.serializeWith(
      VendorAddressPlaceRequest.serializer, place) as Map<String, Object?>;
  check(
      placeWire['place_id'] == 'fixture-place-id' &&
          placeWire['session_token'] == session,
      'Place preview must reuse the search session');
  final preview = standardSerializers
      .deserializeWith(VendorAddressPlaceEnvelope.serializer, {
    'data': {'latitude': 14.65, 'longitude': 121.02},
    'meta': <String, Object?>{},
    'errors': <Object?>[],
  })!;
  check(preview.data.latitude == 14.65 && preview.data.longitude == 121.02,
      'Place preview coordinates must deserialize');
  print(
      'Vendor address contract passed: place preview and named address codecs.');
}
