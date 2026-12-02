import { DocumentUploadField } from '@materyalph/web-ui'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { VendorDashboardPage, VendorWelcomePage, VendorVerificationPage, VendorSetupPage, VendorStoreProfilePage } from './PhaseThreeVendorPages'
import { VendorEntryPage } from './VendorEntryPage'
import * as api from '../lib/onboarding-api'
import * as finance from '../lib/finance-api'
import { ResponseError } from '@materyalph/api-client-ts'
import { vendorLoginDestination } from '../lib/vendor-destination'

vi.mock('../lib/dashboard-api', async original => ({ ...await original<typeof import('../lib/dashboard-api')>(), getVendorDashboardInsights: vi.fn(async () => (await import('../test/dashboard-insights-fixture')).vendorInsightsFixture()) }))
vi.mock('../lib/finance-api', async original => ({ ...await original<typeof import('../lib/finance-api')>(), getFinanceOverview: vi.fn(), updatePhysicalPayments: vi.fn() }))
vi.mock('../lib/onboarding-api', async original => ({ ...await original<typeof import('../lib/onboarding-api')>(), getVendorOnboarding: vi.fn(), resolveAddressPin: vi.fn(), resolveAddressSelection: vi.fn(), previewVendorRequirements: vi.fn(), dismissVendorWelcome: vi.fn(), saveVendorVerificationDraft: vi.fn(), saveVendorSetupDraft: vi.fn(), submitVendorVerification: vi.fn(), completeVendorSetup: vi.fn(), getVendorPrivateFileUrl: vi.fn(), uploadVendorMedia: vi.fn(), removeVendorMedia: vi.fn(), uploadVendorDocument: vi.fn(), extractVendorIdentity: vi.fn(), extractVendorBusinessEvidence: vi.fn(), removePendingVendorDocument: vi.fn(), requestStoreEmailVerification: vi.fn(), confirmStoreEmailVerification: vi.fn() }))
let snapshot: api.VendorOnboardingSnapshot
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(api.previewVendorRequirements).mockResolvedValue({})
  snapshot = { stepCompletion: [], lockVersion: 1, requirements: [], drafts: [], organization: { store_name: 'Test Supply', lock_version: 1 }, welcomeRequired: false, permissions: ['vendor.onboarding.manage', 'vendor.onboarding.submit'], verification: { privacy_notice: { version: 2, content: 'Sample Privacy Notice for this test.' }, status: 'NOT_STARTED' }, setup: { status: 'NOT_STARTED' }, activation: { status: 'NOT_READY', marketplaceDiscoverabilityStatus: 'NOT_DISCOVERABLE', readiness: { ready: false, blockers: [], status: 'NOT_READY', ruleVersion: 'phase3a.v1' } }, sections: {} }
  vi.mocked(api.extractVendorBusinessEvidence).mockImplementation(async fileId => ({
    fileId, requirementKey: 'business_registration', status: 'FAILED', confidence: null, suggestions: {},
  }))
  vi.mocked(api.getVendorOnboarding).mockImplementation(async () => snapshot)
  vi.mocked(api.dismissVendorWelcome).mockImplementation(async () => { snapshot = { ...snapshot, welcomeRequired: false }; return snapshot })
  vi.mocked(api.saveVendorVerificationDraft).mockImplementation(async () => snapshot)
  vi.mocked(api.removePendingVendorDocument).mockImplementation(async () => snapshot)
  vi.mocked(api.saveVendorSetupDraft).mockImplementation(async () => snapshot)
  vi.mocked(api.submitVendorVerification).mockImplementation(async () => snapshot)
  vi.mocked(api.completeVendorSetup).mockImplementation(async () => snapshot)
  vi.mocked(api.getVendorPrivateFileUrl).mockImplementation(async fileId => ({ url: `https://example.test/private/${fileId}`, expiresAt: new Date() }))
  vi.mocked(finance.getFinanceOverview).mockResolvedValue({ demoLabel: 'DEMO', xenditConnection: {}, commissionTerms: {}, onlineChannels: {}, physicalPayments: { cod_enabled: false, in_store_enabled: false, lock_version: 4 }, refundCapability: {}, statements: {}, notices: [] })
  vi.mocked(finance.updatePhysicalPayments).mockImplementation(async (lockVersion, codEnabled, inStoreEnabled) => ({ lockVersion: lockVersion + 1, codEnabled, inStoreEnabled }))
})
function reviewedDocuments(...keys: string[]) {
  snapshot.verification = { ...snapshot.verification, documents: keys.map(key => ({
    requirement_key: key, status: 'CHANGES_REQUIRED', file_id: `reviewed-${key}`, original_name: `${key}.png`, version: 1,
  })) }
}
function open(path: string) {
  const router = createMemoryRouter(createRoutesFromElements(<Route><Route path="/login" element={<h1>Vendor sign in</h1>} /><Route path="/entry" element={<VendorEntryPage />} /><Route path="/welcome" element={<VendorWelcomePage />} /><Route path="/dashboard" element={<VendorDashboardPage />} /><Route path="/onboarding/verification" element={<VendorVerificationPage />} /><Route path="/onboarding/setup" element={<VendorSetupPage />} /><Route path="/store-profile" element={<VendorStoreProfilePage />} /><Route path="/vehicles" element={<h1>Vehicles Management</h1>} /><Route path="/settings" element={<h1>Personal account settings</h1>} /></Route>), { initialEntries: [path] })
  return { ...render(<RouterProvider router={router} />), router }
}

test.each([
  { permissions: ['vendor.onboarding.manage', 'scores.view_store', 'catalog.manage', 'materials_analytics.view_competitors', 'portal.reviews'], scores: true, products: true, reviews: true },
  { permissions: ['catalog.manage', 'portal.products'], scores: false, products: true, reviews: false },
  { permissions: ['portal.orders', 'portal.performance', 'materials_analytics.view_competitors'], scores: false, products: false, reviews: false },
  { permissions: ['portal.reviews'], scores: false, products: false, reviews: true },
])('Vendor analytics navigation follows score, product and review grants: $scores / $products / $reviews', async ({ permissions, scores, products, reviews }) => {
  snapshot.permissions = permissions
  snapshot.activation.status = 'ACTIVE'
  open('/dashboard')
  const navigation = within(await screen.findByLabelText('VENDOR PORTAL navigation'))
  expect(Boolean(navigation.queryByRole('link', { name: 'Store Performance' }))).toBe(scores)
  const productLink = navigation.queryByRole('link', { name: 'Product Analytics' })
  expect(Boolean(productLink)).toBe(products)
  if (productLink) expect(productLink).toHaveAttribute('href', '/analytics/products')
  const reviewLink = navigation.queryByRole('link', { name: 'Ratings & Reviews' })
  expect(Boolean(reviewLink)).toBe(reviews)
  if (reviewLink) {
    expect(reviewLink).toHaveAttribute('href', '/reviews')
    const section = reviewLink.closest('section')!
    expect(within(section).getByText('Analytics', { exact: true })).toBeInTheDocument()
    expect(within(section).getAllByRole('link').map(item => item.textContent)).toEqual([
      ...(scores ? ['Store Performance'] : []), ...(products ? ['Product Analytics'] : []), 'Ratings & Reviews',
    ])
  }
  expect(navigation.queryByText('Materials Analytics')).not.toBeInTheDocument()
})

test('onboarding is standalone without dashboard navigation', async () => {
  open('/onboarding/verification')
  expect(await screen.findByRole('heading', { name: 'Store Verification', level: 1 })).toBeVisible()
  expect(screen.queryByLabelText('VENDOR PORTAL navigation')).not.toBeInTheDocument()
})

test.each(['new draft', 'saved uploads mode'])('business identity and contacts are visible by default for %s', async mode => {
  snapshot.organization = { ...snapshot.organization, store_name: '' }
  snapshot.verification = { ...snapshot.verification, form_state: mode === 'saved uploads mode' ? { document_review_mode: ['UPLOADS'] } : {} }
  open('/onboarding/verification')
  expect(await screen.findByRole('region', { name: 'Store contact information' })).toBeVisible()
  const identity = screen.getByRole('group', { name: 'Business identity' })
  expect(identity).toBeVisible()
  expect(within(identity).getByRole('textbox', { name: 'Public Store Name' })).toHaveValue('')
  expect(screen.getByRole('textbox', { name: 'Store email' })).toBeVisible()
  expect(screen.getByRole('textbox', { name: 'Store phone' })).toBeVisible()
  expect(api.extractVendorBusinessEvidence).not.toHaveBeenCalled()
})

