# materyalph_api_client.model.VendorEarnings

## Load the model package
```dart
import 'package:materyalph_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**demo** | **bool** |  |
**environment** | **String** |  |
**notice** | **String** |  |
**commercialSalesCentavos** | **int** | Net sales, matching Vendor Dashboard net_sales_centavos and Admin net merchandise value: confirmed order value less completed principal refunds and confirmed cash reimbursements; cancelled and fully refunded sales contribute zero. Uses the first CONFIRMED timestamp, falling back to accepted_at then created_at for historical confirmed orders. Buyer processing fees are excluded. Product values plus delivery less breakdown.sales.refunds_centavos equal this total. |
**includedVatCentavos** | **int** |  |
**onlineCollectionsCentavos** | **int** | Verified online principal less confirmed refunded principal, attributed to the original payment date; fully refunded principal contributes zero. |
**onlineRefundsCentavos** | **int** | Confirmed online refunds, including their refunded Buyer fees, attributed to the original payment date. Pending and failed refunds do not reduce collections. |
**buyerProcessingFeesCentavos** | **int** |  |
**physicalCollectionsCentavos** | **int** |  |
**earnedCommissionCentavos** | **int** | Signed commission earnings less approved credits, by earned_at and approved_at respectively; shared with Admin Finance. Can be negative in a credit-only period. |
**estimatedCommissionCentavos** | **int** |  |
**unpaidStatementsCentavos** | **int** |  |
**breakdown** | [**VendorEarningsBreakdown**](VendorEarningsBreakdown.md) |  |
**products** | [**VendorEarningsProducts**](VendorEarningsProducts.md) |  |
**trend** | [**VendorEarningsTrend**](VendorEarningsTrend.md) |  |

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


