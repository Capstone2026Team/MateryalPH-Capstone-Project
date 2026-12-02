import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AdminVendorVerificationDetailPage } from './PhaseThreeAdminPages'

const api = vi.hoisted(() => ({
  getVendorVerificationCase: vi.fn(),
  decideVendorVerificationRequirement: vi.fn(),
  getAdminVendorEvidenceUrl: vi.fn(),
}))

vi.mock('../lib/vendor-verification-api', () => ({
  ...api,
  readableVerificationError: async () => 'Review failed',
  listVendorVerificationQueue: vi.fn(),
  restrictVendorActivation: vi.fn(),
  restoreVendorActivation: vi.fn(),
}))

vi.mock('@materyalph/web-ui', async importOriginal => {
  const actual = await importOriginal<typeof import('@materyalph/web-ui')>()
  return {
    ...actual,
    PortalShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
    PrivateEvidenceGallery: ({ items }: { items: { label: string; details?: React.ReactNode }[] }) => <div>{items.map(item => <section key={item.label} aria-label={item.label}>
      {item.details}<p>Inline preview: {item.label}</p>
    </section>)}</div>,
  }
})

const caseDetail = {
  organization: { id: 'case-1', store_name: 'Test Supply', registered_name: 'Test Supply Inc.', business_type: 'CORPORATION', store_email: 'store@example.test' },
  sections: { STORE_VERIFICATION: [
    { key: 'business_type', label: 'business_type', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 2 },
    { key: 'business_information', label: 'business_information', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 3 },
    { key: 'registered_business_address', label: 'Registered business address', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 8 },
    { key: 'identity_evidence', label: 'Government ID front', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 4 },
    { key: 'identity_back_evidence', label: 'Government ID back', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 5 },
    { key: 'bir_cor', label: 'BIR COR', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 6 },
  ] },
  legal_identity: { first_name: 'Juan', surname: 'Dela Cruz', id_type: 'DRIVERS_LICENSE', id_number_last4: '1234' },
  address: { formatted_address: 'Quezon City, Metro Manila', latitude: 14.65, longitude: 121.03 },
  documents: [
    { id: 'front', requirement_key: 'identity_evidence', file_id: 'front-file', version: 2, version_id: 'front-v2', scan_state: 'CLEAN', ocr_fields: { surname: 'DELA CRUZ', first_name: 'JUAN', id_number_last4: '1234' } },
    { id: 'back', requirement_key: 'identity_back_evidence', file_id: 'back-file', version: 1, scan_state: 'CLEAN' },
  ],
  readiness: { ready: false, blockers: [] },
  reviews: [],
}

async function renderCase() {
  // Settle the initial case request and default-selection effect before interacting.
  await act(async () => {
    render(<MemoryRouter initialEntries={['/vendor-verification/case-1']}><Routes><Route path="/vendor-verification/:organizationId" element={<AdminVendorVerificationDetailPage />} /></Routes></MemoryRouter>)
  })
}

