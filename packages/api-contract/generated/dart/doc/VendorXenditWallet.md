# materyalph_api_client.model.VendorXenditWallet

## Load the model package
```dart
import 'package:materyalph_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**environment** | **String** |  |
**currency** | **String** |  |
**balanceStatus** | **String** |  |
**balanceErrorCode** | **String** | Safe reason for an unavailable balance. Access denial does not revoke the existing sub-account connection. No provider payload or credential is returned. | [optional]
**balanceCentavos** | **int** | Current provider CASH balance; null unless AVAILABLE. |
**balanceCheckedAt** | [**DateTime**](DateTime.md) |  |
**recordedOnlineCollectionsCentavos** | **int** | All-time online principal collected in MateryalPH after completed principal refunds |
**accountSuffix** | **String** | Masked suffix of the associated sub-account. |
**accountDetails** | [**VendorXenditAccountDetails**](VendorXenditAccountDetails.md) |  | [optional]
**year** | **int** |  |
**currentYear** | **int** |  |
**earliestYear** | **int** |  |
**annualEarningsCentavos** | **int** | Sum of the twelve monthly net online principal amounts after completed principal refunds. Buyer-paid processing fees and separately billed commission are excluded. |
**months** | [**BuiltList&lt;VendorXenditWalletMonthsInner&gt;**](VendorXenditWalletMonthsInner.md) |  |

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


