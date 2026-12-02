# materyalph_api_client.model.VendorVerificationDraft

## Load the model package
```dart
import 'package:materyalph_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**formState** | **String** | Encrypted unvalidated form progress as a JSON object of field names to string arrays. Saving progress does not submit or update review records. Sensitive identity numbers are omitted on read and merged server-side on final validation. A changed business type clears the affected draft identity | [optional]
**removePendingDocumentKeys** | **BuiltList&lt;String&gt;** | Distinct draft evidence keys to clear atomically with form_state. An ID removal resets its pair and BIR removal clears tax details. Submitted history stays available to the review workflow. | [optional]
**draftLockVersion** | **int** | Workstream draft version; zero on first save. Send together with the required organization guard. Omission retains legacy behavior without draft-level comparison. A stale draft returns 409 STALE_VERSION; a stale organization returns 409 RESOURCE_VERSION_CONFLICT. | [optional]
**lockVersion** | **int** |  |
**businessType** | **String** |  | [optional]
**registeredName** | **String** |  | [optional]
**legalBusinessName** | **String** |  | [optional]
**storeName** | **String** | The same public name used by the Store Setup profile. | [optional]
**dateEstablished** | [**Date**](Date.md) |  | [optional]
**storeEmail** | **String** |  | [optional]
**storePhone** | **String** |  | [optional]
**classification** | [**VendorVerificationDraftClassification**](VendorVerificationDraftClassification.md) |  | [optional]
**address** | [**BuiltMap&lt;String, JsonObject&gt;**](JsonObject.md) | New or changed addresses require province, city_municipality, barangay, street (2–200 characters) and four-digit postal_code. PSGC codes are optional legacy inputs, validated when supplied; otherwise the server matches geographic references where possible. source MANUAL is sufficient without geocoding or a token and stores null coordinates. Otherwise resolution_token from resolveVendorAddress is required. Client latitude and longitude are prohibited. Omit address to retain an existing record. | [optional]
**representative** | [**VendorVerificationDraftRepresentative**](VendorVerificationDraftRepresentative.md) |  | [optional]
**legalIdentity** | [**VendorVerificationDraftLegalIdentity**](VendorVerificationDraftLegalIdentity.md) |  | [optional]
**taxProfile** | [**VendorVerificationDraftTaxProfile**](VendorVerificationDraftTaxProfile.md) |  | [optional]

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