test('one Store Email field handles change, verification and draft saves', async () => {
  snapshot.organization = { ...snapshot.organization, store_email: 'verified@example.test', store_email_verified: true }
  vi.mocked(api.requestStoreEmailVerification).mockResolvedValue({ sent: true, expires_at: '2026-09-21T08:00:00Z' })
  vi.mocked(api.confirmStoreEmailVerification).mockImplementation(async ({ email }) => {
    snapshot = { ...snapshot, organization: { ...snapshot.organization, store_email: email, store_email_verified: true, lock_version: 2 } }
    return snapshot
  })
  open('/onboarding/verification')
  const email = await screen.findByRole('textbox', { name: 'Store email' })
  expect(screen.queryByText('Primary Business Contact')).not.toBeInTheDocument()
  const contacts = screen.getByRole('region', { name: 'Store contact information' })
  expect(email).toHaveAttribute('readonly')
  expect(screen.queryByLabelText('Email to verify')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Send Code' })).not.toBeInTheDocument()
  expect(within(contacts).getByText('Verified', { exact: true })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Change' }))
  expect(email).not.toHaveAttribute('readonly')
  expect(email).toHaveFocus()
  fireEvent.change(email, { target: { value: 'replacement@example.test' } })
  expect(within(contacts).queryByText('Verified', { exact: true })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Send Code' }))
  await screen.findByRole('textbox', { name: 'Six-digit code' })
  expect(api.requestStoreEmailVerification).toHaveBeenCalledWith('replacement@example.test')
  fireEvent.change(screen.getByRole('textbox', { name: 'Six-digit code' }), { target: { value: '123456' } })
  fireEvent.click(screen.getByRole('button', { name: 'Confirm email' }))
  await waitFor(() => expect(email).toHaveAttribute('readonly'))
  expect(api.confirmStoreEmailVerification).toHaveBeenCalledWith({ email: 'replacement@example.test', code: '123456' })
  expect(within(contacts).getByText('Verified', { exact: true })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Change' })).toBeVisible()
  expect(screen.queryByRole('textbox', { name: 'Six-digit code' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('replacement@example.test'), lockVersion: 2 })))
  fireEvent.click(screen.getByRole('button', { name: 'Change' }))
  fireEvent.change(email, { target: { value: 'another@example.test' } })
  expect(within(contacts).queryByText('Verified', { exact: true })).not.toBeInTheDocument()
})

test('pending replacements never inherit verification and changing the email clears its code challenge', async () => {
  snapshot.organization = { ...snapshot.organization, store_email: 'verified@example.test', store_email_verified: true, pending_store_email: 'pending@example.test' }
  vi.mocked(api.requestStoreEmailVerification).mockResolvedValue({ sent: true })
  open('/onboarding/verification')
  const email = await screen.findByRole('textbox', { name: 'Store email' })
  expect(email).toHaveValue('verified@example.test')
  expect(email).toHaveAttribute('readonly')
  expect(screen.getByText('Verified', { exact: true })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Change' }))
  fireEvent.change(email, { target: { value: 'pending@example.test' } })
  expect(screen.queryByText('Verified', { exact: true })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Send Code' }))
  await screen.findByRole('textbox', { name: 'Six-digit code' })
  fireEvent.change(email, { target: { value: 'different@example.test' } })
  expect(screen.queryByRole('textbox', { name: 'Six-digit code' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Confirm email' })).not.toBeInTheDocument()
  expect(api.confirmStoreEmailVerification).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('different@example.test') })))
})

test('failed code requests and confirmations leave the replacement unverified and recoverable', async () => {
  snapshot.organization = { ...snapshot.organization, store_email: 'verified@example.test', store_email_verified: true }
  vi.mocked(api.requestStoreEmailVerification).mockRejectedValueOnce(new TypeError('Network unavailable')).mockResolvedValue({ sent: true })
  vi.mocked(api.confirmStoreEmailVerification).mockRejectedValueOnce(new TypeError('Invalid or expired code'))
  open('/onboarding/verification')
  const email = await screen.findByRole('textbox', { name: 'Store email' })
  fireEvent.click(screen.getByRole('button', { name: 'Change' }))
  fireEvent.change(email, { target: { value: 'replacement@example.test' } })
  fireEvent.click(screen.getByRole('button', { name: 'Send Code' }))
  await screen.findByRole('alert')
  expect(screen.queryByRole('textbox', { name: 'Six-digit code' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Send Code' }))
  fireEvent.change(await screen.findByRole('textbox', { name: 'Six-digit code' }), { target: { value: '123456' } })
  fireEvent.click(screen.getByRole('button', { name: 'Confirm email' }))
  await screen.findByRole('alert')
  expect(email).not.toHaveAttribute('readonly')
  expect(email).toHaveValue('replacement@example.test')
  expect(screen.queryByText('Verified', { exact: true })).not.toBeInTheDocument()
  expect(snapshot.organization.store_email).toBe('verified@example.test')
  expect(screen.getByRole('button', { name: 'Send Code' })).toBeEnabled()
})

test('activated dashboard changes sections without showing onboarding forms', async () => {
  snapshot.activation.status = 'ACTIVE'
  open('/dashboard')
  fireEvent.click(await screen.findByRole('tab', { name: 'Traffic & Volume' }))
  expect(await screen.findByRole('region', { name: 'Order mix' })).toBeVisible()
  expect(screen.queryByText('Quality summary')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Save verification draft' })).not.toBeInTheDocument()
})
test('first login persists Continue then permits later login to resume onboarding', async () => {
  snapshot.welcomeRequired = true
  open('/entry')
  fireEvent.click(await screen.findByRole('button', { name: 'Continue' }))
  await waitFor(() => expect(api.dismissVendorWelcome).toHaveBeenCalledOnce())
  expect(await screen.findByRole('heading', { level: 1, name: 'Store Verification' })).toBeVisible()
  expect(vendorLoginDestination(snapshot)).toBe('/onboarding/verification')
})

test('welcome failures stay inline and Continue remains recoverable', async () => {
  snapshot.welcomeRequired = true
  vi.mocked(api.dismissVendorWelcome).mockRejectedValueOnce(new TypeError('Connection interrupted'))
  open('/welcome')
  fireEvent.click(await screen.findByRole('button', { name: 'Continue' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Connection interrupted')
  expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  await screen.findByRole('heading', { name: 'Store Verification', level: 1 })
})

test('Continue later saves an unfinished verification draft before opening Store Setup', async () => {
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Unfinished Supply' } })
  fireEvent.click(screen.getByRole('button', { name: 'Continue later to Store Setup' }))
  await screen.findByRole('heading', { name: 'Store Setup', level: 1 })
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledOnce()
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('Unfinished Supply') }))
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('browser Back waits for an in-flight save and Forward restores the saved setup', async () => {
  let finish!: (value: api.VendorOnboardingSnapshot) => void
  vi.mocked(api.saveVendorSetupDraft).mockImplementation(() => new Promise(resolve => { finish = resolve }))
  const { router } = open('/dashboard')
  await screen.findByText('Limited-Access Vendor Dashboard')
  await act(async () => { await router.navigate('/onboarding/setup') })
  fireEvent.change(await screen.findByRole('textbox', { name: 'Store description' }), { target: { value: 'Saved across browser history' } })
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledOnce())
  await act(async () => { await router.navigate(-1) })
  expect(screen.getByRole('textbox', { name: 'Store description' })).toHaveValue('Saved across browser history')
  snapshot = { ...snapshot, setup: { ...snapshot.setup, profile: { public_store_name: 'Test Supply', description: 'Saved across browser history' } } }
  await act(async () => finish(snapshot))
  await screen.findByText('Limited-Access Vendor Dashboard')
  expect(api.saveVendorSetupDraft).toHaveBeenCalledOnce()
  await act(async () => { await router.navigate(1) })
  expect(await screen.findByRole('textbox', { name: 'Store description' })).toHaveValue('Saved across browser history')
})

test('failed browser navigation retains input and a retry preserves the destination fragment', async () => {
  vi.mocked(api.saveVendorVerificationDraft).mockRejectedValueOnce(new TypeError('Save unavailable'))
  const { router } = open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Retained draft' } })
  await act(async () => { await router.navigate('/settings#Agreements') })
  await screen.findByRole('alert')
  expect(screen.getByRole('textbox', { name: 'Public Store Name' })).toHaveValue('Retained draft')
  expect(router.state.location.pathname).toBe('/onboarding/verification')
  fireEvent.click(screen.getByRole('button', { name: 'Retry save' }))
  await screen.findByText('Progress saved. Your information has not been submitted for review.')
  await act(async () => { await router.navigate('/settings#Agreements') })
  await screen.findByRole('heading', { name: 'Personal account settings' })
  expect(router.state.location.hash).toBe('#Agreements')
})

test('session expiry leaves protected onboarding without attempting a draft write', async () => {
  const { router } = open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Unsaved private session' } })
  await act(async () => { await router.navigate('/login') })
  await screen.findByRole('heading', { name: 'Vendor sign in' })
  expect(api.saveVendorVerificationDraft).not.toHaveBeenCalled()
  expect(screen.queryByRole('textbox', { name: 'Public Store Name' })).not.toBeInTheDocument()
})

test.each(['CHANGES_REQUIRED', 'REJECTED', 'EXPIRED'] as const)('verification resumes at the %s requirement', async status => {
  snapshot.verification = { ...snapshot.verification, status }
  snapshot.sections.STORE_VERIFICATION = { key: 'STORE_VERIFICATION', label: 'Store Verification', status, complete: 1, total: 2, progress: { complete: 1, total: 2 }, steps: [
    { id: 'business', key: 'business_information', label: 'Business information', level: 'REQUIRED', status: 'APPROVED', lockVersion: 1 },
    { id: 'address', key: 'registered_business_address', label: 'Registered business address', level: 'REQUIRED', status, reason: 'Correct your registered location.', lockVersion: 1 },
  ] }
  open('/onboarding/verification')
  expect(await screen.findByRole('heading', { name: 'Find your business' })).toBeVisible()
  expect(screen.getByRole('button', { name: /Registered Business Address/ })).toHaveAttribute('aria-current', 'step')
  expect(screen.getByText(/Review the correction reasons/)).toBeVisible()
})

test.each([['S4', 'Fulfillment Configuration'], ['S5', 'Store Operation'], ['S6', 'Review and Complete']])('existing setup link %s opens %s', async (key, title) => {
  open(`/onboarding/setup?step=${key}`)
  expect(await screen.findByRole('heading', { name: title })).toBeVisible()
  expect(screen.queryByRole('button', { name: /Team Accounts/ })).not.toBeInTheDocument()
})
test('Finish Later saves each standalone onboarding form before returning to limited dashboard', async () => {
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Edited Supply' } })
  fireEvent.click(await screen.findByRole('button', { name: 'Finish Later' }))
  expect(await screen.findByText('Limited-Access Vendor Dashboard')).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Continue Store Setup' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Store Setup' })).toBeVisible()
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  expect(await screen.findByText('Limited-Access Vendor Dashboard')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
})
test('Store Profile is separate and logo returns to the authenticated dashboard', async () => {
  snapshot.activation.status = 'ACTIVE'
  open('/dashboard')
  fireEvent.click(await screen.findByRole('link', { name: 'Store Profile' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Test Supply' })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: /MateryalPH VENDOR PORTAL/ }))
  expect(await screen.findByRole('heading', { name: 'Welcome back', level: 1 })).toBeVisible()
  expect(screen.queryByText('Personal account settings')).not.toBeInTheDocument()
})

test('leaving unchanged verification sends no draft mutation or redundant snapshot read', async () => {
  open('/onboarding/verification')
  await screen.findByRole('heading', { name: 'Store Verification', level: 1 })
  fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }))
  await screen.findByText('Limited-Access Vendor Dashboard')
  expect(api.saveVendorVerificationDraft).not.toHaveBeenCalled()
  expect(api.getVendorOnboarding).toHaveBeenCalledTimes(2)
  for (let visit = 0; visit < 8; visit++) {
    fireEvent.click(screen.getByRole('link', { name: 'Continue Store Verification / Review requirements' }))
    await screen.findByRole('heading', { name: 'Store Verification', level: 1 })
    fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }))
    await screen.findByText('Limited-Access Vendor Dashboard')
  }
  expect(api.saveVendorVerificationDraft).not.toHaveBeenCalled()
  expect(api.getVendorOnboarding).toHaveBeenCalledTimes(18)
})

test('a saved blank setup name stays blank on resume and other fields remain editable', async () => {
  snapshot.setup = { ...snapshot.setup, profile: { public_store_name: '', description: 'Saved draft description' } }
  open('/onboarding/setup')
  expect(await screen.findByRole('textbox', { name: 'Public store name' })).toHaveValue('')
  expect(screen.getByRole('textbox', { name: 'Store description' })).toHaveValue('Saved draft description')
  fireEvent.change(screen.getByRole('textbox', { name: 'Store description' }), { target: { value: 'Another unfinished description' } })
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await screen.findByText('Limited-Access Vendor Dashboard')
  expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ publicStoreName: '', description: 'Another unfinished description' }))
})

test('Vendor sidebar uses the uploaded store logo and falls back to initials if it fails', async () => {
  snapshot.setup = { ...snapshot.setup, media: [{ id: 'logo-media', kind: 'LOGO', file_id: 'logo-file', status: 'READY' }] }
  open('/dashboard')
  const footer = await screen.findByRole('group', { name: /Account profile:/ })
  await waitFor(() => expect(footer.querySelector('.portal-footer-avatar img')).toHaveAttribute('src', 'https://example.test/private/logo-file'))
  expect(api.getVendorPrivateFileUrl).toHaveBeenCalledWith('logo-file')
  fireEvent.error(footer.querySelector('.portal-footer-avatar img')!)
  expect(footer.querySelector('.portal-footer-avatar')).toHaveTextContent('TS')
})
test('pending review with complete setup and activated stores have distinct dashboard states', () => {
  snapshot.setup.status = 'COMPLETED'
  snapshot.verification.status = 'PENDING_VERIFICATION'
  expect(vendorLoginDestination(snapshot)).toBe('/dashboard')
  snapshot.activation.status = 'ACTIVE'
  expect(vendorLoginDestination(snapshot)).toBe('/dashboard')
})
test('staff see only the minimal Store Profile', async () => {
  snapshot.permissions = []
  open('/store-profile')
  expect(await screen.findByText(/Protected business and ownership details/)).toBeVisible()
})

test('employee dashboard hides Owner finance, onboarding controls and unrelated navigation', async () => {
  snapshot.permissions = ['catalog.manage', 'inventory.manage', 'portal.orders', 'portal.products', 'portal.notifications']
  open('/dashboard')
  expect(await screen.findByRole('heading', { name: 'Your team dashboard' })).toBeVisible()
  expect(screen.getByText(/Your store must complete onboarding and verification/)).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Continue Store Setup' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Wallet' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Team Accounts' })).not.toBeInTheDocument()
  expect(screen.queryByText('Sales & Revenue')).not.toBeInTheDocument()
})

test('active Inventory Staff enter their focused workspace while the Owner retains the full dashboard', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.permissions = ['catalog.manage', 'inventory.manage', 'inventory.view', 'portal.orders', 'portal.products', 'portal.notifications']
  const employee = open('/dashboard')
  expect(await screen.findByRole('heading', { name: 'Your inventory dashboard' })).toBeVisible()
  expect(await screen.findByText('In stock')).toBeVisible()
  expect(screen.queryByRole('tab', { name: 'Performance' })).not.toBeInTheDocument()
  expect(screen.queryByText('Store-wide order trends')).not.toBeInTheDocument()
  employee.unmount()
  snapshot.permissions = ['vendor.onboarding.submit', 'vendor.onboarding.manage']
  open('/dashboard')
  expect(await screen.findByRole('heading', { name: 'Welcome back', level: 1 })).toBeVisible()
  expect(await screen.findByRole('tab', { name: 'Overview' })).toBeVisible()
  expect(screen.queryByRole('tab', { name: 'Performance' })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Sales & Revenue' })).not.toBeInTheDocument()
})

test('an unavailable API keeps entry recoverable instead of routing to login', async () => {
  vi.mocked(api.getVendorOnboarding).mockRejectedValueOnce(new TypeError('Network unavailable'))
  open('/entry')
  fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Store Verification' })).toBeVisible()
})

test('Finish Later does not leave the form when saving fails', async () => {
  vi.mocked(api.saveVendorVerificationDraft).mockRejectedValueOnce(new TypeError('Network unavailable'))
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Edited Supply' } })
  fireEvent.click(await screen.findByRole('button', { name: 'Finish Later' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalledOnce())
  expect(await screen.findByRole('alert')).toBeVisible()
  expect(screen.getByRole('heading', { level: 1, name: 'Store Verification' })).toBeVisible()
  expect(screen.queryByRole('heading', { level: 1, name: 'Store Setup' })).not.toBeInTheDocument()
})


test('limited dashboard retains both workstreams without extra next-step content', async () => {
  open('/dashboard')
  expect(await screen.findByText('Limited-Access Vendor Dashboard')).toBeVisible()
  expect(screen.getByRole('link', { name: /Continue Store Verification/ })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Continue Store Setup' })).toBeVisible()
  expect(screen.queryByText('Activation gate')).not.toBeInTheDocument()
  expect(screen.queryByText('Activation still needs attention.')).not.toBeInTheDocument()
  expect(screen.queryByText('No activation blockers are currently reported.')).not.toBeInTheDocument()
  for (const label of ['What happens next', 'Keep both tracks moving.', 'Invite fixed-role teammates']) expect(screen.queryByText(label)).not.toBeInTheDocument()
  expect(document.querySelector('aside details')).toBeNull()
  expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
})

test.each(['NOT_READY', 'READY', 'RESTRICTED', 'SUSPENDED'] as const)('Store Profile is unavailable from the limited dashboard (%s)', async status => {
  snapshot.activation.status = status
  const { router } = open('/dashboard')

  const profile = await screen.findByRole('link', { name: 'Store Profile, unavailable' })
  expect(profile).toHaveAttribute('aria-disabled', 'true')
  expect(profile).not.toHaveAttribute('href')
  fireEvent.click(profile)
  fireEvent.keyDown(profile, { key: 'Enter' })
  expect(router.state.location.pathname).toBe('/dashboard')
})

test.each([
  { status: 'NOT_READY', unavailable: true },
  { status: 'READY', unavailable: true },
  { status: 'ACTIVE', unavailable: false },
  { status: 'RESTRICTED', unavailable: false },
  { status: 'SUSPENDED', unavailable: false },
])('dashboard Orders and Messages follow Store Activation ($status)', async ({ status, unavailable }) => {
  snapshot.activation.status = status
  snapshot.permissions.push('portal.orders', 'portal.messages')
  const { router } = open('/dashboard')

  for (const [label, href] of [['Orders', '/orders'], ['Messages', '/messages']] as const) {
    const item = await screen.findByRole('link', { name: unavailable ? `${label}, unavailable` : label })
    if (unavailable) {
      expect(item).toHaveAttribute('aria-disabled', 'true')
      expect(item).not.toHaveAttribute('href')
      fireEvent.click(item)
      fireEvent.keyDown(item, { key: 'Enter' })
      expect(router.state.location.pathname).toBe('/dashboard')
    } else {
      expect(item).toHaveAttribute('href', href)
    }
  }
})

test('completed checklists retain the final setup action without a duplicate activation panel', async () => {
  const verificationSteps = ['business_information', 'identity_evidence', 'bir_cor', 'business_registration', 'lgu_permit'].map(key => ({ id: key, key, label: key.replaceAll('_', ' '), level: 'REQUIRED' as const, status: 'APPROVED' as const, lockVersion: 1 }))
  const setupSteps = ['public_store_profile', 'bulk_capability', 'fulfillment_method', 'payment_connection', 'store_operation'].map(key => ({ id: key, key, label: key.replaceAll('_', ' '), level: 'REQUIRED' as const, status: 'COMPLETED' as const, lockVersion: 1 }))
  snapshot.sections = {
    STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'COMPLETE', complete: 5, total: 5, progress: { complete: 5, total: 5 }, steps: verificationSteps },
    STORE_SETUP: { key: 'STORE_SETUP', label: 'Store Setup', status: 'COMPLETE', complete: 5, total: 5, progress: { complete: 5, total: 5 }, steps: setupSteps },
  }
  snapshot.verification = { ...snapshot.verification, status: 'APPROVED' }
  snapshot.setup = { ...snapshot.setup, status: 'IN_PROGRESS' }
  snapshot.activation = { ...snapshot.activation, readiness: { ready: false, status: 'NOT_READY', ruleVersion: 'phase3a.v1', blockers: [{ key: 'store_setup', condition: 6, reason: 'Complete Store Setup.' }] } }
  open('/dashboard')
  expect(await screen.findAllByText('5 of 5 checklist items complete.')).toHaveLength(2)
  const verification = within(screen.getByRole('region', { name: 'Store Verification' }))
  const setup = within(screen.getByRole('region', { name: 'Store Setup' }))
  expect(verification.getByText('Review status:')).toHaveTextContent('Approved')
  expect(setup.getByText('Setup status:')).toHaveTextContent('In Progress')
  expect(verification.getByRole('progressbar', { name: 'Store Verification checklist progress' })).toHaveAttribute('aria-valuenow', '100')
  expect(setup.getByRole('progressbar', { name: 'Store Setup checklist progress' })).toHaveAttribute('aria-valuenow', '100')
  expect(setup.getByRole('link', { name: 'Complete Store Setup' })).toHaveAttribute('href', '/onboarding/setup')
  expect(screen.queryByRole('region', { name: 'Store activation requirements' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Request Store Activation' })).not.toBeInTheDocument()
})

test('unverified Owner email has no duplicate verification action on the limited dashboard', async () => {
  snapshot.activation = { ...snapshot.activation, readiness: { ready: false, status: 'NOT_READY', ruleVersion: 'phase3a.v1', blockers: [{ key: 'owner_email_verification', condition: 1, reason: 'Verify the Vendor Owner account email address.' }] } }
  open('/dashboard')
  await screen.findByRole('heading', { name: /Welcome back/ })
  expect(screen.queryByText('Verify the Vendor Owner account email address.')).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Verify Owner email' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Request Store Activation' })).not.toBeInTheDocument()
})

test('ready store can still request activation from the limited dashboard', async () => {
  snapshot.activation = { ...snapshot.activation, readiness: { ready: true, blockers: [], status: 'READY', ruleVersion: 'phase3a.v1' } }
  vi.spyOn(api, 'activateVendorStore').mockImplementation(async () => ({ ...snapshot, activation: { ...snapshot.activation, status: 'ACTIVE' } }))
  open('/dashboard')
  await screen.findByRole('button', { name: 'Request Store Activation' })
  expect(screen.getAllByText('Ready for activation').length).toBeGreaterThan(0)
  expect(screen.queryByText('Not Ready')).not.toBeInTheDocument()
  fireEvent.click(await screen.findByRole('button', { name: 'Request Store Activation' }))
  await waitFor(() => expect(api.activateVendorStore).toHaveBeenCalledOnce())
  await waitFor(() => expect(screen.queryByText('Limited-Access Vendor Dashboard')).not.toBeInTheDocument())
  expect(screen.getByRole('heading', { name: 'Welcome back', level: 1 })).toBeVisible()
})

test('approved verification and completed setup expose the remaining agreement and its review route', async () => {
  snapshot.verification = { ...snapshot.verification, status: 'APPROVED' }
  snapshot.setup = { ...snapshot.setup, status: 'COMPLETED' }
  snapshot.activation = { ...snapshot.activation, readiness: { ready: false, status: 'NOT_READY', ruleVersion: 'phase3a.v1', blockers: [{ key: 'vendor_code_of_conduct', condition: 1, reason: 'Accept the current Vendor Code of Conduct.' }] } }
  open('/dashboard')
  const remaining = await screen.findByRole('region', { name: 'Final activation steps' })
  expect(within(remaining).getByText('Accept the current Vendor Code of Conduct.')).toBeVisible()
  expect(within(remaining).getByRole('link', { name: 'Review required agreements' })).toHaveAttribute('href', '/settings#Agreements')
  expect(screen.getByText(/Your Store Verification is approved and Store Setup is complete/)).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Request Store Activation' })).not.toBeInTheDocument()
  fireEvent.click(within(remaining).getByRole('link', { name: 'Review required agreements' }))
  expect(await screen.findByRole('heading', { name: 'Personal account settings' })).toBeVisible()
})

test('saved progress completes the address step while keeping Admin review separate', async () => {
  snapshot.sections.STORE_VERIFICATION = { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'IN_PROGRESS', complete: 1, total: 1, progress: { complete: 1, total: 1 }, steps: [{ id: 'address', key: 'registered_business_address', label: 'Registered business address', level: 'REQUIRED', status: 'NOT_STARTED', progressStatus: 'COMPLETED', lockVersion: 1 }] }
  open('/onboarding/verification')
  const nav = await screen.findByRole('navigation', { name: 'Store Verification steps' })
  expect(within(nav).getByRole('button', { name: /Completed, Registered Business Address/ })).toBeVisible()
  expect(within(nav).getByText('1 of 1 checklist items complete')).toBeVisible()
})

test('reconfirms a saved pin, saves edited address details and restores the checklist checkmark on reopen', async () => {
  const point = { latitude: 14.65, longitude: 121.02 }
  const fields = { street: '1 Saved Street', unit: '', barangay: 'Alicia', city_municipality: 'Quezon City', province: 'Metro Manila', postal_code: '1100' }
  const addressStep = { id: 'address', key: 'registered_business_address', label: 'Registered business address', level: 'REQUIRED', status: 'NOT_STARTED', progressStatus: 'COMPLETED', lockVersion: 1 } as const
  const section = { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'IN_PROGRESS', complete: 1, total: 1, progress: { complete: 1, total: 1 }, steps: [addressStep] } as const
  snapshot.sections.STORE_VERIFICATION = { ...section, steps: [addressStep] }
  snapshot.verification = { ...snapshot.verification, form_state: {
    address_payload: [JSON.stringify({ ...fields, source: 'MAP', resolution_token: 'expired-test-resolution' })],
    address_map_preview: [JSON.stringify({ ...point, resolution_expired: true })],
  } }
  const resolvePin = vi.mocked(api.resolveAddressPin).mockResolvedValueOnce({ address: { ...fields, ...point, street: 'Provider Street' }, pin_token: 'test-pin' })
  const resolveAddress = vi.mocked(api.resolveAddressSelection).mockResolvedValueOnce({ address: { ...fields, ...point }, resolution_token: 'fresh-test-resolution' })
  vi.mocked(api.saveVendorVerificationDraft).mockImplementation(async request => {
    const state = JSON.parse(request.formState!)
    const address = JSON.parse(state.address_payload[0])
    if (address.resolution_token !== 'fresh-test-resolution') return snapshot
    return {
      ...snapshot,
      verification: { ...snapshot.verification, form_state: state },
      sections: { ...snapshot.sections, STORE_VERIFICATION: { ...section, complete: 1, progress: { complete: 1, total: 1 }, steps: [{ ...addressStep, progressStatus: 'COMPLETED' }] } },
    }
  })
  const page = open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('button', { name: 'Completed, Registered Business Address' }))
  const street = await screen.findByRole('textbox', { name: 'Street address' })
  expect(screen.getByText('Registered business address saved.')).toBeVisible()
  const form = street.closest('form')!
  expect(JSON.parse(String(new FormData(form).get('address_payload'))).resolution_token).toBe('expired-test-resolution')
  expect(resolvePin).not.toHaveBeenCalled()
  fireEvent.change(street, { target: { value: '1 Saved Street\u00a0' } })
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm saved pin' }))
  expect(await screen.findByText('Registered business address saved.', {}, { timeout: 5000 })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Completed, Registered Business Address' })).toBeVisible()
  expect(resolvePin).toHaveBeenCalledWith(point)
  expect(resolveAddress).toHaveBeenCalledWith(expect.objectContaining({ street: '1 Saved Street', pinToken: 'test-pin' }))
  const savedRequest = vi.mocked(api.saveVendorVerificationDraft).mock.calls.at(-1)![0]
  expect(JSON.parse(JSON.parse(savedRequest.formState!).address_payload[0])).toEqual({ ...fields, source: 'MAP', resolution_token: 'fresh-test-resolution' })
  snapshot = await vi.mocked(api.saveVendorVerificationDraft).mock.results.at(-1)!.value
  page.unmount()
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('button', { name: 'Completed, Registered Business Address' }))
  expect(await screen.findByRole('textbox', { name: 'Street address' })).toHaveValue('1 Saved Street')
}, 10000)

test.each([['2', true], ['1', false]])('privacy draft for version %s restores only the current notice', async (version, checked) => {
  snapshot.verification = { ...snapshot.verification, form_state: { privacy_acknowledged: ['on'], privacy_notice_version: [version] } }
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('button', { name: /Privacy, Review and Submit/ }))
  const checkbox = await screen.findByRole('checkbox', { name: /I acknowledge the current Privacy Notice/ })
  expect(checkbox).toHaveProperty('checked', checked)
  if (checked) fireEvent.click(checkbox)
  fireEvent.click(checkbox)
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalled())
  const state = JSON.parse(vi.mocked(api.saveVendorVerificationDraft).mock.calls.at(-1)![0].formState!)
  expect(state).toMatchObject({ privacy_acknowledged: ['on'], privacy_notice_version: ['2'] })
})

