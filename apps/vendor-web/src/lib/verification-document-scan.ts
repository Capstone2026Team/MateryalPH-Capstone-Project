import { extractVendorBusinessEvidence, extractVendorIdentity } from './onboarding-api'

export const governmentIdTypes = ['NATIONAL_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'UMID']

export type VerificationScan = { key: string; fileId: string; idType: string | undefined; businessType: string }
export type VerificationScanStatus = 'reading' | 'filled' | 'unreadable' | 'unavailable'

export function verificationScanKey({ key, fileId, idType, businessType }: VerificationScan) {
  return [key, fileId, idType, key === 'business_registration' ? businessType : ''].join(':')
}

export async function readVerificationDocument(scan: VerificationScan): Promise<{ status: VerificationScanStatus; values: Record<string, string> }> {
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
  const { registeredName, registrationDate, tradeName, tin, vatCategory, birCorReference } = result.suggestions
  const company = businessType !== 'SOLE_PROPRIETORSHIP'
  return scanResult(result.status, {
    company_registered_name: company ? registeredName : undefined,
    legal_business_name: company ? registeredName : undefined,
    store_name: tradeName ?? (company ? undefined : registeredName),
    date_established: registrationDate,
    tin,
    vat_category: vatCategory,
    bir_cor_reference: birCorReference,
  })
}

function scanResult(status: string, values: Record<string, string | undefined>) {
  const usable = Object.fromEntries(Object.entries(values).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim())))
  return {
    status: (status === 'UNAVAILABLE' ? 'unavailable' : status === 'EXTRACTED' && Object.keys(usable).length ? 'filled' : 'unreadable') as VerificationScanStatus,
    values: usable,
  }
}
