# materyalph_api_client.api.VendorFinanceApi

## Load the API package
```dart
import 'package:materyalph_api_client/api.dart';
```

All URIs are relative to */api/v1*

Method | HTTP request | Description
------------- | ------------- | -------------
[**approveVendorOnlineBalance**](VendorFinanceApi.md#approvevendoronlinebalance) | **POST** /vendor/orders/{orderId}/online-balance/approve |
[**changeVendorXenditAccount**](VendorFinanceApi.md#changevendorxenditaccount) | **PUT** /vendor/finance/xendit-account |
[**confirmVendorHandoverCash**](VendorFinanceApi.md#confirmvendorhandovercash) | **POST** /vendor/orders/{orderId}/physical-payments/handover-confirmation |
[**exportVendorTransactions**](VendorFinanceApi.md#exportvendortransactions) | **GET** /vendor/finance/transactions/export |
[**getVendorCommissionMonitoring**](VendorFinanceApi.md#getvendorcommissionmonitoring) | **GET** /vendor/finance/commissions |
[**getVendorEarnings**](VendorFinanceApi.md#getvendorearnings) | **GET** /vendor/finance/earnings |
[**getVendorFeePayment**](VendorFinanceApi.md#getvendorfeepayment) | **GET** /vendor/finance/payments/{paymentId} |
[**getVendorFeeStatement**](VendorFinanceApi.md#getvendorfeestatement) | **GET** /vendor/finance/statements/{statementId} |
[**getVendorFinanceOverview**](VendorFinanceApi.md#getvendorfinanceoverview) | **GET** /vendor/finance |
[**getVendorMonthlyEarnings**](VendorFinanceApi.md#getvendormonthlyearnings) | **GET** /vendor/finance/monthly-earnings |
[**getVendorXenditWallet**](VendorFinanceApi.md#getvendorxenditwallet) | **GET** /vendor/finance/xendit-wallet |
[**listVendorTransactions**](VendorFinanceApi.md#listvendortransactions) | **GET** /vendor/finance/transactions |
[**payVendorFeeStatement**](VendorFinanceApi.md#payvendorfeestatement) | **POST** /vendor/finance/statements/{statementId}/payments |
[**recordVendorPhysicalPayment**](VendorFinanceApi.md#recordvendorphysicalpayment) | **POST** /vendor/orders/{orderId}/physical-payments |
[**refreshVendorFeePayment**](VendorFinanceApi.md#refreshvendorfeepayment) | **POST** /vendor/finance/payments/{paymentId}/refresh |
[**revealVendorTin**](VendorFinanceApi.md#revealvendortin) | **POST** /vendor/tax-profile/tin/reveal |
[**updateVendorPhysicalPayments**](VendorFinanceApi.md#updatevendorphysicalpayments) | **PUT** /vendor/finance/physical-payments |
[**verifyVendorXenditAccount**](VendorFinanceApi.md#verifyvendorxenditaccount) | **POST** /vendor/finance/xendit-account/verify |


# **approveVendorOnlineBalance**
> FinanceActionResultEnvelope approveVendorOnlineBalance(orderId, idempotencyKey)



Owner, Manager or Store Staff approve paying the uncollected physical balance online (ORDER_BALANCE_PAYMENT).

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String orderId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String idempotencyKey = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.approveVendorOnlineBalance(orderId, idempotencyKey);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->approveVendorOnlineBalance: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **orderId** | **String**|  |
 **idempotencyKey** | **String**|  |

### Return type

[**FinanceActionResultEnvelope**](FinanceActionResultEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **changeVendorXenditAccount**
> ChangeVendorXenditAccount200Response changeVendorXenditAccount(idempotencyKey, changeVendorXenditAccountRequest)



Owner-only with vendor.payment.configure, recent account authentication and current PAYMENT_CONFIGURATION authority. Repeats provider and verified-email checks from verifyVendorXenditAccount before taking locks. Requires explicit confirmation, current connection lock_version and Idempotency-Key. Atomically claims the account for this Vendor, changes the current TEST association, audits masked suffixes and sends an Owner-only notice through the post-commit outbox. Historical claims cannot be reused by another Vendor. Existing payment attempts and refunds retain their original provider_account_id; balances are not transferred. Does not migrate accounts at Xendit, collect vendor credentials, enable live-money mode or modify payment/refund history. No-store response. Six requests per minute.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String idempotencyKey = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final ChangeVendorXenditAccountRequest changeVendorXenditAccountRequest = ; // ChangeVendorXenditAccountRequest |

try {
    final response = api.changeVendorXenditAccount(idempotencyKey, changeVendorXenditAccountRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->changeVendorXenditAccount: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **idempotencyKey** | **String**|  |
 **changeVendorXenditAccountRequest** | [**ChangeVendorXenditAccountRequest**](ChangeVendorXenditAccountRequest.md)|  |

### Return type

[**ChangeVendorXenditAccount200Response**](ChangeVendorXenditAccount200Response.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **confirmVendorHandoverCash**
> PhysicalPaymentSummaryEnvelope confirmVendorHandoverCash(orderId, idempotencyKey, file)



Owner, Store Manager or Store Staff (payments.record_physical) confirm the cash Fulfillment Staff reported at Delivered or Picked up. Records one COLLECTION for the reported amount capped at the outstanding balance, with the handover photo (or the attached receipt) as evidence and the handover time as the received time. Once per handover; 409 HANDOVER_CASH_NOT_PENDING or PHYSICAL_PAYMENT_NOT_OPEN when nothing waits.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String orderId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String idempotencyKey = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final MultipartFile file = BINARY_DATA_HERE; // MultipartFile | Optional receipt (JPG, PNG, WebP or PDF up to 10 MB). Required only when the handover has no photo; otherwise the handover photo is the evidence.

try {
    final response = api.confirmVendorHandoverCash(orderId, idempotencyKey, file);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->confirmVendorHandoverCash: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **orderId** | **String**|  |
 **idempotencyKey** | **String**|  |
 **file** | **MultipartFile**| Optional receipt (JPG, PNG, WebP or PDF up to 10 MB). Required only when the handover has no photo; otherwise the handover photo is the evidence. | [optional]

### Return type

[**PhysicalPaymentSummaryEnvelope**](PhysicalPaymentSummaryEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: multipart/form-data
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **exportVendorTransactions**
> String exportVendorTransactions(tab, status, statementState, from, to)



Owner-only audited CSV export: Internal Operational Report — Not a Tax Invoice.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String tab = tab_example; // String |
final String status = status_example; // String | Payments tab only; ignored by every other tab. Each value matches the status badge a Payments row shows. PAID has no refund activity; LATE_CAPTURE covers every late-captured payment awaiting or after its refund; PENDING is any attempt not yet settled. PHYSICAL_* values select Cash on Delivery / In-Store obligations: COLLECTED (nothing remains), PARTIAL (part recorded), TO_RECORD (delivered or picked up, no cash recorded yet), AWAITING (before handover), RELEASED (cancelled unpaid).
final String statementState = statementState_example; // String | STATEMENTS only; ignored by other tabs. PAID selects fully paid statements. NOT_PAID selects every other published state, including voided statements. Omit for all published statements. Filtered before pagination and export bounds; dates refer to statement issue dates.
final Date from = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Same timestamp and filters as the selected Transaction History tab; filtered before the existing 5000-row export bound.
final Date to = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Same timestamp and filters as the selected Transaction History tab; filtered before the existing 5000-row export bound.

try {
    final response = api.exportVendorTransactions(tab, status, statementState, from, to);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->exportVendorTransactions: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **tab** | **String**|  |
 **status** | **String**| Payments tab only; ignored by every other tab. Each value matches the status badge a Payments row shows. PAID has no refund activity; LATE_CAPTURE covers every late-captured payment awaiting or after its refund; PENDING is any attempt not yet settled. PHYSICAL_* values select Cash on Delivery / In-Store obligations: COLLECTED (nothing remains), PARTIAL (part recorded), TO_RECORD (delivered or picked up, no cash recorded yet), AWAITING (before handover), RELEASED (cancelled unpaid). | [optional]
 **statementState** | **String**| STATEMENTS only; ignored by other tabs. PAID selects fully paid statements. NOT_PAID selects every other published state, including voided statements. Omit for all published statements. Filtered before pagination and export bounds; dates refer to statement issue dates. | [optional]
 **from** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Same timestamp and filters as the selected Transaction History tab; filtered before the existing 5000-row export bound. | [optional]
 **to** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Same timestamp and filters as the selected Transaction History tab; filtered before the existing 5000-row export bound. | [optional]

### Return type

**String**

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: text/csv, application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorCommissionMonitoring**
> VendorCommissionMonitoringEnvelope getVendorCommissionMonitoring(page, historyPage)



Owner-only commission monitoring with current calendar-year and calendar-month payment totals in Asia/Manila and independently paginated closed-year payment history. Verified statement allocations count at allocated_at; confirmed fee refunds count at completed_at in their own period, including refunds of earlier-year payments. Periods roll over at midnight without deleting financial records. All-time summary balances, current and next policies and paginated original-rate assessments remain separate. Unpaid debt carries forward; no wallet balance is represented.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final int page = 56; // int |
final int historyPage = 56; // int | Independent page of completed calendar years with recorded commission-payment or refund activity.

try {
    final response = api.getVendorCommissionMonitoring(page, historyPage);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorCommissionMonitoring: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **page** | **int**|  | [optional] [default to 1]
 **historyPage** | **int**| Independent page of completed calendar years with recorded commission-payment or refund activity. | [optional] [default to 1]

### Return type

[**VendorCommissionMonitoringEnvelope**](VendorCommissionMonitoringEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorEarnings**
> VendorEarningsEnvelope getVendorEarnings(from, to)



Owner-only operational earnings. Online collections equal verified payment principal minus completed principal refunds, using the original payment date in Asia/Manila. Pending or failed refunds remain counted. Buyer-paid processing fees, physical receipts, commercial sales, VAT and monthly commission charges are separate. Trends and previous-period comparisons use the same sources and dates as their totals.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final Date from = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Net sales use the order first-confirmation timestamp; online collections paid_at; physical collections recorded_at; commission earned_at and approved credit approved_at; estimates created_at; unpaid statements issued_on. Completed principal refunds reduce the original payment-date collection.
final Date to = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Net sales use the order first-confirmation timestamp; online collections paid_at; physical collections recorded_at; commission earned_at and approved credit approved_at; estimates created_at; unpaid statements issued_on. Completed principal refunds reduce the original payment-date collection.

try {
    final response = api.getVendorEarnings(from, to);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorEarnings: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **from** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Net sales use the order first-confirmation timestamp; online collections paid_at; physical collections recorded_at; commission earned_at and approved credit approved_at; estimates created_at; unpaid statements issued_on. Completed principal refunds reduce the original payment-date collection. | [optional]
 **to** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. Net sales use the order first-confirmation timestamp; online collections paid_at; physical collections recorded_at; commission earned_at and approved credit approved_at; estimates created_at; unpaid statements issued_on. Completed principal refunds reduce the original payment-date collection. | [optional]

### Return type

[**VendorEarningsEnvelope**](VendorEarningsEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorFeePayment**
> PaymentAttemptEnvelope getVendorFeePayment(paymentId)



Owner-only platform-fee payment attempt.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String paymentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.getVendorFeePayment(paymentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorFeePayment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **paymentId** | **String**|  |

### Return type

[**PaymentAttemptEnvelope**](PaymentAttemptEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorFeeStatement**
> FeeStatementDetailEnvelope getVendorFeeStatement(statementId)



Owner-only issued commission statement with lines, payments and payable channels (platform absorbs its bill processing charge).

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String statementId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.getVendorFeeStatement(statementId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorFeeStatement: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **statementId** | **String**|  |

### Return type

[**FeeStatementDetailEnvelope**](FeeStatementDetailEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorFinanceOverview**
> VendorFinanceOverviewEnvelope getVendorFinanceOverview()



Owner-only. Separate Xendit connection, Vendor Tax Profile summary arrangement (Production assignment unconfirmed), FIN-04A threshold panel, Commission Terms, online channels, physical payments and refund capability. Every simulated figure is DEMO.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();

try {
    final response = api.getVendorFinanceOverview();
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorFinanceOverview: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**VendorFinanceOverviewEnvelope**](VendorFinanceOverviewEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorMonthlyEarnings**
> GetVendorMonthlyEarnings200Response getVendorMonthlyEarnings(year)



Owner-only calendar-year collections, independent of overview date filters and Xendit connection or balance. Returns twelve months in Asia/Manila, including zero-activity months. Each total equals verified online order principal less completed principal refunds by original paid_at, plus recorded physical COLLECTION receipts by recorded_at, using the Finance overview sources. Physical receipts exclude unconfirmed and cancelled orders. Online balance credits are counted only as online payments, never as physical receipts. Pending and failed refunds, Buyer processing fees, platform-fee payments and late captures are excluded. Commission is billed separately. payment_count counts online payments plus physical collection records. This TEST operational report makes no provider calls and changes no financial records. Response is no-store.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final int year = 56; // int | Calendar year in Asia/Manila; defaults to the current year.

try {
    final response = api.getVendorMonthlyEarnings(year);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorMonthlyEarnings: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **year** | **int**| Calendar year in Asia/Manila; defaults to the current year. | [optional]

### Return type

[**GetVendorMonthlyEarnings200Response**](GetVendorMonthlyEarnings200Response.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getVendorXenditWallet**
> GetVendorXenditWallet200Response getVendorXenditWallet(year)



Owner-only read of the existing Store Setup Xendit TEST sub-account CASH balance in PHP. The account comes exclusively from the authenticated Vendor association, never request input. Unconnected accounts and provider failures have a null balance, never a calculated fallback or zero. Returns exactly twelve monthly earnings records for the requested calendar year in Asia/Manila, including zero-activity months. Earnings are verified online order principal by original paid_at, less completed principal refunds; exclude processing fees, cash, platform-fee payments and late captures. Monthly activity is independent of the current provider balance. Owner-only allowlisted account metadata is included. This read does not create accounts, withdraw funds or alter payment/refund records. Response is no-store.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final int year = 56; // int | Calendar year in Asia/Manila; defaults to the current year.

try {
    final response = api.getVendorXenditWallet(year);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->getVendorXenditWallet: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **year** | **int**| Calendar year in Asia/Manila; defaults to the current year. | [optional]

### Return type

[**GetVendorXenditWallet200Response**](GetVendorXenditWallet200Response.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listVendorTransactions**
> FinanceTransactionListEnvelope listVendorTransactions(tab, page, status, statementState, from, to)



Owner-only, paginated transaction history. PAYMENTS includes online payment attempts and physical payment obligations; successful payments show principal, completed principal refunds and net collected principal. Buyer-paid processing fees remain separate. STATEMENTS and REFUNDS preserve their independent records and filters. No remittance assessment or tax deduction fields are returned.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String tab = tab_example; // String |
final int page = 56; // int |
final String status = status_example; // String | Payments tab only; ignored by every other tab. Each value matches the status badge a Payments row shows. PAID has no refund activity; LATE_CAPTURE covers every late-captured payment awaiting or after its refund; PENDING is any attempt not yet settled. PHYSICAL_* values select Cash on Delivery / In-Store obligations: COLLECTED (nothing remains), PARTIAL (part recorded), TO_RECORD (delivered or picked up, no cash recorded yet), AWAITING (before handover), RELEASED (cancelled unpaid).
final String statementState = statementState_example; // String | STATEMENTS only; ignored by other tabs. PAID selects fully paid statements. NOT_PAID selects every other published state, including voided statements. Omit for all published statements. Filtered before pagination and export bounds; dates refer to statement issue dates.
final Date from = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. PAYMENTS paid_at with created_at fallback; PHYSICAL recorded_at; STATEMENTS issued_on; REFUNDS created_at.
final Date to = 2013-10-20; // Date | Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. PAYMENTS paid_at with created_at fallback; PHYSICAL recorded_at; STATEMENTS issued_on; REFUNDS created_at.

try {
    final response = api.listVendorTransactions(tab, page, status, statementState, from, to);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->listVendorTransactions: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **tab** | **String**|  | [optional]
 **page** | **int**|  | [optional]
 **status** | **String**| Payments tab only; ignored by every other tab. Each value matches the status badge a Payments row shows. PAID has no refund activity; LATE_CAPTURE covers every late-captured payment awaiting or after its refund; PENDING is any attempt not yet settled. PHYSICAL_* values select Cash on Delivery / In-Store obligations: COLLECTED (nothing remains), PARTIAL (part recorded), TO_RECORD (delivered or picked up, no cash recorded yet), AWAITING (before handover), RELEASED (cancelled unpaid). | [optional]
 **statementState** | **String**| STATEMENTS only; ignored by other tabs. PAID selects fully paid statements. NOT_PAID selects every other published state, including voided statements. Omit for all published statements. Filtered before pagination and export bounds; dates refer to statement issue dates. | [optional]
 **from** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. PAYMENTS paid_at with created_at fallback; PHYSICAL recorded_at; STATEMENTS issued_on; REFUNDS created_at. | [optional]
 **to** | **Date**| Inclusive Asia/Manila calendar date; omit to leave this boundary unrestricted. PAYMENTS paid_at with created_at fallback; PHYSICAL recorded_at; STATEMENTS issued_on; REFUNDS created_at. | [optional]

### Return type

[**FinanceTransactionListEnvelope**](FinanceTransactionListEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payVendorFeeStatement**
> PaymentAttemptEnvelope payVendorFeeStatement(statementId, idempotencyKey, statementPaymentRequest)



Owner-only PLATFORM_FEE_PAYMENT to the platform TEST account, 45-minute attempt, optional installment amount. No auto debit or split. A bill is payable only after its period_end day has ended in Asia/Manila; an early request returns COMMISSION_MONTH_NOT_ENDED (409). Open attempts are reconciled first.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String statementId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String idempotencyKey = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final StatementPaymentRequest statementPaymentRequest = ; // StatementPaymentRequest |

try {
    final response = api.payVendorFeeStatement(statementId, idempotencyKey, statementPaymentRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->payVendorFeeStatement: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **statementId** | **String**|  |
 **idempotencyKey** | **String**|  |
 **statementPaymentRequest** | [**StatementPaymentRequest**](StatementPaymentRequest.md)|  |

### Return type

[**PaymentAttemptEnvelope**](PaymentAttemptEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **recordVendorPhysicalPayment**
> PhysicalPaymentSummaryEnvelope recordVendorPhysicalPayment(orderId, idempotencyKey, amountCentavos, receivedAt, note, file)



Owner, Store Manager or Store Staff (payments.record_physical) record cash received with optional private receipt evidence. Partial collection leaves an outstanding balance; never above it; never an online success.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String orderId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final String idempotencyKey = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |
final int amountCentavos = 56; // int |
final DateTime receivedAt = 2013-10-20T19:20:30+01:00; // DateTime |
final String note = note_example; // String |
final MultipartFile file = BINARY_DATA_HERE; // MultipartFile | Optional private receipt evidence: JPG, PNG, WebP or PDF up to 10 MB; scanned fail-closed.

try {
    final response = api.recordVendorPhysicalPayment(orderId, idempotencyKey, amountCentavos, receivedAt, note, file);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->recordVendorPhysicalPayment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **orderId** | **String**|  |
 **idempotencyKey** | **String**|  |
 **amountCentavos** | **int**|  |
 **receivedAt** | **DateTime**|  | [optional]
 **note** | **String**|  | [optional]
 **file** | **MultipartFile**| Optional private receipt evidence: JPG, PNG, WebP or PDF up to 10 MB; scanned fail-closed. | [optional]

### Return type

[**PhysicalPaymentSummaryEnvelope**](PhysicalPaymentSummaryEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: multipart/form-data
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **refreshVendorFeePayment**
> PaymentAttemptEnvelope refreshVendorFeePayment(paymentId)



Owner-only authoritative status check.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final String paymentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String |

try {
    final response = api.refreshVendorFeePayment(paymentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->refreshVendorFeePayment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **paymentId** | **String**|  |

### Return type

[**PaymentAttemptEnvelope**](PaymentAttemptEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **revealVendorTin**
> VendorTinRevealEnvelope revealVendorTin()



Owner-only. Returns the store's own full TIN and branch code on demand so the Owner can unmask the masked value shown in the Vendor Tax Profile summary and Tax registration. The response is never cached, each reveal is audited without recording the number, and the number is never returned to a Manager, staff member, Buyer, another Vendor or public surface.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();

try {
    final response = api.revealVendorTin();
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->revealVendorTin: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**VendorTinRevealEnvelope**](VendorTinRevealEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateVendorPhysicalPayments**
> PhysicalPaymentSettingsEnvelope updateVendorPhysicalPayments(physicalPaymentSettingsUpdate)



Owner-only. Enable Cash on Delivery (Site Delivery) or In-Store Payment (Self-Pickup) for future orders; both default off. lock_version 0 before the first save.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final PhysicalPaymentSettingsUpdate physicalPaymentSettingsUpdate = ; // PhysicalPaymentSettingsUpdate |

try {
    final response = api.updateVendorPhysicalPayments(physicalPaymentSettingsUpdate);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->updateVendorPhysicalPayments: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **physicalPaymentSettingsUpdate** | [**PhysicalPaymentSettingsUpdate**](PhysicalPaymentSettingsUpdate.md)|  |

### Return type

[**PhysicalPaymentSettingsEnvelope**](PhysicalPaymentSettingsEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **verifyVendorXenditAccount**
> VerifyVendorXenditAccount200Response verifyVendorXenditAccount(verifyVendorXenditAccountRequest)



Owner-only with vendor.payment.configure and current PAYMENT_CONFIGURATION authority. Verifies an existing Philippine MANAGED account through the server TEST platform key. The account must already be linked to this platform by Xendit, ready (provider LIVE in TEST), and use the Owner's verified email or the verified store email. Denies another Vendor's current or historical account. No account creation, provider migration or local association change occurs. Login alone does not authorize access. Returns only allowlisted metadata after eligibility succeeds. Throttled to six requests per minute and never cached.

### Example
```dart
import 'package:materyalph_api_client/api.dart';
// TODO Configure API key authorization: accessCookie
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('accessCookie').apiKeyPrefix = 'Bearer';
// TODO Configure API key authorization: webCsrf
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKey = 'YOUR_API_KEY';
// uncomment below to setup prefix (e.g. Bearer) for API key, if needed
//defaultApiClient.getAuthentication<ApiKeyAuth>('webCsrf').apiKeyPrefix = 'Bearer';

final api = MateryalphApiClient().getVendorFinanceApi();
final VerifyVendorXenditAccountRequest verifyVendorXenditAccountRequest = ; // VerifyVendorXenditAccountRequest |

try {
    final response = api.verifyVendorXenditAccount(verifyVendorXenditAccountRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling VendorFinanceApi->verifyVendorXenditAccount: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **verifyVendorXenditAccountRequest** | [**VerifyVendorXenditAccountRequest**](VerifyVendorXenditAccountRequest.md)|  |

### Return type

[**VerifyVendorXenditAccount200Response**](VerifyVendorXenditAccount200Response.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

