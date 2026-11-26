
# CommissionBillingMonth

Current Philippine calendar month. Completed, unbilled commission after approved credits; no payment is due until the month closes and its bill is issued. Dispute-held fees are separate. Earlier unbilled months remain in summary.unbilled_centavos.

## Properties

Name | Type
------------ | -------------
`label` | string
`endsOn` | Date
`billsAt` | Date
`accruedCentavos` | number
`heldCentavos` | number

## Example

```typescript
import type { CommissionBillingMonth } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "label": null,
  "endsOn": null,
  "billsAt": null,
  "accruedCentavos": null,
  "heldCentavos": null,
} satisfies CommissionBillingMonth

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as CommissionBillingMonth
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


