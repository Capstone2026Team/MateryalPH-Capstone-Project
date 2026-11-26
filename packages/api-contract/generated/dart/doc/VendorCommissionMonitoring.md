# materyalph_api_client.model.VendorCommissionMonitoring

## Load the model package
```dart
import 'package:materyalph_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**termsAccepted** | **bool** | Current Owner acceptance and applicable authority approval for the effective versioned terms. |
**currentPolicy** | [**CommissionPolicy**](CommissionPolicy.md) |  | [optional]
**nextPolicy** | [**CommissionPolicy**](CommissionPolicy.md) |  | [optional]
**summary** | [**VendorCommissionSummary**](VendorCommissionSummary.md) |  |
**currentMonth** | [**CommissionBillingMonth**](CommissionBillingMonth.md) |  |
**assessmentTotals** | [**CommissionOrderTotals**](CommissionOrderTotals.md) |  |
**annualPayments** | [**CommissionPaymentPeriod**](CommissionPaymentPeriod.md) |  |
**monthlyPayments** | [**CommissionPaymentPeriod**](CommissionPaymentPeriod.md) |  |
**paymentHistory** | [**CommissionPaymentHistory**](CommissionPaymentHistory.md) |  |
**assessments** | [**BuiltList&lt;VendorCommissionAssessment&gt;**](VendorCommissionAssessment.md) | Current Philippine calendar month only |

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


