import 'package:test/test.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

// tests for VendorOnboardingSnapshot
void main() {
  final instance = VendorOnboardingSnapshotBuilder();
  // TODO add properties to the builder and call build()

  group(VendorOnboardingSnapshot, () {
    // BuiltList<OnboardingStepCompletion> stepCompletion
    test('to test the property `stepCompletion`', () async {
      // TODO
    });

    // int lockVersion
    test('to test the property `lockVersion`', () async {
      // TODO
    });

    // BuiltList<OnboardingRequirement> requirements
    test('to test the property `requirements`', () async {
      // TODO
    });

    // BuiltList<OnboardingDraftVersion> drafts
    test('to test the property `drafts`', () async {
      // TODO
    });

    // BuiltMap<String, JsonObject> organization
    test('to test the property `organization`', () async {
      // TODO
    });

    // BuiltMap<String, VendorOnboardingSection> sections
    test('to test the property `sections`', () async {
      // TODO
    });

    // Private verification snapshot. Each documents entry includes its latest Admin review (decision, reason, verified_document_number, verified_issue_date, expiration_kind, verified_expiration_date, evidence_source, remarks, reviewed_at), or null when not reviewed. When a saved MAP draft matches its organization-bound resolution, form_state.address_map_preview contains a JSON string in its first entry with latitude, longitude, and resolution_expired. An expired resolution preserves the saved address step completion and read-only preview, and still requires confirmation for submission.
    // BuiltMap<String, JsonObject> verification
    test('to test the property `verification`', () async {
      // TODO
    });

    // VendorOnboardingSnapshotSetup setup
    test('to test the property `setup`', () async {
      // TODO
    });

    // VendorActivationSnapshot activation
    test('to test the property `activation`', () async {
      // TODO
    });

    // bool welcomeRequired
    test('to test the property `welcomeRequired`', () async {
      // TODO
    });

    // BuiltList<String> permissions
    test('to test the property `permissions`', () async {
      // TODO
    });

  });
}
