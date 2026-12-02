# materyalph_api_client.api.ReportingApi

## Load the API package
```dart
import 'package:materyalph_api_client/api.dart';
```

All URIs are relative to */api/v1*

Method | HTTP request | Description
------------- | ------------- | -------------
[**downloadDocumentExport**](ReportingApi.md#downloaddocumentexport) | **GET** /{audience}/reports/{exportId}/download | download Document Export
[**downloadOrderDocument**](ReportingApi.md#downloadorderdocument) | **GET** /{audience}/orders/{orderId}/documents/{kind}/download | Download an already generated order PDF
[**listDocumentExports**](ReportingApi.md#listdocumentexports) | **GET** /{audience}/reports | list Document Exports
[**listOrderDocuments**](ReportingApi.md#listorderdocuments) | **GET** /{audience}/orders/{orderId}/documents | List automatically issued order documents
[**requestDocumentExport**](ReportingApi.md#requestdocumentexport) | **POST** /{audience}/reports | request Document Export


# **downloadDocumentExport**
> Uint8List downloadDocumentExport(audience, exportId)

download Document Export



### Example
```dart
import 'package:materyalph_api_client/api.dart';

final api = MateryalphApiClient().getReportingApi();
final String audience = audience_example; // String | Authenticated surface. The server rejects mismatched account types.
final String exportId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.downloadDocumentExport(audience, exportId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportingApi->downloadDocumentExport: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **audience** | **String**| Authenticated surface. The server rejects mismatched account types. |
 **exportId** | **String**|  |

### Return type

[**Uint8List**](Uint8List.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/octet-stream, application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **downloadOrderDocument**
> Uint8List downloadOrderDocument(audience, orderId, kind)

Download an already generated order PDF

Read-only, private, audited attachment. Rechecks current order access and file checksum; never generates a new report. Canonical files follow commercial-record retention rather than the 24-hour report-copy expiry.

### Example
```dart
import 'package:materyalph_api_client/api.dart';

final api = MateryalphApiClient().getReportingApi();
final String audience = audience_example; // String | Authenticated surface; account type must match.
final String orderId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String kind = kind_example; // String |

try {
    final response = api.downloadOrderDocument(audience, orderId, kind);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportingApi->downloadOrderDocument: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **audience** | **String**| Authenticated surface; account type must match. |
 **orderId** | **String**|  |
 **kind** | **String**|  |

### Return type

[**Uint8List**](Uint8List.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/octet-stream, application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listDocumentExports**
> ListDocumentExports200Response listDocumentExports(audience, page, type, resourceId, format, from, to)

list Document Exports

Lists the actor's currently authorized exports, optionally scoped to the document type, source record and format. READY artifacts past their download deadline are returned as EXPIRED.

### Example
```dart
import 'package:materyalph_api_client/api.dart';

final api = MateryalphApiClient().getReportingApi();
final String audience = audience_example; // String | Authenticated surface. The server rejects mismatched account types.
final int page = 56; // int |
final String type = type_example; // String |
final String resourceId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String format = format_example; // String |
final Date from = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions.
final Date to = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions.

try {
    final response = api.listDocumentExports(audience, page, type, resourceId, format, from, to);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportingApi->listDocumentExports: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **audience** | **String**| Authenticated surface. The server rejects mismatched account types. |
 **page** | **int**|  | [optional]
 **type** | **String**|  | [optional]
 **resourceId** | **String**|  | [optional]
 **format** | **String**|  | [optional]
 **from** | **Date**| Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. | [optional]
 **to** | **Date**| Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. | [optional]

### Return type

[**ListDocumentExports200Response**](ListDocumentExports200Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listOrderDocuments**
> ListOrderDocuments200Response listOrderDocuments(audience, orderId)

List automatically issued order documents

Read-only. The Purchase Order includes payment and fulfillment methods, recorded Buyer/Vendor details, and Buyer account email/mobile. Separate payment confirmations are retired. Documents are retained commercial records, not expiring report copies or Vendor tax invoices. No document is generated by this read.

### Example
```dart
import 'package:materyalph_api_client/api.dart';

final api = MateryalphApiClient().getReportingApi();
final String audience = audience_example; // String | Authenticated surface; account type must match.
final String orderId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.listOrderDocuments(audience, orderId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportingApi->listOrderDocuments: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **audience** | **String**| Authenticated surface; account type must match. |
 **orderId** | **String**|  |

### Return type

[**ListOrderDocuments200Response**](ListOrderDocuments200Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **requestDocumentExport**
> RequestDocumentExport202Response requestDocumentExport(audience, idempotencyKey, documentExportInput)

request Document Export

Private immutable snapshot. Current access checked at request, generation and download. Admin requires recent authentication. Files expire 24 hours after generation. MAT audience suppression applies. Admin TRANSACTION_HISTORY exports successful Vendor commission payments or Vendor commission bills (filters.view=STATEMENTS), with finance.view plus finance.export. Date, search and status filters match the selected ledger. filters.date_basis=BILLING_PERIOD scopes either export by the original statement period and includes that period in payment exports. Monthly statements are created and issued automatically with immutable invoices.

### Example
```dart
import 'package:materyalph_api_client/api.dart';

final api = MateryalphApiClient().getReportingApi();
final String audience = audience_example; // String | Authenticated surface. The server rejects mismatched account types.
final String idempotencyKey = idempotencyKey_example; // String |
final DocumentExportInput documentExportInput = ; // DocumentExportInput |

try {
    final response = api.requestDocumentExport(audience, idempotencyKey, documentExportInput);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportingApi->requestDocumentExport: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **audience** | **String**| Authenticated surface. The server rejects mismatched account types. |
 **idempotencyKey** | **String**|  |
 **documentExportInput** | [**DocumentExportInput**](DocumentExportInput.md)|  |

### Return type

[**RequestDocumentExport202Response**](RequestDocumentExport202Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

