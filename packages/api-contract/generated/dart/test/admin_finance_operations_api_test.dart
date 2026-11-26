import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';


/// tests for AdminFinanceOperationsApi
void main() {
  final instance = MateryalphApiClient().getAdminFinanceOperationsApi();

  group(AdminFinanceOperationsApi, () {
    // finance.view. Read the configured platform Xendit TEST account's current PHP CASH balance. Uses only the server's platform credentials and never a sub-account header or caller-supplied account. The provider balance is independent of local commission collections, revenue and refunds. Provider failure returns an unavailable state with a null balance, never zero or a local fallback. This read does not change accounts, payments, refunds or credentials. Response is private and no-store.
    //
    //Future<GetAdminXenditWallet200Response> getAdminXenditWallet() async
    test('test getAdminXenditWallet', () async {
      // TODO
    });

    // finance.view. Recorded commission earnings, approved credits, verified allocated collections, confirmed fee refunds, pending and overdue commissions, and net platform earnings after fee VAT and platform processing costs. Earnings/credits, collections and refunds use their event dates; current debt uses statement issue dates. GMV stays separate. Monthly activity is bounded to the most recent 120 recorded periods. TEST origins are retained; this endpoint does not enable live payments.
    //
    //Future<FinanceKpiEnvelope> getFinanceKpis({ Date from, Date to }) async
    test('test getFinanceKpis', () async {
      // TODO
    });

  });
}
