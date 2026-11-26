
# CommissionOrderTotals

Full current Philippine month assessment totals before pagination, using earned_at for completed fees and created_at (acceptance) for estimates and cancellations. Materials value sums the displayed original materials bases, including cancelled orders. Estimated commission excludes earned and cancelled fees. Final commission sums earned commission less approved reductions, including dispute-held amounts; it is not the amount currently payable.

## Properties

Name | Type
------------ | -------------
`materialsValueCentavos` | number
`estimatedCommissionCentavos` | number
`finalCommissionCentavos` | number

## Example

```typescript
import type { CommissionOrderTotals } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "materialsValueCentavos": null,
  "estimatedCommissionCentavos": null,
  "finalCommissionCentavos": null,
} satisfies CommissionOrderTotals

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as CommissionOrderTotals
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


