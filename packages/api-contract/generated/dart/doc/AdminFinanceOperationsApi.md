# materyalph_api_client.api.AdminFinanceOperationsApi

## Load the API package
```dart
import 'package:materyalph_api_client/api.dart';
```

All URIs are relative to */api/v1*

Method | HTTP request | Description
------------- | ------------- | -------------
[**getAdminCommissionBillingReport**](AdminFinanceOperationsApi.md#getadmincommissionbillingreport) | **GET** /admin/finance/commission-billing-report |
[**getAdminXenditWallet**](AdminFinanceOperationsApi.md#getadminxenditwallet) | **GET** /admin/finance/xendit-wallet |
[**getFinanceKpis**](AdminFinanceOperationsApi.md#getfinancekpis) | **GET** /admin/finance/kpis |


# **getAdminCommissionBillingReport**
> AdminCommissionBillingReportEnvelope getAdminCommissionBillingReport(year)



finance.view. Twelve Asia/Manila commission billing periods in the selected year. Issued bills, approved statement credits, unpaid and overdue balances, verified allocations and completed commission refunds are assigned to the original statement's period_start. Pending credit count and refunds owed span all years.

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

final api = MateryalphApiClient().getAdminFinanceOperationsApi();
final int year = 56; // int |

try {
    final response = api.getAdminCommissionBillingReport(year);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AdminFinanceOperationsApi->getAdminCommissionBillingReport: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **year** | **int**|  |

### Return type

[**AdminCommissionBillingReportEnvelope**](AdminCommissionBillingReportEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getAdminXenditWallet**
> GetAdminXenditWallet200Response getAdminXenditWallet()



finance.view. Read the configured platform Xendit TEST account's current PHP CASH balance. Uses only the server's platform credentials and never a sub-account header or caller-supplied account. The provider balance is independent of local commission collections, revenue and refunds. Provider failure returns an unavailable state with a null balance, never zero or a local fallback. This read does not change accounts, payments, refunds or credentials. Response is private and no-store.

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

final api = MateryalphApiClient().getAdminFinanceOperationsApi();

try {
    final response = api.getAdminXenditWallet();
    print(response);
} on DioException catch (e) {
    print('Exception when calling AdminFinanceOperationsApi->getAdminXenditWallet: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**GetAdminXenditWallet200Response**](GetAdminXenditWallet200Response.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getFinanceKpis**
> FinanceKpiEnvelope getFinanceKpis(from, to)



finance.view. Recorded commission earnings, approved credits, verified allocated collections, confirmed fee refunds, pending and overdue commissions, and net platform earnings after fee VAT and platform processing costs. Earnings/credits, collections and refunds use their event dates; current debt uses statement issue dates. GMV stays separate. Monthly activity is bounded to the most recent 120 recorded periods. TEST origins are retained; this endpoint does not enable live payments.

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

final api = MateryalphApiClient().getAdminFinanceOperationsApi();
final Date from = 2013-10-20; // Date |
final Date to = 2013-10-20; // Date |

try {
    final response = api.getFinanceKpis(from, to);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AdminFinanceOperationsApi->getFinanceKpis: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **from** | **Date**|  | [optional]
 **to** | **Date**|  | [optional]

### Return type

[**FinanceKpiEnvelope**](FinanceKpiEnvelope.md)

### Authorization

[accessCookie](../README.md#accessCookie), [webCsrf](../README.md#webCsrf)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

