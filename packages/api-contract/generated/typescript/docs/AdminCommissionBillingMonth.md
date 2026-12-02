
# AdminCommissionBillingMonth


## Properties

Name | Type
------------ | -------------
`month` | string
`billedCentavos` | number
`creditsCentavos` | number
`outstandingCentavos` | number
`overdueCentavos` | number
`collectedCentavos` | number
`refundedCentavos` | number

## Example

```typescript
import type { AdminCommissionBillingMonth } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "month": null,
  "billedCentavos": null,
  "creditsCentavos": null,
  "outstandingCentavos": null,
  "overdueCentavos": null,
  "collectedCentavos": null,
  "refundedCentavos": null,
} satisfies AdminCommissionBillingMonth

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminCommissionBillingMonth
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