test('reopening an unfinished schedule preserves it when another setup field saves', async () => {
  const operatingScheduleDraft = Array.from({ length: 7 }, (_, index) => ({ dayOfWeek: index + 1, status: index === 0 ? 'OPEN' : 'CLOSED', opensAt: '', closesAt: '' }))
  snapshot.setup = { ...snapshot.setup, form_state: { operatingScheduleDraft } }
  open('/onboarding/setup')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Store description' }), { target: { value: 'Updated description' } })
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalled())
  const draft = vi.mocked(api.saveVendorSetupDraft).mock.calls.at(-1)![0]
  expect(draft.operatingSchedule).toBeUndefined()
  expect(JSON.parse(draft.formState!)).toMatchObject({ operatingScheduleDraft })
})

test('a saved OPC draft retains both legal identity sections and saves across steps', async () => {
  reviewedDocuments('identity_evidence', 'business_registration')
  snapshot.verification = { ...snapshot.verification, form_state: { business_type: ['ONE_PERSON_CORPORATION'], identity_id_type: ['PASSPORT'] } }
  open('/onboarding/verification')
  expect(await screen.findByText('One Person Corporation (OPC)', { exact: true })).toBeVisible()
  expect(screen.queryByRole('radio', { name: 'One Person Corporation (OPC)' })).not.toBeInTheDocument()
  expect(screen.getByRole('group', { name: 'Business and Compliance Evidence' })).toBeVisible()
  fireEvent.change(screen.getByRole('textbox', { name: 'Company registered name' }), { target: { value: 'Draft Supply' } })
  expect(screen.getByRole('textbox', { name: 'Surname' })).toBeVisible()
  const businessTypeOptions = within(screen.getByRole('group', { name: 'Business Type' })).getAllByRole('radio')
  for (const option of businessTypeOptions) expect(option).not.toBeRequired()
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  expect(await screen.findByRole('heading', { name: 'Find your business' })).toBeVisible()
  expect(screen.queryByLabelText('Latitude')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Longitude')).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Company registered name' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(await screen.findByRole('textbox', { name: 'Company registered name' })).toHaveValue('Draft Supply')
  await waitFor(() => expect(screen.queryByText('Updating applicable requirements…')).not.toBeInTheDocument())
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  const lastDraft = vi.mocked(api.saveVendorVerificationDraft).mock.calls.at(-1)![0]
  expect(JSON.parse(lastDraft.formState!)).toMatchObject({
    business_type: ['ONE_PERSON_CORPORATION'],
    company_registered_name: ['Draft Supply'],
  })
  fireEvent.click(screen.getByRole('radio', { name: /^Corporation$/ }))
  expect(screen.queryByText('One Person Corporation (OPC)', { exact: true })).not.toBeInTheDocument()
  expect(new FormData(screen.getByRole('radio', { name: /^Corporation$/ }).closest('form')!).getAll('business_type')).toEqual(['CORPORATION'])
})

test('combined privacy and review preserves explicit acknowledgement across navigation', async () => {
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('button', { name: '4 Privacy, Review and Submit' }))
  expect(await screen.findByRole('region', { name: 'Privacy Notice' })).toBeVisible()
  expect(screen.queryByRole('region', { name: 'Verification checklist' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('checkbox', { name: /I acknowledge the current Privacy Notice/ }))
  expect(screen.getByRole('button', { name: 'Submit for Admin Review' })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  await screen.findByRole('heading', { name: 'Supplier Type / Classification' })
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(await screen.findByRole('checkbox', { name: /I acknowledge/ })).toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: 'Submit for Admin Review' }))
  expect(await screen.findByText('Please correct the highlighted fields.')).toBeVisible()
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('setup preview updates public content and keeps private contact details out', async () => {
  snapshot.verification = { status: 'IN_PROGRESS', contacts: [{ full_name: 'Private Owner', email: 'private@example.test', phone: 'private-phone' }], address: { city_municipality: 'Sample City', province: 'Sample Province' } }
  open('/onboarding/setup')
  const preview = await screen.findByRole('complementary', { name: 'Store Profile Preview' })
  fireEvent.change(screen.getByRole('textbox', { name: 'Public store name' }), { target: { value: 'New Store' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Store description' }), { target: { value: 'Materials for your next project.' } })
  expect(screen.queryByRole('textbox', { name: 'Public email' })).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Public phone' })).not.toBeInTheDocument()
  expect(within(preview).getByRole('heading', { name: 'New Store' })).toBeVisible()
  expect(preview).toHaveTextContent('Materials for your next project.')
  expect(preview).not.toHaveTextContent('public@example.test')
  expect(preview).not.toHaveTextContent('Store location')
  expect(preview).not.toHaveTextContent('Sample City, Sample Province')
  expect(preview).not.toHaveTextContent('private@example.test')
  expect(preview).not.toHaveTextContent('Private Owner')
  fireEvent.click(screen.getByRole('button', { name: '2 Fulfillment Configuration' }))
  await waitFor(() => expect(preview).not.toBeVisible())
  expect(screen.queryByRole('textbox', { name: 'Public store name' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('radio', { name: 'No' }))
  fireEvent.click(screen.getByRole('button', { name: '1 Public Store Profile' }))
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Public store name' })).toHaveValue('New Store'))
  fireEvent.submit(document.getElementById('setup-draft')!)
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ publicStoreName: 'New Store', description: 'Materials for your next project.', bulkCapability: false })))
})

test('setup keeps the persisted setup name when the verification draft differs', async () => {
  snapshot.verification = { ...snapshot.verification, form_state: { store_name: ['Current Verification Store'] } }
  snapshot.setup = { ...snapshot.setup, profile: { public_store_name: 'Previous setup name' } }
  open('/onboarding/setup')
  expect(await screen.findByRole('textbox', { name: 'Public store name' })).toHaveValue('Previous setup name')
  const preview = screen.getByRole('complementary', { name: 'Store Profile Preview' })
  expect(within(preview).getByRole('heading', { name: 'Previous setup name' })).toBeVisible()
  fireEvent.submit(document.getElementById('setup-draft')!)
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
})

test('verification displays the saved public profile name even when a previous draft differs', async () => {
  snapshot.verification = { ...snapshot.verification, form_state: { store_name: ['Previous verification name'] } }
  snapshot.setup = { ...snapshot.setup, profile: { public_store_name: 'Saved public name' } }
  open('/onboarding/verification')
  expect(await screen.findByRole('textbox', { name: 'Public Store Name' })).toHaveValue('Saved public name')
})

test('setup prefills the submitted organization name before a public profile exists', async () => {
  snapshot.organization = { ...snapshot.organization, store_name: 'Submitted Store' }
  snapshot.setup = { ...snapshot.setup, profile: null }
  open('/onboarding/setup')
  expect(await screen.findByRole('textbox', { name: 'Public store name' })).toHaveValue('Submitted Store')
  expect(within(screen.getByRole('complementary', { name: 'Store Profile Preview' })).getByRole('heading', { name: 'Submitted Store' })).toBeVisible()
})

test('media uploads refresh the profile preview without losing edited public fields', async () => {
  vi.mocked(api.uploadVendorMedia).mockImplementation(async () => {
    snapshot = { ...snapshot, setup: { ...snapshot.setup, media: [{ kind: 'BANNER', file_id: 'banner-file', alt_text: 'Store banner' }] } }
    return { uploaded: true }
  })
  open('/onboarding/setup')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public store name' }), { target: { value: 'Unsaved store name' } })
  const inputs = screen.getAllByLabelText('Upload image')
  fireEvent.change(inputs[1]!, { target: { files: [new File(['fixture'], 'banner.png', { type: 'image/png' })] } })
  await waitFor(() => expect(api.getVendorPrivateFileUrl).toHaveBeenCalledWith('banner-file'))
  fireEvent.click(screen.getByRole('button', { name: '1 Public Store Profile' }))
  const preview = screen.getByRole('complementary', { name: 'Store Profile Preview' })
  expect(within(preview).getByRole('img', { name: 'Store banner' })).toHaveAttribute('src', 'https://example.test/private/banner-file')
  expect(screen.getByRole('textbox', { name: 'Public store name' })).toHaveValue('Unsaved store name')
  fireEvent.error(within(preview).getByRole('img', { name: 'Store banner' }))
  expect(within(preview).queryByRole('img')).not.toBeInTheDocument()
  expect(within(preview).getByRole('button', { name: 'Reload banner' })).toBeVisible()
})

test('failed logo uploads can retry the same file without losing profile edits', async () => {
  vi.mocked(api.uploadVendorMedia).mockRejectedValueOnce(new Error('Storage unavailable')).mockResolvedValueOnce({ uploaded: true })
  open('/onboarding/setup')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public store name' }), { target: { value: 'Unsaved store' } })
  const file = new File(['fixture'], 'logo.png', { type: 'image/png' })
  fireEvent.change(screen.getAllByLabelText('Upload image')[0]!, { target: { files: [file] } })
  fireEvent.click(await screen.findByRole('button', { name: 'Retry logo upload' }))
  await screen.findByText('Logo uploaded.')
  expect(api.uploadVendorMedia).toHaveBeenNthCalledWith(2, 'LOGO', file, 'Store logo')
  expect(screen.getByRole('textbox', { name: 'Public store name' })).toHaveValue('Unsaved store')
  expect(screen.queryByRole('button', { name: 'Retry logo upload' })).not.toBeInTheDocument()
})

test('setup review requires saved edits and team setup remains optional', async () => {
  snapshot.setup = { status: 'NOT_STARTED', operating_schedule: Array.from({ length: 7 }, (_, index) => ({ day_of_week: index + 1, status: index === 6 ? 'CLOSED' : 'OPEN', opens_at: index === 6 ? null : '08:00', closes_at: index === 6 ? null : '17:00' })) }
  open('/onboarding/setup')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public store name' }), { target: { value: 'Draft name' } })
  expect(screen.queryByRole('button', { name: /Commission Terms/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Team Accounts' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '3 Xendit TEST Connection' }))
  await screen.findByRole('heading', { name: 'Xendit TEST Connection' })
  expect(screen.queryByRole('link', { name: 'Manage Team Accounts' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(api.saveVendorSetupDraft).toHaveBeenCalled()
  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Sunday status' })).toHaveValue('CLOSED'))
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Complete Store Setup' })).toBeEnabled())
  fireEvent.click(screen.getByRole('button', { name: 'Complete Store Setup' }))
  await waitFor(() => expect(api.completeVendorSetup).toHaveBeenCalledWith({ organizationLockVersion: 1 }))
})

test('removing a persisted logo refreshes media from the backend', async () => {
  snapshot.setup = { ...snapshot.setup, media: [{ id: '0199a000-0000-7000-8000-000000000001', kind: 'LOGO', file_id: 'logo-file', status: 'READY' }] }
  vi.mocked(api.removeVendorMedia).mockImplementation(async () => {
    snapshot = { ...snapshot, lockVersion: 2, setup: { ...snapshot.setup, media: [] } }
    return snapshot
  })
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: 'Remove logo' }))
  await waitFor(() => expect(api.removeVendorMedia).toHaveBeenCalledWith('0199a000-0000-7000-8000-000000000001'))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Remove logo' })).not.toBeInTheDocument())
  expect(screen.getAllByText('No asset uploaded').length).toBeGreaterThan(0)
})

test('Store Operation rejects invalid hours and copies days without locking individual edits', async () => {
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: '4 Store Operation' }))
  fireEvent.change(screen.getByRole('combobox', { name: 'Monday status' }), { target: { value: 'OPEN' } })
  fireEvent.change(screen.getByLabelText('Monday opening time'), { target: { value: '17:00' } })
  fireEvent.change(screen.getByLabelText('Monday closing time'), { target: { value: '08:00' } })
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText('Enter an opening time and a later closing time.')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText('Monday opening time'), { target: { value: '08:00' } })
  fireEvent.change(screen.getByLabelText('Monday closing time'), { target: { value: '17:00' } })
  fireEvent.click(screen.getByRole('checkbox', { name: 'Tuesday' }))
  fireEvent.click(screen.getByRole('button', { name: 'Apply to Selected Days' }))
  expect(screen.getByLabelText('Tuesday opening time')).toHaveValue('08:00')
  fireEvent.change(screen.getByLabelText('Tuesday closing time'), { target: { value: '15:00' } })
  expect(screen.getByLabelText('Monday closing time')).toHaveValue('17:00')
})

test('Finish Later keeps an incomplete Store Operation schedule private', async () => {
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: '4 Store Operation' }))
  fireEvent.change(screen.getByRole('combobox', { name: 'Monday status' }), { target: { value: 'OPEN' } })
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('operatingScheduleDraft') })))
  expect(vi.mocked(api.saveVendorSetupDraft).mock.calls.at(-1)?.[0]).not.toHaveProperty('operatingSchedule')
})

