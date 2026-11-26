# materyalph_api_client.model.VendorProductAnalyticsSummariesItemsInner

## Load the model package
```dart
import 'package:materyalph_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**listingId** | **String** |  |
**views** | **int** |  |
**previousViews** | **int** |  |
**viewsChangePercent** | **num** |  | [optional]
**viewers** | **int** |  |
**orders** | **int** |  |
**conversion** | [**DashboardRate**](DashboardRate.md) |  |
**productRating** | [**ProductRatingSummary**](ProductRatingSummary.md) | All-time visible Product Quality average and count across variants, independent of the activity period and separate from store MQS. Null without reviews.view; an unrated product has a null average and zero count. | [optional]
**dailyViews** | **BuiltList&lt;int&gt;** |  |

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


