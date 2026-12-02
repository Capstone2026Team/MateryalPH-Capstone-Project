
# AdminCommissionBillingReport


## Properties

Name | Type
------------ | -------------
`year` | number
`months` | [Array&lt;AdminCommissionBillingMonth&gt;](AdminCommissionBillingMonth.md)
`refundsOwedCentavos` | number
`pendingCreditCount` | number

## Example

```typescript
import type { AdminCommissionBillingReport } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "year": null,
  "months": null,
  "refundsOwedCentavos": null,
  "pendingCreditCount": null,
} satisfies AdminCommissionBillingReport

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminCommissionBillingReport
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