test('visited sections are not represented as completed without server confirmation', async () => {
  snapshot.sections.STORE_SETUP = { key: 'STORE_SETUP', label: 'Store Setup', status: 'IN_PROGRESS', complete: 1, total: 5, progress: { complete: 1, total: 5 }, steps: [
    { id: 'profile-step', lockVersion: 1, key: 'public_store_profile', label: 'Public Store Profile', level: 'REQUIRED', status: 'COMPLETED' },
    ...(['bulk_capability', 'fulfillment_method', 'payment_connection', 'store_operation'] as const).map(key => ({ id: key, lockVersion: 1, key, label: key === 'store_operation' ? 'Store Operation' : key.replaceAll('_', ' '), level: 'REQUIRED' as const, status: 'NOT_STARTED' as const })),
  ] }
  open('/onboarding/setup')
  const nav = await screen.findByRole('navigation', { name: 'Store Setup steps' })
  expect(within(nav).getByText('1 of 5 checklist items complete')).toBeVisible()
  expect(within(nav).queryByText('Store Media')).not.toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: /Completed, Public Store Profile/ })).not.toHaveAttribute('aria-current')
  expect(within(nav).getByRole('button', { name: '2 Fulfillment Configuration' })).toHaveAttribute('aria-current', 'step')
  fireEvent.click(within(nav).getByRole('button', { name: '2 Fulfillment Configuration' }))
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(within(nav).getByRole('button', { name: '2 Fulfillment Configuration' })).not.toHaveTextContent('Completed')
})

test('setup autosave serializes edits and keeps the newer value after an older response', async () => {
  let finishFirst!: (value: api.VendorOnboardingSnapshot) => void
  vi.mocked(api.saveVendorSetupDraft)
    .mockImplementationOnce(() => new Promise(resolve => { finishFirst = resolve }))
    .mockImplementationOnce(async draft => ({ ...snapshot, lockVersion: 3, organization: { ...snapshot.organization, lock_version: 3 }, setup: { ...snapshot.setup, profile: { public_store_name: draft.publicStoreName } } }))
  open('/onboarding/setup')
  const name = await screen.findByRole('textbox', { name: 'Public store name' })
  fireEvent.change(name, { target: { value: 'ABC Hardware' } })
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(1))
  fireEvent.change(name, { target: { value: 'ABC Hardware Trading' } })
  finishFirst({ ...snapshot, lockVersion: 2, organization: { ...snapshot.organization, lock_version: 2 }, setup: { ...snapshot.setup, profile: { public_store_name: 'ABC Hardware' } } })
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(2))
  expect(vi.mocked(api.saveVendorSetupDraft).mock.calls[1]?.[0].publicStoreName).toBe('ABC Hardware Trading')
  expect(name).toHaveValue('ABC Hardware Trading')
  await screen.findByText('Saved')
})

test('failed setup autosave retains input and retries without reentry', async () => {
  vi.mocked(api.saveVendorSetupDraft).mockRejectedValueOnce(new Error('Offline')).mockImplementationOnce(async () => snapshot)
  open('/onboarding/setup')
  const name = await screen.findByRole('textbox', { name: 'Public store name' })
  fireEvent.change(name, { target: { value: 'Retry Supply' } })
  await screen.findByText(/Failed to save/)
  expect(name).toHaveValue('Retry Supply')
  fireEvent.click(screen.getByRole('button', { name: 'Retry save' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(2))
  expect(vi.mocked(api.saveVendorSetupDraft).mock.calls[1]?.[0].publicStoreName).toBe('Retry Supply')
  await screen.findByText('Saved')
})


test('saved invalid TIN explains incomplete Business Information without exposing the number', async () => {
  reviewedDocuments('bir_cor')
  snapshot.sections.STORE_VERIFICATION = { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'IN_PROGRESS', complete: 0, total: 1, progress: { complete: 0, total: 1 }, steps: [{ id: 'tax', key: 'tax_profile', label: 'Tax profile', level: 'REQUIRED', status: 'NOT_STARTED', progressStatus: 'IN_PROGRESS', lockVersion: 1, reason: 'Enter your 9-digit TIN followed by a 3- to 5-digit branch code (for example, 123-456-789-000).' }] }
  open('/onboarding/verification')
  expect(await screen.findByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toHaveValue('')
  expect(screen.getByText('Enter your 9-digit TIN followed by a 3- to 5-digit branch code (for example, 123-456-789-000).')).toBeVisible()
})

test('tax uses one combined TIN with VAT radio choices and no office controls', async () => {
  reviewedDocuments('bir_cor')
  open('/onboarding/verification')
  await screen.findByRole('radio', { name: /^Corporation$/ })
  expect(screen.queryByRole('button', { name: /Tax Profile/ })).not.toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toBeVisible()
  expect(screen.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toHaveAttribute('pattern', '([0-9]{12,14}|[0-9]{3}-[0-9]{3}-[0-9]{3}-[0-9]{3,5})')
  expect(screen.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toHaveAttribute('type', 'text')
  expect(screen.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).not.toHaveAttribute('placeholder')
  expect(screen.queryByRole('button', { name: /show taxpayer/i })).not.toBeInTheDocument()
  expect(screen.queryByText('Office & Branch Details')).not.toBeInTheDocument()
  expect(screen.getByRole('radio', { name: 'VAT Registered' })).toBeVisible()
  expect(screen.getByRole('radio', { name: 'Non-VAT Registered' })).toBeVisible()
  expect(screen.queryByLabelText('Declaration taxable year')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Fiscal year start month')).not.toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Sworn Declaration' })).not.toBeInTheDocument()
  expect(screen.queryByText(/standard withholding/i)).not.toBeInTheDocument()
})


test.each(['Sole Proprietorship', 'Partnership', 'Corporation', 'Cooperative'])('Business Type %s displays only applicable identity fields', async name => {
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('radio', { name }))
  expect(screen.queryByRole('textbox', { name: 'Surname' })).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Company registered name' })).not.toBeInTheDocument()
  const evidence = within(screen.getByRole('group', { name: 'Business and Compliance Evidence' }))
  const registration = name === 'Sole Proprietorship' ? 'DTI Registration' : name === 'Cooperative' ? 'CDA Registration' : 'SEC Registration'
  const permit = evidence.getByLabelText("Select Business Permit (Mayor's Permit)")
  const registrationInput = evidence.getByLabelText(`Select ${registration}`)
  expect(permit).toHaveAttribute('id', 'lgu_permit')
  expect(registrationInput).toHaveAttribute('id', 'business_registration')
  expect(permit.compareDocumentPosition(registrationInput) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  await waitFor(() => expect(api.previewVendorRequirements).toHaveBeenCalled())
})

test('sole proprietors use their registered identity without an authorized representative section', async () => {
  reviewedDocuments('identity_evidence')
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'PASSPORT' } }
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('radio', { name: 'Sole Proprietorship' }))
  const identity = within(screen.getByRole('group', { name: 'Registered Legal Identity' }))
  expect(identity.getByRole('combobox', { name: 'Government ID type' })).toHaveValue('PASSPORT')
  expect(screen.queryByRole('group', { name: 'Authorized Representative and Authority to Act' })).not.toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Authorized Representative / Authorized Signatory' })).not.toBeInTheDocument()
  expect(screen.queryByRole('checkbox', { name: 'Someone other than the proprietor represents the business' })).not.toBeInTheDocument()
  await waitFor(() => expect(api.previewVendorRequirements).toHaveBeenLastCalledWith('SOLE_PROPRIETORSHIP', 'PROPRIETOR', 'PASSPORT', ''))
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('"representative_relationship":["PROPRIETOR"]') })))
})

