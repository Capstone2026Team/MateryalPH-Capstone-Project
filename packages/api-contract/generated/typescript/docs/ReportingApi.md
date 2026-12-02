# ReportingApi

All URIs are relative to */api/v1*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**downloadDocumentExport**](ReportingApi.md#downloaddocumentexport) | **GET** /{audience}/reports/{exportId}/download | download Document Export |
| [**downloadOrderDocument**](ReportingApi.md#downloadorderdocument) | **GET** /{audience}/orders/{orderId}/documents/{kind}/download | Download an already generated order PDF |
| [**listDocumentExports**](ReportingApi.md#listdocumentexports) | **GET** /{audience}/reports | list Document Exports |
| [**listOrderDocuments**](ReportingApi.md#listorderdocuments) | **GET** /{audience}/orders/{orderId}/documents | List automatically issued order documents |
| [**requestDocumentExport**](ReportingApi.md#requestdocumentexport) | **POST** /{audience}/reports | request Document Export |



## downloadDocumentExport

> Blob downloadDocumentExport(audience, exportId)

download Document Export



### Example

```ts
import {
  Configuration,
  ReportingApi,
} from '@materyalph/api-client-ts';
import type { DownloadDocumentExportRequest } from '@materyalph/api-client-ts';

async function example() {
  console.log("🚀 Testing @materyalph/api-client-ts SDK...");
  const config = new Configuration({
    // Configure HTTP bearer authorization: passportBearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new ReportingApi(config);

  const body = {
    // 'buyers' | 'vendor' | 'admin' | Authenticated surface. The server rejects mismatched account types.
    audience: audience_example,
    // string
    exportId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
  } satisfies DownloadDocumentExportRequest;

  try {
    const data = await api.downloadDocumentExport(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **audience** | `buyers`, `vendor`, `admin` | Authenticated surface. The server rejects mismatched account types. | [Defaults to `undefined`] [Enum: buyers, vendor, admin] |
| **exportId** | `string` |  | [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/octet-stream`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Success |  -  |
| **401** | Structured error; see errors[0].code and correlation ID. |  -  |
| **403** | Structured error; see errors[0].code and correlation ID. |  -  |
| **409** | Structured error; see errors[0].code and correlation ID. |  -  |
| **410** | Structured error; see errors[0].code and correlation ID. |  -  |
| **422** | Structured error; see errors[0].code and correlation ID. |  -  |
| **503** | Structured error; see errors[0].code and correlation ID. |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## downloadOrderDocument

> Blob downloadOrderDocument(audience, orderId, kind)

Download an already generated order PDF

Read-only, private, audited attachment. Rechecks current order access and file checksum; never generates a new report. Canonical files follow commercial-record retention rather than the 24-hour report-copy expiry.

### Example

```ts
import {
  Configuration,
  ReportingApi,
} from '@materyalph/api-client-ts';
import type { DownloadOrderDocumentRequest } from '@materyalph/api-client-ts';

async function example() {
  console.log("🚀 Testing @materyalph/api-client-ts SDK...");
  const config = new Configuration({
    // Configure HTTP bearer authorization: passportBearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new ReportingApi(config);

  const body = {
    // 'buyers' | 'vendor' | 'admin' | Authenticated surface; account type must match.
    audience: audience_example,
    // string
    orderId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
    // 'PURCHASE_ORDER'
    kind: kind_example,
  } satisfies DownloadOrderDocumentRequest;

  try {
    const data = await api.downloadOrderDocument(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **audience** | `buyers`, `vendor`, `admin` | Authenticated surface; account type must match. | [Defaults to `undefined`] [Enum: buyers, vendor, admin] |
| **orderId** | `string` |  | [Defaults to `undefined`] |
| **kind** | `PURCHASE_ORDER` |  | [Defaults to `undefined`] [Enum: PURCHASE_ORDER] |

### Return type

**Blob**

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/octet-stream`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Stored PDF attachment. |  -  |
| **401** | Structured error with stable code and correlation ID. |  -  |
| **403** | Structured error with stable code and correlation ID. |  -  |
| **404** | Structured error with stable code and correlation ID. |  -  |
| **409** | Structured error with stable code and correlation ID. |  -  |
| **503** | Structured error with stable code and correlation ID. |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## listDocumentExports

> ListDocumentExports200Response listDocumentExports(audience, page, type, resourceId, format, from, to)

list Document Exports

Lists the actor\&#39;s currently authorized exports, optionally scoped to the document type, source record and format. READY artifacts past their download deadline are returned as EXPIRED.

### Example

```ts
import {
  Configuration,
  ReportingApi,
} from '@materyalph/api-client-ts';
import type { ListDocumentExportsRequest } from '@materyalph/api-client-ts';

async function example() {
  console.log("🚀 Testing @materyalph/api-client-ts SDK...");
  const config = new Configuration({
    // Configure HTTP bearer authorization: passportBearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new ReportingApi(config);

  const body = {
    // 'buyers' | 'vendor' | 'admin' | Authenticated surface. The server rejects mismatched account types.
    audience: audience_example,
    // number (optional)
    page: 56,
    // 'PURCHASE_ORDER' | 'PROJECT_SUMMARY' | 'BUDGET_REPORT' | 'OPERATIONAL_ORDER' | 'FEE_STATEMENT' | 'MATERIALS_ANALYTICS' | 'AUDIT_LOG' | 'GEO_ANALYTICS' | 'TRANSACTION_HISTORY' | 'EARNINGS' (optional)
    type: type_example,
    // string (optional)
    resourceId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
    // 'PDF' | 'CSV' (optional)
    format: format_example,
    // Date | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. (optional)
    from: 2013-10-20,
    // Date | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. (optional)
    to: 2013-10-20,
  } satisfies ListDocumentExportsRequest;

  try {
    const data = await api.listDocumentExports(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **audience** | `buyers`, `vendor`, `admin` | Authenticated surface. The server rejects mismatched account types. | [Defaults to `undefined`] [Enum: buyers, vendor, admin] |
| **page** | `number` |  | [Optional] [Defaults to `undefined`] |
| **type** | `PURCHASE_ORDER`, `PROJECT_SUMMARY`, `BUDGET_REPORT`, `OPERATIONAL_ORDER`, `FEE_STATEMENT`, `MATERIALS_ANALYTICS`, `AUDIT_LOG`, `GEO_ANALYTICS`, `TRANSACTION_HISTORY`, `EARNINGS` |  | [Optional] [Defaults to `undefined`] [Enum: PURCHASE_ORDER, PROJECT_SUMMARY, BUDGET_REPORT, OPERATIONAL_ORDER, FEE_STATEMENT, MATERIALS_ANALYTICS, AUDIT_LOG, GEO_ANALYTICS, TRANSACTION_HISTORY, EARNINGS] |
| **resourceId** | `string` |  | [Optional] [Defaults to `undefined`] |
| **format** | `PDF`, `CSV` |  | [Optional] [Defaults to `undefined`] [Enum: PDF, CSV] |
| **from** | `Date` | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. | [Optional] [Defaults to `undefined`] |
| **to** | `Date` | Inclusive Asia/Manila calendar date; omitted boundary unrestricted. Export requested_at (created_at); each download rechecks current permissions. | [Optional] [Defaults to `undefined`] |

### Return type

[**ListDocumentExports200Response**](ListDocumentExports200Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Success |  -  |
| **401** | Structured error; see errors[0].code and correlation ID. |  -  |
| **403** | Structured error; see errors[0].code and correlation ID. |  -  |
| **409** | Structured error; see errors[0].code and correlation ID. |  -  |
| **410** | Structured error; see errors[0].code and correlation ID. |  -  |
| **422** | Structured error; see errors[0].code and correlation ID. |  -  |
| **503** | Structured error; see errors[0].code and correlation ID. |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## listOrderDocuments

> ListOrderDocuments200Response listOrderDocuments(audience, orderId)

List automatically issued order documents

Read-only. The Purchase Order includes payment and fulfillment methods, recorded Buyer/Vendor details, and Buyer account email/mobile. Separate payment confirmations are retired. Documents are retained commercial records, not expiring report copies or Vendor tax invoices. No document is generated by this read.

### Example

```ts
import {
  Configuration,
  ReportingApi,
} from '@materyalph/api-client-ts';
import type { ListOrderDocumentsRequest } from '@materyalph/api-client-ts';

async function example() {
  console.log("🚀 Testing @materyalph/api-client-ts SDK...");
  const config = new Configuration({
    // Configure HTTP bearer authorization: passportBearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new ReportingApi(config);

  const body = {
    // 'buyers' | 'vendor' | 'admin' | Authenticated surface; account type must match.
    audience: audience_example,
    // string
    orderId: 38400000-8cf0-11bd-b23e-10b96e4ef00d,
  } satisfies ListOrderDocumentsRequest;

  try {
    const data = await api.listOrderDocuments(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **audience** | `buyers`, `vendor`, `admin` | Authenticated surface; account type must match. | [Defaults to `undefined`] [Enum: buyers, vendor, admin] |
| **orderId** | `string` |  | [Defaults to `undefined`] |

### Return type

[**ListOrderDocuments200Response**](ListOrderDocuments200Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Both document kinds and their current availability. |  -  |
| **401** | Structured error with stable code and correlation ID. |  -  |
| **403** | Structured error with stable code and correlation ID. |  -  |
| **404** | Structured error with stable code and correlation ID. |  -  |
| **409** | Structured error with stable code and correlation ID. |  -  |
| **503** | Structured error with stable code and correlation ID. |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## requestDocumentExport

> RequestDocumentExport202Response requestDocumentExport(audience, idempotencyKey, documentExportInput)

request Document Export

Private immutable snapshot. Current access checked at request, generation and download. Admin requires recent authentication. Files expire 24 hours after generation. MAT audience suppression applies. Admin TRANSACTION_HISTORY exports successful Vendor commission payments or Vendor commission bills (filters.view&#x3D;STATEMENTS), with finance.view plus finance.export. Date, search and status filters match the selected ledger. filters.date_basis&#x3D;BILLING_PERIOD scopes either export by the original statement period and includes that period in payment exports. Monthly statements are created and issued automatically with immutable invoices.

### Example

```ts
import {
  Configuration,
  ReportingApi,
} from '@materyalph/api-client-ts';
import type { RequestDocumentExportRequest } from '@materyalph/api-client-ts';

async function example() {
  console.log("🚀 Testing @materyalph/api-client-ts SDK...");
  const config = new Configuration({
    // Configure HTTP bearer authorization: passportBearer
    accessToken: "YOUR BEARER TOKEN",
  });
  const api = new ReportingApi(config);

  const body = {
    // 'buyers' | 'vendor' | 'admin' | Authenticated surface. The server rejects mismatched account types.
    audience: audience_example,
    // string
    idempotencyKey: idempotencyKey_example,
    // DocumentExportInput
    documentExportInput: ...,
  } satisfies RequestDocumentExportRequest;

  try {
    const data = await api.requestDocumentExport(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **audience** | `buyers`, `vendor`, `admin` | Authenticated surface. The server rejects mismatched account types. | [Defaults to `undefined`] [Enum: buyers, vendor, admin] |
| **idempotencyKey** | `string` |  | [Defaults to `undefined`] |
| **documentExportInput** | [DocumentExportInput](DocumentExportInput.md) |  | |

### Return type

[**RequestDocumentExport202Response**](RequestDocumentExport202Response.md)

### Authorization

[passportBearer](../README.md#passportBearer)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **202** | Success |  -  |
| **401** | Structured error; see errors[0].code and correlation ID. |  -  |
| **403** | Structured error; see errors[0].code and correlation ID. |  -  |
| **409** | Structured error; see errors[0].code and correlation ID. |  -  |
| **410** | Structured error; see errors[0].code and correlation ID. |  -  |
| **422** | Structured error; see errors[0].code and correlation ID. |  -  |
| **503** | Structured error; see errors[0].code and correlation ID. |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

