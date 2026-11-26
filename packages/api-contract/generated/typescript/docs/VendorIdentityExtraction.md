
# VendorIdentityExtraction


## Properties

Name | Type
------------ | -------------
`id` | string
`fileId` | string
`idType` | [GovernmentIdType](GovernmentIdType.md)
`source` | string
`provider` | string
`status` | string
`confidence` | number
`suggestions` | [VendorIdentitySuggestions](VendorIdentitySuggestions.md)

## Example

```typescript
import type { VendorIdentityExtraction } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "fileId": null,
  "idType": null,
  "source": null,
  "provider": null,
  "status": null,
  "confidence": null,
  "suggestions": null,
} satisfies VendorIdentityExtraction

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VendorIdentityExtraction
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