test('legacy representative details stay hidden for a sole proprietor', async () => {
  reviewedDocuments('identity_evidence', 'representative_identity')
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'PASSPORT' } }
  snapshot.organization = { ...snapshot.organization, business_type: 'SOLE_PROPRIETORSHIP' }
  snapshot.verification = { ...snapshot.verification, representative: { id_type: 'PASSPORT', relationship: 'AUTHORIZED_REPRESENTATIVE', full_name: 'Sample Delegate', authority_document_type: 'SPECIAL_POWER_OF_ATTORNEY' } }
  open('/onboarding/verification')
  expect(await screen.findByRole('group', { name: 'Registered Legal Identity' })).toBeVisible()
  expect(screen.queryByRole('group', { name: 'Authorized Representative / Authorized Signatory' })).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Representative full legal name' })).not.toBeInTheDocument()
  expect(screen.queryByRole('checkbox', { name: 'Someone other than the proprietor represents the business' })).not.toBeInTheDocument()
  await waitFor(() => expect(api.previewVendorRequirements).toHaveBeenLastCalledWith('SOLE_PROPRIETORSHIP', 'PROPRIETOR', 'PASSPORT', 'PASSPORT'))
  expect(api.extractVendorIdentity).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('radio', { name: 'Corporation' }))
  const representative = within(screen.getByRole('group', { name: 'Authorized Representative / Authorized Signatory' }))
  expect(representative.queryByRole('textbox', { name: 'Representative full legal name' })).not.toBeInTheDocument()
  expect(representative.getByRole('combobox', { name: 'Government ID type' })).toHaveValue('')
  await waitFor(() => expect(api.previewVendorRequirements).toHaveBeenLastCalledWith('CORPORATION', 'PROPRIETOR', '', ''))

  fireEvent.click(screen.getByRole('radio', { name: 'Sole Proprietorship' }))
  expect(screen.queryByRole('group', { name: 'Authorized Representative / Authorized Signatory' })).not.toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Authority to Act for the Organization' })).not.toBeInTheDocument()
  await waitFor(() => expect(api.previewVendorRequirements).toHaveBeenLastCalledWith('SOLE_PROPRIETORSHIP', 'PROPRIETOR', '', ''))
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenLastCalledWith(expect.objectContaining({ formState: expect.stringContaining('"representative_relationship":["PROPRIETOR"]') })))
})

test.each(['12345678', '1234567890', '12345AB89', '123-45678'])('preserves incomplete TIN %s as a draft and validates on submission', async tin => {
  reviewedDocuments('bir_cor')
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' }), { target: { value: tin } })
  fireEvent.click(screen.getByRole('button', { name: '4 Privacy, Review and Submit' }))
  fireEvent.click(await screen.findByRole('checkbox', { name: /I acknowledge/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Submit for Admin Review' }))
  expect((await screen.findAllByText('Enter your 9-digit TIN followed by a 3- to 5-digit branch code (for example, 123-456-789-000).'))[0]).toBeVisible()
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining(tin) }))
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test.each(['123', '1234', '12345'])('autosave retains combined TIN and separate names with concurrency guards for %s', async code => {
  reviewedDocuments('bir_cor')
  snapshot.organization = { lock_version: 7, store_name: 'Public Supply', business_type: 'CORPORATION' }
  snapshot.drafts = [{ workstream: 'STORE_VERIFICATION', lockVersion: 4 }]
  vi.mocked(api.saveVendorVerificationDraft).mockImplementation(async () => {
    snapshot = { ...snapshot, organization: { ...snapshot.organization, lock_version: 8 }, drafts: [{ workstream: 'STORE_VERIFICATION', lockVersion: 5 }] }
    return snapshot
  })
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' }), { target: { value: `123-456-789-${code}` } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Registered Business Name' }), { target: { value: 'Legal Trading Name' } })
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  await screen.findByRole('heading', { name: 'Find your business' })
  const saved = vi.mocked(api.saveVendorVerificationDraft).mock.calls[0]![0]
  expect(saved).toMatchObject({ lockVersion: 7, draftLockVersion: 4 })
  expect(JSON.parse(saved.formState!)).toMatchObject({ store_name: ['Public Supply'], legal_business_name: ['Legal Trading Name'], tin: [`123-456-789-${code}`] })
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  await screen.findByRole('textbox', { name: 'Registered Business Name' })
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledOnce()
  fireEvent.change(screen.getByRole('textbox', { name: 'Registered Business Name' }), { target: { value: 'Updated Trading Name' } })
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenLastCalledWith(expect.objectContaining({ lockVersion: 8, draftLockVersion: 5 })))
})

test.each(['RESOURCE_VERSION_CONFLICT', 'STALE_VERSION'])('renders %s as the same recoverable conflict', async code => {
  vi.mocked(api.saveVendorVerificationDraft).mockRejectedValue(new ResponseError(new Response(JSON.stringify({ errors: [{ code, message: 'Backend detail' }] }), { status: 409 })))
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Keep my edits' } })
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  expect(await screen.findByText('This draft changed in another session. Reload the latest version before saving again. Your unsaved edits are still on this page.')).toBeVisible()
  expect(screen.getByRole('textbox', { name: 'Public Store Name' })).toHaveValue('Keep my edits')
})

test.each(['EMPLOYEE', 'ACCOUNTANT', 'OTHER', 'OFFICER'])('authority is separate unless accepted officer records exist: %s', async role => {
  snapshot.organization = { ...snapshot.organization, business_type: 'CORPORATION' }
  snapshot.verification = { ...snapshot.verification, representative: { id_type: 'PASSPORT' }, documents: [
    { id: 'accepted-registration', requirement_key: 'business_registration', status: 'APPROVED', original_name: 'registration.pdf' },
    { id: 'reviewed-passport', requirement_key: 'representative_identity', status: 'CHANGES_REQUIRED', original_name: 'passport.pdf' },
  ] }
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('combobox', { name: 'Relationship to the business' }), { target: { value: role } })
  expect(screen.queryByRole('checkbox', { name: 'Use accepted registration evidence for this officer' }) !== null).toBe(role === 'OFFICER')
  if (role === 'OFFICER') {
    fireEvent.click(screen.getByRole('checkbox', { name: 'Use accepted registration evidence for this officer' }))
    expect(screen.getByLabelText(/Accepted registration evidence/)).toBeVisible()
  }
})


test('government ID details appear only after selecting a type with applicable sides', async () => {
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('radio', { name: 'Sole Proprietorship' }))
  expect(screen.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Select ID Front')).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Government ID type' }), { target: { value: 'NATIONAL_ID' } })
  expect(screen.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Show government id number' })).not.toBeInTheDocument()
  expect(screen.getByLabelText('Select ID Front')).toBeInTheDocument()
  expect(screen.getByLabelText('Select ID Back')).toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Government ID type' }), { target: { value: 'PASSPORT' } })
  expect(screen.getByLabelText('Select ID Front')).toBeInTheDocument()
  expect(screen.queryByLabelText('Select ID Back')).not.toBeInTheDocument()
})


test('selection stays pending and can be removed without uploading', () => {
  const onChange = vi.fn()
  const file = new File(['sample'], 'sample.pdf', { type: 'application/pdf' })
  const view = render(<DocumentUploadField label="ID front" name="id_front" file={null} onChange={onChange} />)
  const input = screen.getByLabelText('Select ID front')
  fireEvent.change(input, { target: { files: [file] } })
  expect(onChange).toHaveBeenCalledWith(file)
  view.rerender(<DocumentUploadField label="ID front" name="id_front" file={file} onChange={onChange} />)
  expect(screen.getByText(/^Pending Submission/)).toBeVisible()
  expect(screen.getByRole('button', { name: 'Preview document' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Upload reviewed file' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
  expect(onChange).toHaveBeenLastCalledWith(null)
  fireEvent.change(input, { target: { files: [new File(['x'], 'invalid.txt', { type: 'text/plain' })] } })
  expect(screen.getByRole('alert')).toHaveTextContent('Select a non-empty JPG')
})


test.each(['Corporation', 'Cooperative', 'Partnership'])('%s collects government ID only inside the representative section', async businessType => {
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('radio', { name: businessType }))
  const representative = within(screen.getByRole('group', { name: 'Authorized Representative / Authorized Signatory' }))
  expect(representative.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Select ID Front')).not.toBeInTheDocument()
  fireEvent.change(representative.getByRole('combobox', { name: 'Government ID type' }), { target: { value: 'NATIONAL_ID' } })
  expect(representative.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(representative.queryByRole('button', { name: 'Show representative government id number' })).not.toBeInTheDocument()
  expect(representative.getByLabelText('Select ID Front')).toBeInTheDocument()
  expect(representative.getByLabelText('Select ID Back')).toBeInTheDocument()
  expect(screen.getAllByLabelText('Select ID Front')).toHaveLength(1)
  expect(representative.getAllByText('Private JPG, PNG or PDF, up to 10 MB each. Use a clear image with all edges visible.')).toHaveLength(1)
  fireEvent.change(representative.getByRole('combobox', { name: 'Government ID type' }), { target: { value: 'PASSPORT' } })
  expect(representative.getByLabelText('Select ID Front')).toBeInTheDocument()
  expect(representative.queryByLabelText('Select ID Back')).not.toBeInTheDocument()
  fireEvent.change(representative.getByRole('combobox', { name: 'Government ID type' }), { target: { value: '' } })
  expect(representative.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(representative.queryByLabelText('Select ID Front')).not.toBeInTheDocument()
})


test('a two-sided ID has one progress indicator and a shared retry action when scanning is unavailable', async () => {
  snapshot.organization = { ...snapshot.organization, business_type: 'SOLE_PROPRIETORSHIP' }
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'NATIONAL_ID' }, pending_documents: [
    { requirement_key: 'identity_evidence', file_id: 'pending-front', original_name: 'front.png', scan_state: 'CLEAN' },
    { requirement_key: 'identity_back_evidence', file_id: 'pending-back', original_name: 'back.png', scan_state: 'CLEAN' },
  ] }
  type Extraction = Awaited<ReturnType<typeof api.extractVendorIdentity>>
  let finishScan!: (result: Extraction) => void
  vi.mocked(api.extractVendorIdentity)
    .mockImplementationOnce(() => new Promise(resolve => { finishScan = resolve }))
    .mockImplementationOnce(() => new Promise(resolve => { finishScan = resolve }))
  open('/onboarding/verification')

  const processing = await screen.findByText('Processing ID…')
  const progress = processing.closest('[role="status"]') as HTMLElement
  expect(within(progress).getByText('Reading details from the front. The back is included as supporting evidence.')).toBeVisible()
  expect(progress.querySelectorAll('.document-scan-line')).toHaveLength(1)
  expect(api.extractVendorIdentity).toHaveBeenCalledWith('pending-front', 'NATIONAL_ID')
  finishScan({ id: 'unavailable', fileId: 'pending-front', idType: 'NATIONAL_ID', source: 'OCR', provider: 'TESSERACT', status: 'UNAVAILABLE', confidence: null, suggestions: {} })
  const retry = await screen.findByRole('button', { name: 'Retry ID scan' })
  const evidence = within(retry.closest('section') as HTMLElement)
  expect(within(evidence.getByRole('group', { name: 'ID Front' })).queryByRole('button', { name: /Retry/ })).not.toBeInTheDocument()
  expect(within(evidence.getByRole('group', { name: 'ID Back' })).queryByRole('button', { name: /Retry/ })).not.toBeInTheDocument()
  fireEvent.click(retry)
  await screen.findByText('Processing ID…')
  expect(api.extractVendorIdentity).toHaveBeenCalledTimes(2)

  finishScan({ id: 'extraction', fileId: 'pending-front', idType: 'NATIONAL_ID', source: 'OCR', provider: 'TESSERACT', status: 'EXTRACTED', confidence: null, suggestions: { firstName: 'Sample', surname: 'Owner', idNumber: '1234567890' } })
  expect(await screen.findByText('Required details read from ID Front. Review them before submitting.')).toBeVisible()
  expect(screen.queryByText('Processing ID…')).not.toBeInTheDocument()
  expect(api.extractVendorIdentity).toHaveBeenCalledTimes(2)
})

test('an unreadable two-sided ID hides both previews and requires a replacement before submission', async () => {
  snapshot.organization = { ...snapshot.organization, business_type: 'SOLE_PROPRIETORSHIP' }
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'NATIONAL_ID' }, pending_documents: [
    { requirement_key: 'identity_evidence', file_id: 'pending-front', original_name: 'unreadable-front.png' },
    { requirement_key: 'identity_back_evidence', file_id: 'pending-back', original_name: 'supporting-back.png' },
  ] }
  vi.mocked(api.extractVendorIdentity).mockResolvedValueOnce({ id: 'failed', fileId: 'pending-front', idType: 'NATIONAL_ID', source: 'OCR', provider: 'TESSERACT', status: 'FAILED', confidence: null, suggestions: {} })
  open('/onboarding/verification')

  expect(await screen.findByText('Couldn’t read the required ID details')).toBeVisible()
  const identity = within(screen.getByRole('group', { name: 'Registered Legal Identity' }))
  for (const side of ['ID Front', 'ID Back']) {
    const upload = within(identity.getByRole('group', { name: side }))
    expect(upload.getByRole('button', { name: `Upload another file for ${side}` })).toBeVisible()
    expect(upload.queryByRole('button', { name: 'View saved document' })).not.toBeInTheDocument()
    expect(upload.queryByText('No file selected')).not.toBeInTheDocument()
  }
  expect(identity.queryByText(/unreadable-front\.png|supporting-back\.png/)).not.toBeInTheDocument()
  expect(identity.queryByRole('textbox', { name: 'Surname' })).not.toBeInTheDocument()
  expect(identity.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(identity.queryByRole('button', { name: 'Retry ID scan' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '4 Privacy, Review and Submit' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Submit for Admin Review' }))
  expect(await screen.findByText('Upload another file for each unreadable document before submitting.')).toBeVisible()
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('representative details appear after scanning and the matching ID number is read-only', async () => {
  snapshot.organization = { ...snapshot.organization, business_type: 'CORPORATION' }
  snapshot.verification = { ...snapshot.verification, representative: { id_type: 'PASSPORT' }, pending_documents: [
    { requirement_key: 'representative_identity', file_id: 'pending-passport', original_name: 'passport.png', scan_state: 'CLEAN' },
  ] }
  type Extraction = Awaited<ReturnType<typeof api.extractVendorIdentity>>
  let finishScan!: (result: Extraction) => void
  vi.mocked(api.extractVendorIdentity).mockImplementationOnce(() => new Promise(resolve => { finishScan = resolve }))
  open('/onboarding/verification')
  const representative = within(await screen.findByRole('group', { name: 'Authorized Representative / Authorized Signatory' }))
  await waitFor(() => expect(api.extractVendorIdentity).toHaveBeenCalledWith('pending-passport', 'PASSPORT'))
  expect(representative.queryByRole('textbox', { name: 'Representative full legal name' })).not.toBeInTheDocument()
  expect(representative.queryByRole('textbox', { name: 'ID Number' })).not.toBeInTheDocument()
  expect(representative.getByText('Scanning document…')).toBeVisible()
  finishScan({ id: 'extraction', fileId: 'pending-passport', idType: 'PASSPORT', source: 'OCR', provider: 'TESSERACT', status: 'EXTRACTED', confidence: null, suggestions: { fullName: 'Sample Delegate', idNumber: 'P1234567A' } })
  const name = await representative.findByRole('textbox', { name: 'Representative full legal name' })
  expect(name).toHaveValue('Sample Delegate')
  const number = representative.getByRole('textbox', { name: 'ID Number' })
  expect(number).toHaveValue('P1234567A')
  const numberGroup = within(number.closest('.grid') as HTMLElement)
  expect(numberGroup.getByText('Matches scan')).toBeVisible()
  expect(number).toHaveAttribute('readonly')
  expect(number).toHaveAttribute('aria-disabled', 'true')
  expect(number).toHaveAttribute('tabindex', '-1')
  act(() => number.focus())
  expect(number).not.toHaveFocus()
  const nameGroup = within(name.closest('.grid') as HTMLElement)
  fireEvent.change(name, { target: { value: 'Another Delegate' } })
  expect(nameGroup.getByText('Differs from scan')).toBeVisible()
  fireEvent.change(name, { target: { value: 'Sample Delegate' } })
  expect(nameGroup.getByText('Matches scan')).toBeVisible()
  expect(api.extractVendorIdentity).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).not.toBeInTheDocument()
})

test('authority date and upload appear without the Vendor scope selector', async () => {
  reviewedDocuments('representative_identity')
  snapshot.verification = { ...snapshot.verification, representative: { id_type: 'PASSPORT' } }
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('radio', { name: 'Corporation' }))
  const authority = within(screen.getByRole('group', { name: 'Authority to Act for the Organization' }))
  expect(authority.queryByLabelText('Authority document date')).not.toBeInTheDocument()
  expect(authority.queryByRole('group', { name: 'Requested authority scopes' })).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Select Authority to Act for the Organization')).not.toBeInTheDocument()
  fireEvent.change(authority.getByRole('combobox', { name: 'Authority document type' }), { target: { value: 'BOARD_RESOLUTION' } })
  expect(authority.getByLabelText('Authority document date')).toBeVisible()
  expect(authority.queryByRole('group', { name: 'Requested authority scopes' })).not.toBeInTheDocument()
  expect(authority.getByText('Private JPG, PNG or PDF, up to 10 MB each. Use a clear image with all edges visible.')).toBeVisible()
  fireEvent.change(authority.getByRole('combobox', { name: 'Authority document type' }), { target: { value: '' } })
  expect(authority.queryByLabelText('Authority document date')).not.toBeInTheDocument()
  expect(authority.queryByRole('group', { name: 'Requested authority scopes' })).not.toBeInTheDocument()
  expect(authority.queryByText('Private JPG, PNG or PDF, up to 10 MB each. Use a clear image with all edges visible.')).not.toBeInTheDocument()
})


test('representative file survives a failed automatic save and is staged on retry', async () => {
  reviewedDocuments('representative_identity')
  snapshot.verification = { ...snapshot.verification, representative: { id_type: 'PASSPORT' } }
  snapshot.organization = { ...snapshot.organization, business_type: 'CORPORATION' }
  vi.mocked(api.saveVendorVerificationDraft).mockRejectedValueOnce(new TypeError('Network unavailable')).mockImplementation(async () => snapshot)
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Representative full legal name' }), { target: { value: 'Test Representative' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Government ID type' }), { target: { value: 'PASSPORT' } })
  const input = await screen.findByLabelText('Select ID Front')
  const file = new File(['fictional test'], 'representative.pdf', { type: 'application/pdf' })
  fireEvent.change(input, { target: { files: [file] } })
  expect(api.uploadVendorDocument).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  await screen.findByRole('alert')
  expect(screen.getByText(/representative.pdf/)).toBeVisible()
  expect(document.querySelector('[name="representative_name"]')).toHaveValue('Test Representative')
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  await waitFor(() => expect(api.uploadVendorDocument).toHaveBeenCalledWith('representative_identity', file))
  await screen.findByRole('heading', { name: 'Find your business' })
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('failed document uploads stop automatic retries and retain the selection for explicit retry', async () => {
  snapshot.organization = { ...snapshot.organization, business_type: 'CORPORATION' }
  vi.mocked(api.uploadVendorDocument).mockRejectedValueOnce(new TypeError('Upload unavailable')).mockResolvedValue({ id: 'pending', requirementKey: 'representative_identity', version: 0, scanState: 'CLEAN', status: 'PENDING_SUBMISSION' })
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('combobox', { name: 'Government ID type' }), { target: { value: 'PASSPORT' } })
  const file = new File(['fictional fixture'], 'representative.pdf', { type: 'application/pdf' })
  fireEvent.change(await screen.findByLabelText('Select ID Front'), { target: { files: [file] } })
  fireEvent.click(screen.getByRole('button', { name: '2 Registered Business Address' }))
  await screen.findByRole('button', { name: 'Retry save' })
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 1400)) })
  expect(api.uploadVendorDocument).toHaveBeenCalledOnce()
  expect(screen.getByText(/representative.pdf/)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Retry save' }))
  await screen.findByText('Progress saved. Your information has not been submitted for review.')
  expect(api.uploadVendorDocument).toHaveBeenCalledTimes(2)
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})


