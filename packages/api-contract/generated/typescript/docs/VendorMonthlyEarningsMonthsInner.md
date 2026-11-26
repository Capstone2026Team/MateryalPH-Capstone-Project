
# VendorMonthlyEarningsMonthsInner


## Properties

Name | Type
------------ | -------------
`month` | string
`earningsCentavos` | number
`onlineCollectionsCentavos` | number
`physicalCollectionsCentavos` | number
`paymentCount` | number

## Example

```typescript
import type { VendorMonthlyEarningsMonthsInner } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "month": null,
  "earningsCentavos": null,
  "onlineCollectionsCentavos": null,
  "physicalCollectionsCentavos": null,
  "paymentCount": null,
} satisfies VendorMonthlyEarningsMonthsInner

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorMonthlyEarningsMonthsInner
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


