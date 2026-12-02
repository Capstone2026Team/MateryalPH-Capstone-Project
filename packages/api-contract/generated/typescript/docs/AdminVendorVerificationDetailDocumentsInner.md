
# AdminVendorVerificationDetailDocumentsInner

A current, non-superseded submitted evidence version may contain ocr_document_number, a nullable string up to 64 characters from the scan of that permit or registration document. With permission to view private evidence, ocr_fields holds labelled values from the version\'s linked scan, separately from Vendor entries. Scanned dates are suggestions to confirm against the document. ID numbers and TINs appear by ending only. Legacy evidence can omit extracted fields.

## Properties

Name | Type
------------ | -------------
`ocrFields` | [AdminVendorVerificationDetailDocumentsInnerOcrFields](AdminVendorVerificationDetailDocumentsInnerOcrFields.md)

## Example

```typescript
import type { AdminVendorVerificationDetailDocumentsInner } from '@materyalph/api-client-ts'

// TODO: Update the object below with actual values
const example = {
  "ocrFields": null,
} satisfies AdminVendorVerificationDetailDocumentsInner

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AdminVendorVerificationDetailDocumentsInner
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


