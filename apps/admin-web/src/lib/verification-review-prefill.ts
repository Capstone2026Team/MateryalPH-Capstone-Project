import { record, stringValue, type JsonRecord } from './admin-format'

export function reviewForVersion(document: JsonRecord, reviews: JsonRecord[]): JsonRecord | undefined {
  const versionId = stringValue(document.version_id ?? document.versionId)
  return versionId ? reviews.find(review => (review.business_document_version_id ?? review.businessDocumentVersionId) === versionId) : undefined
}

function calendarDate(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const date = new Date(value)
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value) ? value : ''
}

function fiveYearAnniversary(value: string): string {
  if (!calendarDate(value)) return ''
  const year = String(Number(value.slice(0, 4)) + 5).padStart(4, '0')
  return calendarDate(year + '-' + value.slice(5)) || calendarDate(year + '-02-28')
}

export function verificationReviewPrefill(document: JsonRecord | undefined, reviews: JsonRecord[]) {
  const evidence = document ?? {}
  const saved = reviewForVersion(evidence, reviews)
  const scan = record(evidence.ocr_fields ?? evidence.ocrFields)
  const requirement = evidence.requirement_key ?? evidence.requirementKey
  const type = evidence.document_type ?? evidence.documentType
  const isBir = requirement === 'bir_cor'
  const isDti = requirement === 'business_registration' && type === 'DTI_BUSINESS_NAME_REGISTRATION'
  const isPermit = requirement === 'lgu_permit'
  const savedDate = calendarDate(saved?.verified_expiration_date ?? saved?.verifiedExpirationDate)
  const savedKind = saved?.expiration_kind ?? saved?.expirationKind
  const scanDate = calendarDate(scan.expiration_date ?? scan.expirationDate)
  const issueDate = calendarDate(saved?.verified_issue_date ?? saved?.verifiedIssueDate) || calendarDate(scan.issue_date ?? scan.issueDate)
  const documentNumber = stringValue(saved?.verified_document_number ?? saved?.verifiedDocumentNumber)
    || stringValue(evidence.ocr_document_number ?? evidence.ocrDocumentNumber)
    || (isBir ? stringValue(scan.bir_cor_reference ?? scan.birCorReference) : '')
  const evidenceSource = stringValue(saved?.evidence_source ?? saved?.evidenceSource) || (evidence.file_id || evidence.fileId ? 'Submitted document' : '')

  function expiration(issue: string) {
    if (savedKind === 'NO_EXPIRATION') return { kind: 'NO_EXPIRATION', date: '', hint: 'From the last decision for this version.' }
    if (savedKind === 'DATE' && savedDate) return { kind: 'DATE', date: savedDate, hint: 'From the last decision for this version.' }
    if (isBir) return { kind: 'NO_EXPIRATION', date: '', hint: 'BIR Form 2303 has no periodic renewal. It is updated when registration details change.' }
    if (scanDate) return { kind: 'DATE', date: scanDate, hint: 'Read from the submitted document. Check it against the original.' }
    if (isDti) {
      const date = fiveYearAnniversary(issue)
      return { kind: date ? 'DATE' : 'UNVERIFIED', date, hint: date
        ? 'Suggested five-year DTI term. Check the validity period printed on the certificate.'
        : 'Enter the certificate issue date for a five-year suggestion, or use the printed validity period.' }
    }
    return { kind: 'UNVERIFIED', date: '', hint: isPermit
      ? 'Use the expiration printed on the permit. The renewal schedule depends on the issuing city or municipality.'
      : 'Check the submitted evidence for the applicable expiration.' }
  }

  return { documentNumber, evidenceSource, issueDate, expiration }
}
