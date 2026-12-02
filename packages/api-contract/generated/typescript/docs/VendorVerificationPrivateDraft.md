
# VendorVerificationPrivateDraft


## Properties

Name | Type
------------ | -------------
`identityIdNumber` | string
`representativeIdNumber` | string
`tin` | string

## Example

```typescript
import type { VendorVerificationPrivateDraft } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "identityIdNumber": null,
  "representativeIdNumber": null,
  "tin": null,
} satisfies VendorVerificationPrivateDraft

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorVerificationPrivateDraft
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


