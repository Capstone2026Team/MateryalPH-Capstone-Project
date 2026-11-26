
# FinanceTransactionListEnvelope

Owner-only paginated transaction rows. PAYMENTS lists online attempts and physical obligations, filtered before pagination. Online gross_centavos and collected_centavos use order principal. refunded_centavos contains completed principal refunds, and net_collected_centavos is retained paid principal. Buyer processing fees are separate. Physical rows retain cash received, reimbursements and remaining obligation. A payment row never contains tax assessment, annual threshold or remittance fields. JSON, CSV and PDF use the same columns and authorization.

## Properties

Name | Type
------------ | -------------
`data` | Array&lt;{ [key: string]: any; }&gt;
`meta` | { [key: string]: any; }
`errors` | [Array&lt;ApiError&gt;](ApiError.md)

## Example

```typescript
import type { FinanceTransactionListEnvelope } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "data": null,
  "meta": null,
  "errors": null,
} satisfies FinanceTransactionListEnvelope

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as FinanceTransactionListEnvelope
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