test('reopening partial progress restores draft email and hides sole proprietor business name', async () => {
  reviewedDocuments('identity_evidence')
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'PASSPORT' } }
  snapshot.organization = { ...snapshot.organization, store_email: 'verified@example.test', store_email_verified: true }
  snapshot.verification = { ...snapshot.verification, form_state: { business_type: ['SOLE_PROPRIETORSHIP'], individual_first_name: ['Saved'], store_email: ['draft@example.test'] } }
  open('/onboarding/verification')
  expect(await screen.findByRole('textbox', { name: 'First name' })).toHaveValue('Saved')
  const email = screen.getByRole('textbox', { name: 'Store email' })
  expect(email).toHaveValue('draft@example.test')
  expect(email).not.toHaveAttribute('readonly')
  expect(within(screen.getByRole('region', { name: 'Store contact information' })).queryByText('Verified')).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Registered Business Name' })).not.toBeInTheDocument()
})

test('pending selection survives a failed upload and Finish Later succeeds on retry', async () => {
  vi.mocked(api.uploadVendorDocument).mockRejectedValueOnce(new TypeError('Network unavailable')).mockResolvedValue({ id: 'pending' } as never)
  open('/onboarding/verification')
  const input = await screen.findByLabelText('Select Business Registration')
  const file = new File(['test image'], 'document.png', { type: 'image/png' })
  fireEvent.change(input, { target: { files: [file] } })
  expect(api.uploadVendorDocument).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await waitFor(() => expect(api.uploadVendorDocument).toHaveBeenCalledWith('business_registration', file))
  expect(await screen.findByText('Please correct the highlighted fields.')).toBeVisible()
  expect(screen.getByText(/document.png/)).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Store Verification', level: 1 })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  expect(await screen.findByRole('heading', { name: /Welcome back/ })).toBeVisible()
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('removing saved evidence hides it immediately and clears the attachment in the draft save', async () => {
  snapshot.verification = { ...snapshot.verification, pending_documents: [{ requirement_key: 'business_registration', file_id: 'pending', original_name: 'saved.pdf', byte_size: 42 }] }
  let finishSave!: (value: api.VendorOnboardingSnapshot) => void
  vi.mocked(api.saveVendorVerificationDraft).mockImplementationOnce(() => new Promise(resolve => { finishSave = resolve }))
  open('/onboarding/verification')
  expect(await screen.findByText(/saved.pdf/)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
  expect(screen.queryByText(/saved.pdf/)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ removePendingDocumentKeys: ['business_registration'] })))
  snapshot = { ...snapshot, verification: { ...snapshot.verification, pending_documents: [] } }
  await act(async () => finishSave(snapshot))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Finish Later' })).toBeEnabled())
})

test('Admin correction reason stays with its document and approved evidence cannot be replaced', async () => {
  snapshot.verification = { ...snapshot.verification, status: 'CHANGES_REQUIRED', documents: [
    { requirement_key: 'business_registration', status: 'CHANGES_REQUIRED', version: 1, original_name: 'returned.pdf' },
    { requirement_key: 'lgu_permit', status: 'APPROVED', version: 1, original_name: 'approved.pdf' },
  ] }
  snapshot.sections = { STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'CHANGES_REQUIRED', complete: 1, total: 2, progress: { complete: 1, total: 2 }, steps: [
    { id: 'registration', lockVersion: 1, key: 'business_registration', label: 'Business Registration', status: 'CHANGES_REQUIRED', level: 'REQUIRED', reason: 'Include every page.' },
    { id: 'permit', lockVersion: 1, key: 'lgu_permit', label: 'LGU Permit', status: 'APPROVED', level: 'REQUIRED' },
  ] } } as api.VendorOnboardingSnapshot['sections']
  open('/onboarding/verification')
  const reason = await screen.findByText('Admin reason: Include every page.')
  expect(reason.parentElement).toContainElement(screen.getByLabelText('Select Business Registration'))
  expect(screen.queryByLabelText("Select Business Permit (Mayor's Permit)")).not.toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Select Business Registration'), { target: { files: [new File(['pdf'], 'replacement.pdf', { type: 'application/pdf' })] } })
  expect(screen.getByText(/Replacement for version 1/)).toBeVisible()
  expect(screen.getByText(/returned.pdf/)).toBeVisible()
})


test('Submit for Admin Review sends current form data directly with the package after autosave', async () => {
  snapshot.organization = { business_type: 'SOLE_PROPRIETORSHIP', date_established: '2020-01-01', store_name: 'Current Store', store_email: 'store@example.test', store_email_verified: true, store_phone: '+639171234567', lock_version: 7 }
  snapshot.verification = { ...snapshot.verification, classification: { supplier_type: 'RETAIL_HARDWARE_STORE', niches: ['Construction Materials'] }, legal_identity: { surname: 'Owner', first_name: 'Test', id_type: 'PASSPORT', id_number_last4: '0001' }, address: { source: 'MANUAL', street: '123 Test Street', postal_code: '1100', province: 'Metro Manila', city_municipality: 'Quezon City', barangay: 'Alicia' } }
  snapshot.verification = { ...snapshot.verification, tax_profile: { version: 2, fiscal_year_start_month: 7, tin_last4: '6789', vat_category: 'NON_VAT' } }
  vi.mocked(api.submitVendorVerification).mockImplementation(async () => ({ ...snapshot, verification: { ...snapshot.verification, status: 'PENDING_VERIFICATION' } }))
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Latest Store Name' } })
  fireEvent.click(screen.getByRole('button', { name: '4 Privacy, Review and Submit' }))
  fireEvent.click(await screen.findByRole('checkbox', { name: /I acknowledge/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Submit for Admin Review' }))
  fireEvent.submit(document.getElementById('verification-draft')!)
  fireEvent.submit(document.getElementById('verification-draft')!)
  await waitFor(() => expect(api.submitVendorVerification).toHaveBeenCalledWith(expect.objectContaining({ lockVersion: 7, privacyAcknowledged: true, draft: expect.objectContaining({ storeName: 'Latest Store Name', businessType: 'SOLE_PROPRIETORSHIP' }) })))
  expect(vi.mocked(api.saveVendorVerificationDraft).mock.calls.every(([request]) => typeof request.formState === 'string')).toBe(true)
  expect(screen.queryByRole('button', { name: 'Save verification draft' })).not.toBeInTheDocument()
  expect(await screen.findByText(/Your Store Verification is awaiting Admin review/)).toBeVisible()
  expect(api.submitVendorVerification).toHaveBeenCalledOnce()
  expect(vi.mocked(api.submitVendorVerification).mock.calls[0]![0].draft?.taxProfile).not.toHaveProperty('fiscalYearStartMonth')
})


test('Back to dashboard automatically preserves incomplete form progress', async () => {
  open('/onboarding/verification')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Public Store Name' }), { target: { value: 'Unfinished Store' } })
  fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }))
  expect(await screen.findByText('Limited-Access Vendor Dashboard')).toBeVisible()
  expect(api.saveVendorVerificationDraft).toHaveBeenCalledWith(expect.objectContaining({ formState: expect.stringContaining('Unfinished Store') }))
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
})

