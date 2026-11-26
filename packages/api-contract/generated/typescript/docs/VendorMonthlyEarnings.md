
# VendorMonthlyEarnings


## Properties

Name | Type
------------ | -------------
`environment` | string
`currency` | string
`year` | number
`currentYear` | number
`earliestYear` | number
`annualEarningsCentavos` | number
`months` | [Array&lt;VendorMonthlyEarningsMonthsInner&gt;](VendorMonthlyEarningsMonthsInner.md)

## Example

```typescript
import type { VendorMonthlyEarnings } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "environment": null,
  "currency": null,
  "year": null,
  "currentYear": null,
  "earliestYear": null,
  "annualEarningsCentavos": null,
  "months": null,
} satisfies VendorMonthlyEarnings

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorMonthlyEarnings
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


