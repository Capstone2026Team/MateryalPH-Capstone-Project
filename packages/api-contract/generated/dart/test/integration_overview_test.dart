import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for IntegrationOverview
void main() {
  final instance = IntegrationOverviewBuilder();
  // TODO add properties to the builder and call build()

  group(IntegrationOverview, () {
    // DateTime generatedAt
    test('to test the property `generatedAt`', () async {
      // TODO
    });

    // Safe app and commerce labels. deployment is HOSTINGER_VPS (main) only for the staging API on the approved MateryalPH Duck DNS host pattern, RAILWAY_RESERVE (reserve support) only for the staging API on the approved materyalph-api Railway host; OTHER responses must not be presented as deployed provider health.
    // BuiltMap<String, JsonObject> environment
    test('to test the property `environment`', () async {
      // TODO
    });

    // BuiltList<IntegrationStatus> integrations
    test('to test the property `integrations`', () async {
      // TODO
    });

    // BuiltMap<String, JsonObject> queues
    test('to test the property `queues`', () async {
      // TODO
    });

    // AutomaticRecoveryHealth automaticRecovery
    test('to test the property `automaticRecovery`', () async {
      // TODO
    });

    // BuiltList<ScheduledTaskHealth> scheduledTasks
    test('to test the property `scheduledTasks`', () async {
      // TODO
    });

    // BuiltMap<String, JsonObject> analytics
    test('to test the property `analytics`', () async {
      // TODO
    });

    // bool canRetry
    test('to test the property `canRetry`', () async {
      // TODO
    });

  });
}
