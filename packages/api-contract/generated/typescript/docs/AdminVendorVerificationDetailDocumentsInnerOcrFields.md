
# AdminVendorVerificationDetailDocumentsInnerOcrFields


## Properties

Name | Type
------------ | -------------
`surname` | string
`firstName` | string
`middleName` | string
`suffix` | string
`idNumberLast4` | string
`tinLast4` | string
`vatCategory` | string
`registeredName` | string
`birCorReference` | string
`issueDate` | Date
`expirationDate` | Date

## Example

```typescript
import type { AdminVendorVerificationDetailDocumentsInnerOcrFields } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "surname": null,
  "firstName": null,
  "middleName": null,
  "suffix": null,
  "idNumberLast4": null,
  "tinLast4": null,
  "vatCategory": null,
  "registeredName": null,
  "birCorReference": null,
  "issueDate": null,
  "expirationDate": null,
} satisfies AdminVendorVerificationDetailDocumentsInnerOcrFields

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminVendorVerificationDetailDocumentsInnerOcrFields
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


