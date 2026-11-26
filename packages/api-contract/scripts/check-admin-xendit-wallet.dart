import 'package:materyalph_api_client/materyalph_api_client.dart';

void main() {
  for (final amount in <int?>[7073882, 0, -1234, null]) {
    final fixture = <String, Object?>{
      'environment': 'TEST',
      'currency': 'PHP',
      'balance_status': amount == null ? 'UNAVAILABLE' : 'AVAILABLE',
      'balance_centavos': amount,
      'balance_checked_at': amount == null ? null : '2026-11-25T00:00:00Z',
      'balance_error_code':
          amount == null ? 'XENDIT_BALANCE_ACCESS_REQUIRED' : null,
    };
    final parsed = standardSerializers.deserializeWith(
        AdminXenditWallet.serializer, fixture)!;
    if (parsed.balanceCentavos != amount ||
        (amount == null && parsed.balanceCheckedAt != null)) {
      throw StateError(
          'Provider balance must preserve exact centavos and unknown values.');
    }
    final encoded = standardSerializers.serializeWith(
        AdminXenditWallet.serializer, parsed) as Map<String, Object?>;
    if (encoded['balance_centavos'] != amount ||
        encoded['environment'] != 'TEST' ||
        encoded['currency'] != 'PHP') {
      throw StateError('The platform balance did not survive serialization.');
    }
  }
  print(
      'Admin Wallet Dart serialization passed: positive, zero, negative and unavailable provider balances.');
}
