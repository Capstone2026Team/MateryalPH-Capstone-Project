
# VendorXenditWallet


## Properties

Name | Type
------------ | -------------
`environment` | string
`currency` | string
`balanceStatus` | string
`balanceErrorCode` | string
`balanceCentavos` | number
`balanceCheckedAt` | Date
`recordedOnlineCollectionsCentavos` | number
`accountSuffix` | string
`accountDetails` | [VendorXenditAccountDetails](VendorXenditAccountDetails.md)
`year` | number
`currentYear` | number
`earliestYear` | number
`annualEarningsCentavos` | number
`months` | [Array&lt;VendorXenditWalletMonthsInner&gt;](VendorXenditWalletMonthsInner.md)

## Example

```typescript
import type { VendorXenditWallet } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "environment": null,
  "currency": null,
  "balanceStatus": null,
  "balanceErrorCode": null,
  "balanceCentavos": null,
  "balanceCheckedAt": null,
  "recordedOnlineCollectionsCentavos": null,
  "accountSuffix": null,
  "accountDetails": null,
  "year": null,
  "currentYear": null,
  "earliestYear": null,
  "annualEarningsCentavos": null,
  "months": null,
} satisfies VendorXenditWallet

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorXenditWallet
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