describe('Admin verification case review', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('VITE_GOOGLE_MAPS_BROWSER_KEY', '')
    api.getVendorVerificationCase.mockResolvedValue(caseDetail)
    api.decideVendorVerificationRequirement.mockResolvedValue(caseDetail)
  })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  test('prefills the permit number and printed dates from the scan for review', async () => {
    api.getVendorVerificationCase.mockResolvedValue({
      ...caseDetail,
      sections: { STORE_VERIFICATION: [...caseDetail.sections.STORE_VERIFICATION,
        { key: 'lgu_permit', label: 'Business permit', level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 7 }],
      },
      documents: [...caseDetail.documents,
        { id: 'permit', requirement_key: 'lgu_permit', document_type: 'lgu_permit', file_id: 'permit-file', version: 1, scan_state: 'CLEAN', ocr_document_number: '00012345', ocr_fields: { issue_date: '2026-01-18', expiration_date: '2026-12-31' } }],
    })
    await renderCase()
    fireEvent.click(await screen.findByRole('button', { name: /Review .*permit/i }))
    expect(screen.getByText('00012345')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Copy Permit No.' })).toBeVisible()
    expect(screen.getByLabelText('Verified document number')).toHaveValue('00012345')
    expect(screen.getByLabelText('Evidence source')).toHaveValue('Submitted document')
    expect(screen.getByLabelText('Issue date')).toHaveValue('2026-01-18')
    expect(screen.getByLabelText('Expiration date', { exact: true })).toHaveValue('2026-12-31')
    expect(api.decideVendorVerificationRequirement).not.toHaveBeenCalled()
  })

  test('suggests a DTI expiration from issue date and a BIR registration without scheduled renewal', async () => {
    api.getVendorVerificationCase.mockResolvedValue({
      ...caseDetail,
      organization: { ...caseDetail.organization, business_type: 'SOLE_PROPRIETORSHIP' },
      sections: { STORE_VERIFICATION: [...caseDetail.sections.STORE_VERIFICATION,
        { key: 'business_registration', label: 'Business registration', level: 'REQUIRED', status: 'APPROVED', lock_version: 9 }],
      },
      documents: [...caseDetail.documents,
        { id: 'dti', requirement_key: 'business_registration', document_type: 'DTI_BUSINESS_NAME_REGISTRATION', file_id: 'dti-file', version: 1 },
        { id: 'bir', requirement_key: 'bir_cor', file_id: 'bir-file', ocr_fields: { bir_cor_reference: 'SAMPLE-2303' } },
      ],
    })
    await renderCase()
    const registration = screen.getByRole('button', { name: 'Review DTI Registration' })
    expect(registration).toHaveAccessibleDescription('Approved')
    expect(registration.querySelector('.lucide-circle-check')).toBeInTheDocument()
    fireEvent.click(registration)
    fireEvent.change(screen.getByLabelText('Issue date'), { target: { value: '2024-02-29' } })
    expect(screen.getByLabelText('Expiration date', { exact: true })).toHaveValue('2029-02-28')
    fireEvent.change(screen.getByLabelText('Expiration date', { exact: true }), { target: { value: '2029-03-01' } })
    expect(screen.getByLabelText('Expiration date', { exact: true })).toHaveValue('2029-03-01')
    fireEvent.click(screen.getByRole('button', { name: /Review BIR Certificate/ }))
    expect(screen.getByRole('combobox', { name: 'Expiration' })).toHaveValue('NO_EXPIRATION')
    expect(screen.getByLabelText('Verified document number')).toHaveValue('SAMPLE-2303')
  })

  test('reviews business information as one action and loads both ID files with identity values', async () => {
    vi.stubEnv('VITE_GOOGLE_MAPS_BROWSER_KEY', 'test-browser-key')
    const Marker = vi.fn(function () { return { setPosition: vi.fn() } })
    const Map = vi.fn(function () { return { setCenter: vi.fn() } })
    vi.stubGlobal('google', { maps: { Map, Marker, event: { addListener: () => ({ remove: vi.fn() }) } } })
    await renderCase()
    const list = await screen.findByRole('region', { name: 'Verification requirements' })
    expect(within(list).getByRole('button', { name: 'Review Government ID — Registered legal identity' })).toHaveAttribute('aria-current', 'true')
    expect(within(list).getAllByRole('button', { name: 'Review Business information' })).toHaveLength(1)
    expect(within(list).queryByRole('button', { name: /review business_type/i })).not.toBeInTheDocument()
    expect(within(list).queryByRole('button', { name: 'Review Registered business address' })).not.toBeInTheDocument()
    fireEvent.click(within(list).getByRole('button', { name: 'Review Business information' }))
    expect(within(list).getByRole('button', { name: 'Review Business information' })).toHaveAttribute('aria-current', 'true')
    const businessInformation = await screen.findByRole('region', { name: 'Business information' })
    expect(within(businessInformation).getByText('Registered business / legal name')).toBeVisible()
    expect(within(businessInformation).getByText('Test Supply Inc.')).toBeVisible()
    const address = within(businessInformation).getByRole('region', { name: 'Registered business address' })
    expect(within(address).getByText('Quezon City, Metro Manila')).toBeVisible()
    expect(within(address).getByText('14.65')).toBeVisible()
    expect(within(address).getByText('121.03')).toBeVisible()
    await waitFor(() => expect(within(address).getByLabelText('Registered business address map')).toBeVisible())
    expect(Marker).toHaveBeenCalledWith(expect.objectContaining({ position: { lat: 14.65, lng: 121.03 }, draggable: false }))
    expect(within(businessInformation).getByRole('heading', { name: 'Business information' })).toHaveFocus()
    fireEvent.click(within(list).getByRole('button', { name: 'Review Government ID — Registered legal identity' }))
    expect(within(list).getByRole('button', { name: 'Review Government ID — Registered legal identity' })).toHaveAttribute('aria-current', 'true')
    const legalIdentity = await screen.findByRole('region', { name: 'Government ID — Registered legal identity' })
    expect(within(legalIdentity).getByText('Juan Dela Cruz')).toBeVisible()
    const extracted = within(within(legalIdentity).getByRole('region', { name: 'Read from document' }))
    expect(extracted.getByText('DELA CRUZ')).toBeVisible()
    expect(extracted.getByText('ID number ending')).toBeVisible()
    expect(await within(legalIdentity).findByText('Inline preview: Government ID — Front / identity page')).toBeVisible()
    expect(await within(legalIdentity).findByText('Inline preview: Government ID — Back')).toBeVisible()
    expect(screen.getByLabelText('Verified document number')).toBeVisible()
  })

  test('locks business information until every other requirement is approved', async () => {
    await renderCase()
    const list = await screen.findByRole('region', { name: 'Verification requirements' })
    expect(await screen.findByText('Inline preview: Government ID — Back')).toBeVisible()
    fireEvent.click(within(list).getByRole('button', { name: 'Review Business information' }))
    expect(await screen.findByText(/decided after every other requirement is approved/)).toBeVisible()
    expect(screen.getByText(/BIR Certificate of Registration/, { selector: 'li' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Record requirement decision' })).toBeDisabled()
    expect(screen.getByLabelText('Decision')).toBeDisabled()
  })

  test('sends one version guarded business decision as the final acceptance', async () => {
    const approved = { ...caseDetail, sections: { STORE_VERIFICATION: caseDetail.sections.STORE_VERIFICATION.map(step => step.key.startsWith('business') || step.key === 'registered_business_address' ? step : { ...step, status: 'APPROVED' }) } }
    api.getVendorVerificationCase.mockResolvedValue(approved)
    await renderCase()
    await screen.findByRole('region', { name: 'Verification requirements' })
    expect(screen.queryByText(/decided after every other requirement is approved/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Record requirement decision' }))
    await waitFor(() => expect(api.decideVendorVerificationRequirement).toHaveBeenCalledWith('case-1', 'business_information_group', expect.objectContaining({
      decision: 'APPROVED', requirementVersions: { business_type: 2, business_information: 3, registered_business_address: 8 },
    })))
  })

  test('associates the last decision with the submitted document version', async () => {
    api.getVendorVerificationCase.mockResolvedValue({
      ...caseDetail,
      reviews: [
        { id: 'current-review', business_document_version_id: 'front-v2', decision: 'CHANGES_REQUIRED', verified_document_number: 'ID-VERIFIED', expiration_kind: 'DATE', verified_expiration_date: '2028-10-01', remarks: 'Confirm the issue date.' },
        { id: 'older-review', business_document_version_id: 'front-v1', decision: 'REJECTED', verified_document_number: 'ID-REPLACED', remarks: 'Earlier scan was cropped.' },
      ],
    })
    await renderCase()
    const front = within(screen.getByRole('region', { name: 'Government ID — Front / identity page' }))
    expect(front.getByText('Version 2 · File safety scan: Clean')).toBeVisible()
    expect(front.getByText('Last decision for this version · Changes Required')).toBeVisible()
    expect(front.getByText('Confirm the issue date.')).toBeInTheDocument()
    expect(front.queryByText('Earlier scan was cropped.')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Verified document number')).toHaveValue('ID-VERIFIED')
    expect(screen.getByLabelText('Expiration date', { exact: true })).toHaveValue('2028-10-01')
  })

  test('omits the date when the reviewer switches to no expiration', async () => {
    await renderCase()
    const expiration = screen.getByRole('combobox', { name: 'Expiration' })
    fireEvent.change(expiration, { target: { value: 'DATE' } })
    fireEvent.change(screen.getByLabelText('Expiration date', { exact: true }), { target: { value: '2027-01-31' } })
    fireEvent.change(expiration, { target: { value: 'NO_EXPIRATION' } })
    fireEvent.click(screen.getByRole('button', { name: 'Record requirement decision' }))
    await waitFor(() => expect(api.decideVendorVerificationRequirement).toHaveBeenCalledWith('case-1', 'legal_identity_id', expect.objectContaining({
      expirationKind: 'NO_EXPIRATION', verifiedExpirationDate: null,
    })))
  })
})