test('BIR scan without printed VAT accepts the TIN and leaves VAT for manual review', async () => {
  snapshot.organization = { ...snapshot.organization, business_type: 'SOLE_PROPRIETORSHIP' }
  snapshot.verification = { ...snapshot.verification, tax_profile: { vat_category: 'VAT' }, pending_documents: [
    { requirement_key: 'bir_cor', file_id: 'pending-cor', original_name: 'registration.png', scan_state: 'CLEAN' },
  ] }
  vi.mocked(api.extractVendorBusinessEvidence).mockResolvedValueOnce({
    fileId: 'pending-cor', requirementKey: 'bir_cor', status: 'EXTRACTED', confidence: 0.9,
    suggestions: { tin: '123-456-789-00000', birCorReference: '001RC20250000000001' },
  })
  open('/onboarding/verification')
  expect(await screen.findByText('Required details read. Review them before submitting.')).toBeVisible()
  const tax = screen.getByRole('group', { name: 'Tax Information' })
  expect(within(tax).getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toHaveValue('123-456-789-00000')
  expect(within(tax).getAllByText('Matches scan')).toHaveLength(2)
  const reference = within(tax).getByRole('textbox', { name: 'BIR Certificate of Registration (BIR Form 2303) No.' })
  expect(reference).toHaveAttribute('readonly')
  expect(reference).toHaveAttribute('aria-disabled', 'true')
  expect(reference).toHaveAttribute('tabindex', '-1')
  act(() => reference.focus())
  expect(reference).not.toHaveFocus()
  const vat = within(tax).getByRole('group', { name: 'Value Added Tax Registration Status' })
  expect(within(vat).getByRole('radio', { name: /^VAT Registered$/ })).toBeChecked()
  expect(within(vat).queryByText('Matches scan')).not.toBeInTheDocument()
  expect(within(tax).queryByRole('button', { name: 'Retry scan' })).not.toBeInTheDocument()
  expect(within(tax).queryByText('Couldn’t read the required document details')).not.toBeInTheDocument()
})

test.each([
  { key: 'bir_cor', label: 'BIR Certificate of Registration (BIR Form 2303)', details: ['Taxpayer Identification Number (TIN)'], suggestions: { tin: '123-456-789-00000' } },
  { key: 'business_registration', label: 'SEC Registration', details: ['Company registered name', 'Registered Business Name'], suggestions: { registeredName: 'Sample Construction Supply' } },
  { key: 'lgu_permit', label: "Business Permit (Mayor's Permit)", details: [], suggestions: {} },
] as const)('unreadable $key requires a new file before submission', async ({ key, label, details, suggestions }) => {
  snapshot.organization = { ...snapshot.organization, business_type: 'CORPORATION' }
  snapshot.verification = { ...snapshot.verification, pending_documents: [
    { requirement_key: key, file_id: 'unreadable', original_name: 'unreadable.png' },
  ] }
  vi.mocked(api.extractVendorBusinessEvidence)
    .mockResolvedValueOnce({ fileId: 'unreadable', requirementKey: key, status: 'FAILED', confidence: null, suggestions: {} })
    .mockResolvedValueOnce({ fileId: 'replacement', requirementKey: key, status: 'EXTRACTED', confidence: 0.9, suggestions })
  vi.mocked(api.uploadVendorDocument).mockImplementationOnce(async () => {
    snapshot = { ...snapshot, verification: { ...snapshot.verification, pending_documents: [
      { requirement_key: key, file_id: 'replacement', original_name: 'replacement.png' },
    ] } }
    return { id: 'replacement' } as never
  })

  open('/onboarding/verification')
  const upload = within(await screen.findByRole('group', { name: label }))
  expect(await upload.findByRole('alert')).toHaveTextContent('Couldn’t read the required document details')
  expect(upload.getByRole('button', { name: `Upload another file for ${label}` })).toBeVisible()
  expect(upload.getByLabelText(`Select ${label}`)).toHaveAttribute('aria-invalid', 'true')
  expect(upload.queryByText('unreadable.png')).not.toBeInTheDocument()
  expect(upload.queryByText('No file selected')).not.toBeInTheDocument()
  expect(upload.queryByRole('button', { name: 'View saved document' })).not.toBeInTheDocument()
  expect(upload.queryByRole('button', { name: 'Retry scan' })).not.toBeInTheDocument()
  for (const name of details) expect(screen.queryByRole('textbox', { name })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '4 Privacy, Review and Submit' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Submit for Admin Review' }))
  expect(await screen.findByText('Upload another file for each unreadable document before submitting.')).toBeVisible()
  expect(api.submitVendorVerification).not.toHaveBeenCalled()

  fireEvent.change(upload.getByLabelText(`Select ${label}`), { target: { files: [new File(['image'], 'replacement.png', { type: 'image/png' })] } })
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  expect(await upload.findByText('Required details read. Review them before submitting.')).toBeVisible()
  expect(upload.getByRole('button', { name: 'View saved document' })).toBeVisible()
  expect(upload.queryByRole('alert')).not.toBeInTheDocument()
  for (const name of details) expect(screen.getByRole('textbox', { name })).toBeVisible()
})

test('multiple invalid fields have their own errors and retain the selected document', async () => {
  reviewedDocuments('identity_evidence')
  snapshot.verification = { ...snapshot.verification, legal_identity: { id_type: 'PASSPORT' } }
  snapshot.organization = { ...snapshot.organization, business_type: 'SOLE_PROPRIETORSHIP' }
  vi.mocked(api.extractVendorBusinessEvidence).mockResolvedValueOnce({ fileId: 'pending', requirementKey: 'business_registration', status: 'EXTRACTED', confidence: 0.9, suggestions: { registeredName: 'Sample Store' } })
  vi.mocked(api.uploadVendorDocument).mockImplementationOnce(async () => {
    snapshot = { ...snapshot, verification: { ...snapshot.verification, pending_documents: [
      { requirement_key: 'business_registration', file_id: 'pending', original_name: 'keep.png', scan_state: 'CLEAN' },
    ] } }
    return { id: 'pending' } as never
  })
  open('/onboarding/verification')
  const input = await screen.findByLabelText('Select DTI Registration')
  fireEvent.change(input, { target: { files: [new File(['image'], 'keep.png', { type: 'image/png' })] } })
  fireEvent.click(screen.getByRole('button', { name: '1 Business Information' }))
  await waitFor(() => expect(api.extractVendorBusinessEvidence).toHaveBeenCalledWith('pending'), { timeout: 3_000 })
  expect(await screen.findByText('Required details read. Review them before submitting.')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: '4 Privacy, Review and Submit' }))
  fireEvent.click(await screen.findByRole('checkbox', { name: /I acknowledge/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Submit for Admin Review' }))
  const surname = await screen.findByRole('textbox', { name: 'Surname' })
  expect(surname).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByRole('textbox', { name: 'First name' })).toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('individual_surname-error')).toHaveTextContent('Please complete this field.')
  expect(document.getElementById('individual_first_name-error')).toHaveTextContent('Please complete this field.')
  expect(screen.getByText(/keep.png/)).toBeVisible()
})


test('pending document verification needs no additional Owner tax confirmation', async () => {
  snapshot.verification = { ...snapshot.verification, status: 'PENDING_VERIFICATION', representative: { same_as_owner: true }, authority_review: { decision: 'APPROVED', scope: 'TAX_DECLARATIONS' }, tax_profile: { owner_attested: false } }
  snapshot.sections = { STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'PENDING_VERIFICATION', complete: 1, total: 2, progress: { complete: 1, total: 2 }, steps: [{ id: 'authority', key: 'authority_to_act', label: 'Authority to Act', level: 'REQUIRED', status: 'APPROVED', lockVersion: 1 }] } }
  open('/onboarding/verification')
  expect(await screen.findByText('Business information and documentation successfully submitted.')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Confirm tax declaration' })).not.toBeInTheDocument()
  expect(api.saveVendorVerificationDraft).not.toHaveBeenCalled()
  expect(api.submitVendorVerification).not.toHaveBeenCalled()
  expect(api.uploadVendorDocument).not.toHaveBeenCalled()
})

test('tax registration collects evidence without an Owner attestation checkbox', async () => {
  open('/onboarding/verification')
  await screen.findByRole('heading', { name: 'Store Verification', level: 1 })
  expect(screen.queryByRole('checkbox', { name: /attest that this tax information/ })).not.toBeInTheDocument()
  expect(screen.queryByText(/Organizational tax attestation requires/)).not.toBeInTheDocument()
})


test('submitted information is read-only but its document previews remain available', async () => {
  snapshot.verification = { ...snapshot.verification, status: 'PENDING_VERIFICATION', documents: [{ requirement_key: 'business_registration', status: 'SUBMITTED', version: 1, original_name: 'submitted.pdf', file_id: 'submitted-file' }] }
  open('/onboarding/verification')
  fireEvent.click(await screen.findByRole('button', { name: 'Review submitted information' }))
  expect(screen.getByRole('textbox', { name: 'Public Store Name' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'View submitted document' })).toBeEnabled()
  expect(screen.queryByLabelText('Select Business Registration')).not.toBeInTheDocument()
})


test('fulfillment hides delivery for pickup and retains progressive vehicle edits', async () => {
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: '2 Fulfillment Configuration' }))
  fireEvent.click(screen.getByRole('radio', { name: 'Yes' }))
  fireEvent.click(screen.getByRole('radio', { name: 'Vendor Delivery Only' }))
  expect(screen.queryByRole('textbox', { name: 'Vehicle Name' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Vehicle Category' }), { target: { value: 'TRUCK' } })
  expect(screen.queryByRole('textbox', { name: 'Vehicle Name' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Vehicle Type' }), { target: { value: 'FLATBED_TRUCK' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Vehicle Name' }), { target: { value: 'Delivery truck' } })
  fireEvent.click(screen.getByRole('radio', { name: 'Self-Pickup Only' }))
  expect(screen.queryByRole('region', { name: 'Delivery Configuration' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('radio', { name: 'No' }))
  fireEvent.submit(document.getElementById('setup-draft')!)
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledOnce())
  const pickup = vi.mocked(api.saveVendorSetupDraft).mock.calls[0]?.[0]
  expect(pickup).toMatchObject({ bulkCapability: false, fulfillmentMethod: 'SELF_PICKUP' })
  expect(pickup).not.toHaveProperty('delivery')
  expect(pickup).not.toHaveProperty('vehicles')
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  expect(screen.getByRole('textbox', { name: 'Vehicle Name' })).toHaveValue('Delivery truck')
  expect(screen.queryByLabelText('Delivery radius (km)')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Vehicle maximum distance (km)')).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Vehicle Type' }), { target: { value: 'CONCRETE_MIXER' } })
  expect(screen.getByRole('spinbutton', { name: 'Mixer Capacity (m³)' })).toBeVisible()
  expect(screen.queryByRole('spinbutton', { name: 'Cargo Length (m)' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Add delivery vehicle' }))
  expect(screen.getAllByRole('combobox', { name: 'Vehicle Category' })).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Remove vehicle 2' }))
  expect(screen.getAllByRole('combobox', { name: 'Vehicle Category' })).toHaveLength(1)
  fireEvent.submit(document.getElementById('setup-draft')!)
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(2))
  expect(vi.mocked(api.saveVendorSetupDraft).mock.calls[1]?.[0].formState).toContain('CONCRETE_MIXER')
  expect(screen.queryByRole('button', { name: 'Save setup draft' })).not.toBeInTheDocument()
})

test.each(['SELF_PICKUP', 'VENDOR_DELIVERY', 'BOTH'])('saved %s selection controls delivery visibility on return', async method => {
  snapshot.setup = { ...snapshot.setup, profile: { fulfillment_method: method, bulk_capability: true } }
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: '2 Fulfillment Configuration' }))
  expect(screen.getByRole('radio', { name: 'Yes' })).toBeChecked()
  if (method === 'SELF_PICKUP') expect(screen.queryByRole('region', { name: 'Delivery Configuration' })).not.toBeInTheDocument()
  else expect(screen.getByRole('region', { name: 'Delivery Configuration' })).toBeVisible()
})


test('Finish Later saves and restores an unfinished vehicle and failed dashboard saving stays on setup', async () => {
  vi.mocked(api.saveVendorSetupDraft).mockImplementation(async draft => {
    snapshot = { ...snapshot, setup: { ...snapshot.setup, profile: { ...snapshot.setup.profile, fulfillment_method: draft.fulfillmentMethod }, form_state: JSON.parse(draft.formState ?? '{}') } }
    return snapshot
  })
  open('/onboarding/setup')
  fireEvent.click(await screen.findByRole('button', { name: '2 Fulfillment Configuration' }))
  fireEvent.click(screen.getByRole('radio', { name: 'Vendor Delivery Only' }))
  fireEvent.change(screen.getByRole('combobox', { name: 'Vehicle Category' }), { target: { value: 'TRUCK' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vehicle Type' }), { target: { value: 'FLATBED_TRUCK' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Vehicle Name' }), { target: { value: 'Unfinished truck' } })
  fireEvent.click(screen.getByRole('button', { name: 'Finish Later' }))
  await screen.findByText('Limited-Access Vendor Dashboard')
  expect(vi.mocked(api.saveVendorSetupDraft).mock.calls.at(-1)?.[0]).not.toHaveProperty('vehicles')
  fireEvent.click(screen.getByRole('link', { name: 'Continue Store Setup' }))
  fireEvent.click(await screen.findByRole('button', { name: '2 Fulfillment Configuration' }))
  expect(screen.getByRole('textbox', { name: 'Vehicle Name' })).toHaveValue('Unfinished truck')
  fireEvent.change(screen.getByRole('textbox', { name: 'Vehicle Name' }), { target: { value: 'Still unfinished' } })
  vi.mocked(api.saveVendorSetupDraft).mockRejectedValueOnce(new Error('Offline'))
  fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }))
  await screen.findByRole('alert')
  expect(screen.getByRole('heading', { level: 1, name: 'Store Setup' })).toBeVisible()
})


