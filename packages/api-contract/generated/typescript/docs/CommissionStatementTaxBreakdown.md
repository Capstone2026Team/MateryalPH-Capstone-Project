
# CommissionStatementTaxBreakdown

Recorded platform service VAT after fee credits, summed from original PLATFORM_FEE postings and reversals. Independent of current tax configuration, Vendor materials VAT and payments. Null when historical posting evidence is incomplete. Non-VAT postings disclose zero VAT. The total includes VAT; no surcharge is added.

## Properties

Name | Type
------------ | -------------
`commissionExclusiveCentavos` | number
`vatCentavos` | number
`totalInclusiveCentavos` | number

## Example

```typescript
import type { CommissionStatementTaxBreakdown } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "commissionExclusiveCentavos": null,
  "vatCentavos": null,
  "totalInclusiveCentavos": null,
} satisfies CommissionStatementTaxBreakdown

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as CommissionStatementTaxBreakdown
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


