import { extractVendorBusinessEvidence, extractVendorIdentity } from './onboarding-api'

export const governmentIdTypes = ['NATIONAL_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'UMID']

export type VerificationScan = { key: string; fileId: string; relatedFileId: string | undefined; idType: string | undefined; businessType: string }
export type VerificationScanResult = 'filled' | 'unreadable' | 'unavailable'
export type VerificationScanStatus = 'queued' | 'reading' | VerificationScanResult

export function verificationScanKey({ key, fileId, relatedFileId, idType, businessType }: VerificationScan) {
  return [key, fileId, relatedFileId, idType, businessType].join(':')
}

export function verificationFieldMatches(name: string, read: string, entered: string) {
  const number = ['identity_id_number', 'representative_id_number', 'tin', 'bir_cor_reference'].includes(name)
  const normalize = (value: string) => value.trim().normalize('NFD').replace(/\p{M}/gu, '').replace(/[‘’]/g, "'").toUpperCase().replace(number ? /[\s-]+/g : /\s+/g, number ? '' : ' ')
  const normalized = normalize(entered)
  return normalized !== '' && normalize(read) === normalized
}

export async function readVerificationDocument(scan: VerificationScan): Promise<{ status: VerificationScanResult; values: Record<string, string> }> {
  const { key, fileId, idType, businessType } = scan
  if (idType) {
    const result = await extractVendorIdentity(fileId, idType)
    const { firstName, middleName, surname, suffix, fullName, idNumber } = result.suggestions
    const values = key.startsWith('representative_identity')
      ? { representative_name: fullName, representative_id_number: idNumber }
      : { individual_first_name: firstName, individual_middle_name: middleName, individual_surname: surname, individual_suffix: suffix, identity_id_number: idNumber }
    return scanResult(result.status, values)
  }

  const result = await extractVendorBusinessEvidence(fileId)
  const { registeredName, tin, vatCategory, birCorReference } = result.suggestions
  const company = businessType !== 'SOLE_PROPRIETORSHIP'
  return scanResult(result.status, {
    company_registered_name: key === 'business_registration' && company ? registeredName : undefined,
    legal_business_name: key === 'business_registration' && company ? registeredName : undefined,
    tin: key === 'bir_cor' ? tin : undefined,
    vat_category: key === 'bir_cor' ? vatCategory : undefined,
    bir_cor_reference: key === 'bir_cor' ? birCorReference : undefined,
  })
}

function scanResult(status: string, values: Record<string, string | undefined>): { status: VerificationScanResult; values: Record<string, string> } {
  const usable = Object.fromEntries(Object.entries(values).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim())))
  return {
    status: status === 'UNAVAILABLE' ? 'unavailable' : status === 'EXTRACTED' ? 'filled' : 'unreadable',
    values: status === 'EXTRACTED' ? usable : {},
  }
}