test('Store Profile combines business evidence, removes duplicate tabs and persists Vacation Mode', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 7, business_type: 'CORPORATION' }
  snapshot.verification = { status: 'APPROVED', documents: [
    { requirement_key: 'lgu_permit', file_id: 'file-1', original_name: 'permit.pdf', version: 1, review: { decision: 'APPROVED', expiration_kind: 'DATE', verified_expiration_date: '2027-12-31', remarks: 'Verified by Admin' } },
    { requirement_key: 'bir_cor', file_id: 'file-2', original_name: 'bir.pdf', version: 2, review: { decision: 'APPROVED', expiration_kind: 'NO_EXPIRATION' } },
    { requirement_key: 'business_registration', file_id: 'file-3', original_name: 'registration.pdf', version: 3, review: { decision: 'CHANGES_REQUIRED', expiration_kind: 'DATE', verified_expiration_date: '2028-02-14' } },
  ], address: { street: 'Example street', city_municipality: 'Quezon City', postal_code: '1100' } }
  snapshot.sections = { STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Verification', status: 'APPROVED', complete: 2, total: 3, progress: { complete: 2, total: 3 }, steps: [
    { id: 'permit', key: 'lgu_permit', label: 'LGU permit', level: 'REQUIRED', status: 'APPROVED', lockVersion: 1 },
    { id: 'bir', key: 'bir_cor', label: 'BIR Form 2303', level: 'REQUIRED', status: 'APPROVED', lockVersion: 1 },
    { id: 'registration', key: 'business_registration', label: 'Business registration', level: 'REQUIRED', status: 'CHANGES_REQUIRED', lockVersion: 1 },
  ] } }
  snapshot.setup = { status: 'COMPLETED', vacation_mode: false }
  vi.mocked(api.saveVendorSetupDraft).mockImplementation(async draft => ({ ...snapshot, setup: { ...snapshot.setup, vacation_mode: draft.vacationMode === true, vacation_status: draft.vacationMode ? 'ACTIVE' : 'OFF', vacation_starts_on: draft.vacationStartsOn ?? null, vacation_ends_on: draft.vacationEndsOn ?? null } }))
  open('/store-profile')
  await screen.findByRole('heading', { name: 'Sample Supply' })
  expect(screen.queryByRole('button', { name: 'Primary Contact' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Documents' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: 'Business Information' }))
  const documents = within(screen.getByRole('complementary', { name: 'Business documents' }))
  const renewals = within(screen.getByRole('region', { name: 'Document renewals' }))
  expect(renewals.getByText('December 31, 2027')).toHaveAttribute('datetime', '2027-12-31')
  expect(renewals.queryByText('February 14, 2028')).not.toBeInTheDocument()
  expect(documents.getByText('No expiration')).toBeVisible()
  expect(documents.getAllByRole('button', { name: 'View document' })).toHaveLength(3)
  fireEvent.click(screen.getByRole('tab', { name: 'Store Location' }))
  expect(screen.getByText('No registered map pin is available. Update your registered address in Business Information.')).toBeVisible()
  fireEvent.click(screen.getByRole('tab', { name: 'Vacation Mode' }))
  fireEvent.click(screen.getByRole('button', { name: 'Turn on Vacation Mode' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Set up Vacation Mode' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Turn on Vacation Mode' }))
  expect(dialog.getByText('Choose the first day of Vacation Mode.')).toBeVisible()
  expect(dialog.getByText('Choose the last day of Vacation Mode.')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  fireEvent.change(dialog.getByLabelText(/First day/), { target: { value: '2099-01-12' } })
  fireEvent.change(dialog.getByLabelText(/Last day/), { target: { value: '2099-01-10' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Turn on Vacation Mode' }))
  expect(dialog.getByText('The end date must be on or after the start date.')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  fireEvent.change(dialog.getByLabelText(/Last day/), { target: { value: '2099-01-14' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Turn on Vacation Mode' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith({ organizationLockVersion: 7, vacationMode: true, vacationStartsOn: '2099-01-12', vacationEndsOn: '2099-01-14' }))
  expect(await screen.findByRole('button', { name: 'Turn off Vacation Mode' })).toBeVisible()
  expect(screen.getByText('On until January 14, 2099')).toBeVisible()
  expect(screen.getByText('January 12, 2099')).toBeVisible()
})

test('a scheduled Vacation Mode can be cancelled and a past start date is refused', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 7 }
  snapshot.setup = { status: 'COMPLETED', vacation_mode: false, vacation_status: 'SCHEDULED', vacation_starts_on: '2099-01-12', vacation_ends_on: '2099-01-14' }
  vi.mocked(api.saveVendorSetupDraft).mockImplementation(async () => ({ ...snapshot, setup: { status: 'COMPLETED', vacation_mode: false, vacation_status: 'OFF', vacation_starts_on: null, vacation_ends_on: null } }))
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Vacation Mode' }))
  expect(screen.getByText('Scheduled')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Edit dates' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Edit Vacation Mode dates' }))
  expect(dialog.getByLabelText(/First day/)).toHaveValue('2099-01-12')
  fireEvent.change(dialog.getByLabelText(/First day/), { target: { value: '2020-01-01' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Save dates' }))
  expect(dialog.getByText('The start date cannot be in the past.')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cancel Vacation Mode' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith({ organizationLockVersion: 7, vacationMode: false }))
  expect(await screen.findByRole('button', { name: 'Turn on Vacation Mode' })).toBeVisible()
})

test('Store Hours show a read-only week and are edited in a pop-up', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 7 }
  snapshot.setup = { status: 'COMPLETED', operating_schedule: Array.from({ length: 7 }, (_, index) => ({ day_of_week: index + 1, status: index === 6 ? 'CLOSED' : 'OPEN', opens_at: index === 6 ? null : '08:00', closes_at: index === 6 ? null : '17:00' })) }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Operating Hours' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Monday status' })).not.toBeInTheDocument()
  const hours = within(screen.getByRole('region', { name: 'Store Hours' }))
  expect(hours.getAllByText('8:00 AM – 5:00 PM')).toHaveLength(6)
  expect(hours.getByText('Closed')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Edit Store Hours' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Edit Store Hours' }))
  fireEvent.change(dialog.getByLabelText('Monday closing time'), { target: { value: '06:00' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Save Store Hours' }))
  expect(dialog.getByText('Enter an opening time and a later closing time.')).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  fireEvent.change(dialog.getByLabelText('Monday closing time'), { target: { value: '18:00' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Save Store Hours' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ organizationLockVersion: 7, operatingSchedule: expect.arrayContaining([{ dayOfWeek: 1, status: 'OPEN', opensAt: '08:00', closesAt: '18:00' }, { dayOfWeek: 7, status: 'CLOSED', opensAt: null, closesAt: null }]) })))
  expect(await screen.findByText('Store Hours saved to your public Store Profile.')).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('Store Profile edits fulfillment directly and saves before switching sections', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 7 }
  snapshot.setup = { status: 'COMPLETED', profile: { bulk_capability: false, fulfillment_method: 'SELF_PICKUP' } }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Fulfillment Configuration' }))
  expect(screen.queryByRole('link', { name: 'Update fulfillment configuration' })).not.toBeInTheDocument()
  expect(screen.getByRole('radio', { name: 'No' })).toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Yes' }))
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  expect(screen.queryByText('Service coverage')).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Coverage notes' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: 'Store Information' }))
  await waitFor(() => expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ organizationLockVersion: 7, bulkCapability: true, fulfillmentMethod: 'BOTH' })))
  expect(await screen.findByRole('heading', { name: 'Public store information' })).toBeVisible()
})

async function openFulfillmentPayments(method = 'SELF_PICKUP') {
  snapshot.activation.status = 'ACTIVE'
  snapshot.permissions.push('payments.configure')
  snapshot.setup = { status: 'COMPLETED', profile: { bulk_capability: false, fulfillment_method: method } }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Fulfillment Configuration' }))
  await waitFor(() => expect(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' })).toBeEnabled())
  return {
    cod: screen.getByRole('checkbox', { name: /Accept Cash on Delivery/ }),
    inStore: screen.getByRole('checkbox', { name: /Accept In-Store Payment/ }),
  }
}

test('physical payments follow fulfillment selection and cannot be manually checked or unchecked', async () => {
  const { cod, inStore } = await openFulfillmentPayments()
  expect(cod).not.toBeChecked()
  expect(inStore).toBeChecked()
  expect(cod).toBeDisabled()
  expect(inStore).toBeDisabled()
  cod.click()
  inStore.click()
  expect(cod).not.toBeChecked()
  expect(inStore).toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Vendor Delivery Only' }))
  expect(cod).toBeChecked()
  expect(inStore).not.toBeChecked()
  cod.click()
  inStore.click()
  expect(cod).toBeChecked()
  expect(inStore).not.toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  expect(cod).toBeChecked()
  expect(inStore).toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Self-Pickup Only' }))
  expect(cod).not.toBeChecked()
  expect(inStore).toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  fireEvent.click(screen.getByRole('tab', { name: 'Store Information' }))
  await waitFor(() => expect(finance.updatePhysicalPayments).toHaveBeenCalledWith(4, true, true))
  expect(api.saveVendorSetupDraft).toHaveBeenCalledWith(expect.objectContaining({ fulfillmentMethod: 'BOTH' }))
  expect(await screen.findByRole('heading', { name: 'Public store information' })).toBeVisible()
})

test('automatic physical payment selections save using the returned version', async () => {
  const { cod, inStore } = await openFulfillmentPayments('BOTH')
  expect(cod).toBeChecked()
  expect(inStore).toBeChecked()
  expect(screen.getByRole('button', { name: 'Save fulfillment configuration' })).toBeEnabled()
  fireEvent.click(screen.getByRole('button', { name: 'Save fulfillment configuration' }))
  await screen.findByText('Fulfillment configuration saved. Changes apply to future procurement.')
  expect(finance.updatePhysicalPayments).toHaveBeenCalledWith(4, true, true)
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Save fulfillment configuration' })).toBeDisabled()
  fireEvent.click(screen.getByRole('radio', { name: 'Vendor Delivery Only' }))
  fireEvent.click(screen.getByRole('button', { name: 'Save fulfillment configuration' }))
  await waitFor(() => expect(finance.updatePhysicalPayments).toHaveBeenCalledWith(5, true, false))
})

test('failed payment update keeps fulfillment open and retries only the unsaved payment preferences', async () => {
  vi.mocked(finance.updatePhysicalPayments).mockRejectedValueOnce(new Error('Payment settings unavailable'))
  const { cod, inStore } = await openFulfillmentPayments()
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  fireEvent.click(screen.getByRole('tab', { name: 'Store Information' }))
  expect(await screen.findByText(/Fulfillment saved, but physical payment options were not saved/)).toBeVisible()
  expect(cod).toBeChecked()
  expect(inStore).toBeChecked()
  expect(screen.queryByRole('heading', { name: 'Public store information' })).not.toBeInTheDocument()
  expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('tab', { name: 'Store Information' }))
  expect(await screen.findByRole('heading', { name: 'Public store information' })).toBeVisible()
  expect(api.saveVendorSetupDraft).toHaveBeenCalledTimes(1)
  expect(finance.updatePhysicalPayments).toHaveBeenCalledTimes(2)
})

test('fulfillment payment preferences load with retry and remain disabled until the read succeeds', async () => {
  vi.mocked(finance.getFinanceOverview).mockRejectedValueOnce(new Error('Payment settings unavailable'))
  snapshot.activation.status = 'ACTIVE'
  snapshot.permissions.push('payments.configure')
  snapshot.setup = { status: 'COMPLETED', profile: { bulk_capability: false, fulfillment_method: 'SELF_PICKUP' } }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Fulfillment Configuration' }))
  const retry = await screen.findByRole('button', { name: 'Retry loading payment options' })
  expect(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' })).toBeDisabled()
  expect(screen.getByRole('checkbox', { name: /Accept Cash on Delivery/ })).toBeDisabled()
  expect(finance.updatePhysicalPayments).not.toHaveBeenCalled()
  fireEvent.click(retry)
  await waitFor(() => expect(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' })).toBeEnabled())
  expect(finance.getFinanceOverview).toHaveBeenCalledTimes(2)
})

test('fulfillment avoids Owner payment reads and controls without payments.configure', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.setup = { status: 'COMPLETED', profile: { bulk_capability: false, fulfillment_method: 'SELF_PICKUP' } }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Fulfillment Configuration' }))
  expect(screen.queryByRole('checkbox', { name: /Accept Cash on Delivery/ })).not.toBeInTheDocument()
  expect(finance.getFinanceOverview).not.toHaveBeenCalled()
})

test('Store Profile reaches the dedicated vehicle workspace without duplicating its editor', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 7 }
  snapshot.permissions.push('portal.vehicles', 'vehicles.manage')
  snapshot.setup = { status: 'COMPLETED', profile: { fulfillment_method: 'VENDOR_DELIVERY' } }
  open('/store-profile')
  await screen.findByRole('heading', { name: 'Sample Supply', level: 1 })
  expect(screen.queryByRole('tab', { name: 'Vehicles Management' })).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Vehicle Name' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: 'Vehicles' }))
  expect(await screen.findByRole('heading', { name: 'Vehicles Management' })).toBeVisible()
  expect(api.saveVendorSetupDraft).not.toHaveBeenCalled()
})

test('Store Profile shows the delivery configuration and staff invitation only for delivery methods', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.permissions.push('staff.manage', 'portal.vehicles', 'vehicles.manage')
  snapshot.setup = { status: 'COMPLETED', profile: { bulk_capability: false, fulfillment_method: 'SELF_PICKUP' } }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Fulfillment Configuration' }))
  const delivery = () => screen.queryByRole('region', { name: 'Delivery Configuration' })
  const staff = () => screen.queryByRole('region', { name: 'Fulfillment Staff invitation' })
  expect(delivery()).not.toBeInTheDocument()
  expect(staff()).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('radio', { name: 'Vendor Delivery Only' }))
  expect(delivery()).toBeVisible()
  expect(staff()).toBeVisible()
  expect(screen.getByRole('link', { name: 'Manage Vehicles' })).toHaveAttribute('href', '/vehicles')
  expect(screen.getByRole('link', { name: 'Invite Fulfillment Staff' })).toHaveAttribute('href', '/team?invite=fulfillment')
  expect(screen.queryByRole('region', { name: 'Vendor Delivery Setup' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)' }))
  expect(delivery()).toBeVisible()
  expect(staff()).toBeVisible()
  fireEvent.click(screen.getByRole('radio', { name: 'Self-Pickup Only' }))
  expect(delivery()).not.toBeInTheDocument()
  expect(staff()).not.toBeInTheDocument()
})


test('business updates unlock approved fields and save before changing profile sections', async () => {
  snapshot.activation.status = 'ACTIVE'
  snapshot.organization = { store_name: 'Sample Supply', lock_version: 2, business_type: 'CORPORATION' }
  snapshot.verification = { status: 'APPROVED' }
  open('/store-profile')
  fireEvent.click(await screen.findByRole('tab', { name: 'Business Information' }))
  fireEvent.click(screen.getByRole('button', { name: 'Update information or documents' }))
  const name = await screen.findByRole('textbox', { name: 'Public Store Name' })
  expect(name).not.toBeDisabled()
  fireEvent.change(name, { target: { value: 'Updated Supply' } })
  let finishSave: ((value: api.VendorOnboardingSnapshot) => void) | undefined
  vi.mocked(api.saveVendorVerificationDraft).mockImplementation(() => new Promise(resolve => { finishSave = resolve }))
  fireEvent.click(screen.getByRole('tab', { name: 'Store Location' }))
  await waitFor(() => expect(api.saveVendorVerificationDraft).toHaveBeenCalled())
  expect(screen.queryByRole('heading', { name: 'Store location' })).not.toBeInTheDocument()
  finishSave?.(snapshot)
  expect(await screen.findByRole('heading', { name: 'Store location' })).toBeVisible()
})
