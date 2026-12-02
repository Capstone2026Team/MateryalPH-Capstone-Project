export const individualIdEvidence = ['identity_evidence', 'identity_back_evidence'] as const
export const representativeIdEvidence = ['representative_identity', 'representative_identity_back'] as const
export const businessEvidence = [...individualIdEvidence, ...representativeIdEvidence, 'authority_to_act', 'bir_cor', 'business_registration', 'lgu_permit'] as const

const individualIdFields = ['individual_surname', 'individual_first_name', 'individual_middle_name', 'individual_suffix', 'identity_id_number']
const representativeIdFields = ['representative_name', 'representative_id_number']
const taxFields = ['tin', 'vat_category', 'bir_cor_reference', 'taxpayer_key', 'registration_category', 'fiscal_year_start_month']

export const businessFields = [
  'store_name', 'legal_business_name', 'company_registered_name', 'identity_id_type', 'representative_id_type',
  ...individualIdFields, ...representativeIdFields, ...taxFields,
  'representative_position', 'representative_email', 'representative_phone', 'representative_relationship',
  'representative_relationship_other', 'representative_same_as_owner', 'authority_evidence_source',
  'authority_evidence_version_id', 'authority_document_type', 'authority_document_date',
]

export function evidenceReset(key: string): { keys: readonly string[]; fields: readonly string[] } {
  if (individualIdEvidence.some(side => side === key)) return { keys: individualIdEvidence, fields: individualIdFields }
  if (representativeIdEvidence.some(side => side === key)) return { keys: representativeIdEvidence, fields: representativeIdFields }
  if (key === 'bir_cor') return { keys: [key], fields: taxFields }
  return { keys: [key], fields: [] }
}
