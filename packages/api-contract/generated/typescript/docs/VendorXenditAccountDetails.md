
# VendorXenditAccountDetails

Allowlisted metadata for this Owner\'s saved TEST account only. No credentials or raw provider payload. An unavailable lookup does not change the saved association. The full account ID is a provider identifier, not a login credential.

## Properties

Name | Type
------------ | -------------
`status` | string
`accountId` | string
`businessName` | string
`email` | string
`type` | string
`country` | string
`providerStatus` | string
`createdAt` | Date
`connectedAt` | Date
`verifiedAt` | Date

## Example

```typescript
import type { VendorXenditAccountDetails } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "status": null,
  "accountId": null,
  "businessName": null,
  "email": null,
  "type": null,
  "country": null,
  "providerStatus": null,
  "createdAt": null,
  "connectedAt": null,
  "verifiedAt": null,
} satisfies VendorXenditAccountDetails

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorXenditAccountDetails
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


