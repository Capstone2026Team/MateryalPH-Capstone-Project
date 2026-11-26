import type { VendorCommissionMonitoring, VendorXenditWallet } from '@materyalph/api-client-ts'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { PaymentAttemptBadge } from '@materyalph/web-ui'
import * as onboarding from '../lib/onboarding-api'
import * as finance from '../lib/finance-api'
import type { FeeStatementDetail, VendorFinanceOverview } from '../lib/finance-api'
import { VendorCommissionPage, VendorEarningsPage, VendorFinancePage, VendorStatementPage, VendorTransactionHistoryPage } from './FinancePages'

const defaultDates = () => ({ from: '2026-11-01', to: '2026-11-30' })
const paymentPeriods = (collected = 0, refunded = 0): Pick<VendorCommissionMonitoring, 'assessmentTotals' | 'currentMonth' | 'annualPayments' | 'monthlyPayments' | 'paymentHistory'> => ({
  assessmentTotals: { materialsValueCentavos: 1000000, estimatedCommissionCentavos: 3250, finalCommissionCentavos: 16000 },
  currentMonth: { label: 'November 2026', endsOn: new Date('2026-11-30'), billsAt: new Date('2026-11-30T16:05:00Z'), accruedCentavos: 16000, heldCentavos: 0 },
  annualPayments: { label: '2026', startsOn: new Date('2026-01-01'), endsOn: new Date('2026-12-31'), resetsAt: new Date('2026-12-31T16:00:00Z'), collectedCentavos: collected * 2, refundedCentavos: refunded * 2, netCollectedCentavos: (collected - refunded) * 2 },
  monthlyPayments: { label: 'November 2026', startsOn: new Date('2026-11-01'), endsOn: new Date('2026-11-30'), resetsAt: new Date('2026-11-30T16:00:00Z'), collectedCentavos: collected, refundedCentavos: refunded, netCollectedCentavos: collected - refunded },
  paymentHistory: { items: [], page: 1, perPage: 10 as const, total: 0, hasMore: false },
})


vi.mock('../lib/onboarding-api', async original => ({ ...await original<typeof import('../lib/onboarding-api')>(), getVendorOnboarding: vi.fn(), getVendorPrivateFileUrl: vi.fn(), acceptVendorCommission: vi.fn() }))
vi.mock('../lib/finance-api', async original => ({ ...await original<typeof import('../lib/finance-api')>(), getFinanceOverview: vi.fn(), updatePhysicalPayments: vi.fn(), listTransactions: vi.fn(),
  getStatement: vi.fn(), payStatement: vi.fn(), refreshFeePayment: vi.fn(), getEarnings: vi.fn(), exportTransactions: vi.fn(), revealTin: vi.fn(), getCommissionMonitoring: vi.fn(), getXenditWallet: vi.fn(), getMonthlyEarnings: vi.fn(), verifyXenditAccount: vi.fn(), changeXenditAccount: vi.fn() }))

function snapshot(permissions: string[]): Awaited<ReturnType<typeof onboarding.getVendorOnboarding>> {
  return ({ stepCompletion: [], lockVersion: 1, requirements: [], drafts: [], organization: { store_name: 'Test Supply' }, welcomeRequired: false, permissions, verification: {}, setup: { status: 'COMPLETED' }, activation: { status: 'ACTIVE', readiness: { ready: true, blockers: [], status: 'READY', ruleVersion: 'test' } }, sections: {} }) as unknown as Awaited<ReturnType<typeof onboarding.getVendorOnboarding>>
}

function overview(overrides: Partial<VendorFinanceOverview> = {}): VendorFinanceOverview {
  return {
    demoLabel: 'DEMO — simulated tax and settlement figures.',
    xenditConnection: { status: 'CONNECTED_TEST', label: 'Connected — TEST', environment: 'TEST', account_contract: 'XENDIT_ACCOUNTS_V2', payment_api: 'XENDIT_PAYMENT_SESSIONS', production_capability: false, note: 'Reused TEST sub-account.' },
    commissionTerms: { accepted: true, version: 1, accepted_at: '2026-09-20T00:00:00Z', rate_label: '2% of completed materials', note: 'Accepted once in Store Verification.' },
    onlineChannels: { provider_ready: true, channels: [
      { code: 'GCASH', display_name: 'GCash', kind: 'EWALLET', available: true, unavailable_reason: null, refund_supported: true, rate_label: '2.3% + 12% VAT on the fee', fee_version: 1 },
      { code: 'QRPH', display_name: 'QR Ph', kind: 'QR', available: false, unavailable_reason: 'REFUND_ROUTE_UNAVAILABLE', refund_supported: false, rate_label: '0%', fee_version: 1 },
    ] },
    physicalPayments: { cod_enabled: false, in_store_enabled: false, lock_version: 0, cod_note: 'Site Delivery only.', in_store_note: 'Self-Pickup only.' },
    refundCapability: { status: 'AVAILABLE_TEST', refund_channels: ['GCash'], note: 'Refunds go to the original payment method.' },
    statements: { outstanding_centavos: 0, next_due_on: null },
    notices: [],
    ...overrides,
  } as VendorFinanceOverview
}

function wallet(overrides: Partial<VendorXenditWallet> = {}): VendorXenditWallet {
  return { environment: 'TEST', currency: 'PHP', balanceStatus: 'AVAILABLE', balanceCentavos: 157025, recordedOnlineCollectionsCentavos: 75000, balanceCheckedAt: new Date('2026-11-23T00:00:00Z'), accountSuffix: 'abc123', year: 2026, currentYear: 2026, earliestYear: 2025,
    accountDetails: { status: 'AVAILABLE', accountId: 'business_test_abc123', businessName: 'BuildSphere Construction Supply', email: 'store@example.test', type: 'OWNED', country: 'PH', providerStatus: 'LIVE', createdAt: new Date('2026-09-25T00:00:00Z'), connectedAt: new Date('2026-09-25T00:00:00Z'), verifiedAt: new Date('2026-11-23T00:00:00Z') },
    annualEarningsCentavos: 750000, months: Array.from({ length: 12 }, (_, index) => ({ month: `2026-${String(index + 1).padStart(2, '0')}`, earningsCentavos: index === 9 ? 750000 : 0, paymentCount: index === 9 ? 2 : 0 })), ...overrides }
}

function monthlyEarnings(): Awaited<ReturnType<typeof finance.getMonthlyEarnings>> {
  return { environment: 'TEST', currency: 'PHP', year: 2026, currentYear: 2026, earliestYear: 2025,
    annualEarningsCentavos: 1000000, months: Array.from({ length: 12 }, (_, index) => ({ month: `2026-${String(index + 1).padStart(2, '0')}`,
      earningsCentavos: index === 9 ? 1000000 : 0, onlineCollectionsCentavos: index === 9 ? 750000 : 0,
      physicalCollectionsCentavos: index === 9 ? 250000 : 0, paymentCount: index === 9 ? 3 : 0 })) }
}

const at = (path: string, element: React.ReactNode, pattern = path) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path={pattern} element={element} />{pattern === '/finance/transactions' && <Route path="/finance" element={<VendorFinancePage />} />}<Route path="/orders" element={<p>Orders page</p>} /></Routes></MemoryRouter>)

function openFigureHelp(title: string) {
  const scope = screen.getByRole('region', { name: 'At a glance' })
  fireEvent.click(within(scope).getByRole('button', { name: `How this is calculated: ${title}` }))
  return within(screen.getByRole('dialog', { name: title }))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-24T04:00:00Z'))
  vi.clearAllMocks()
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValue(snapshot(['portal.orders', 'portal.wallet', 'portal.earnings', 'finance.view', 'finance.pay', 'payments.configure']))
  vi.mocked(onboarding.getVendorPrivateFileUrl).mockResolvedValue({ url: 'https://example.test/logo', expiresAt: new Date() })
  vi.mocked(finance.getEarnings).mockResolvedValue(earnings())
  vi.mocked(finance.getFinanceOverview).mockResolvedValue(overview())
  vi.mocked(finance.getXenditWallet).mockResolvedValue(wallet())
  vi.mocked(finance.getMonthlyEarnings).mockResolvedValue(monthlyEarnings())
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [], total: 0, hasMore: false })
  vi.mocked(finance.getCommissionMonitoring).mockResolvedValue({ hasMore: false, monitoring: {
    ...paymentPeriods(),
    currentPolicy: { id: 'policy-1', version: 1, commissionBasisPoints: 200, rateLabel: '2.00%', effectiveFrom: new Date('2026-10-19T00:00:00Z'), status: 'CURRENT' }, termsAccepted: true,
    summary: { estimatedCentavos: 0, earnedCentavos: 0, creditedCentavos: 0, netEarnedCentavos: 0, unbilledCentavos: 0, draftCentavos: 0, outstandingCentavos: 0, overdueCentavos: 0, collectedCentavos: 0, refundedCentavos: 0, netCollectedCentavos: 0 }, assessments: [],
  } })
})

afterEach(() => vi.useRealTimers())

test('commission monitoring distinguishes estimated fees, earned fees and issued debt and shows each saved rate', async () => {
  vi.mocked(finance.getCommissionMonitoring).mockResolvedValue({ hasMore: false, monitoring: {
    ...paymentPeriods(9000, 1000),
    currentPolicy: { id: 'policy-2', version: 2, termsVersion: 3, commissionBasisPoints: 325, rateLabel: '3.25%', effectiveFrom: new Date('2026-10-19T00:00:00Z'), status: 'CURRENT' }, termsAccepted: true,
    summary: { estimatedCentavos: 3250, earnedCentavos: 20000, creditedCentavos: 4000, netEarnedCentavos: 16000, unbilledCentavos: 16000, draftCentavos: 0, outstandingCentavos: 8000, overdueCentavos: 2000, collectedCentavos: 9000, refundedCentavos: 1000, netCollectedCentavos: 8000 },
    assessments: [{ id: 'assessment-1', orderReference: 'ORD-OLD-RATE', state: 'EARNED', commissionBasisCentavos: 1000000, commissionBasisPoints: 200, estimatedCentavos: 0, earnedCentavos: 20000, creditedCentavos: 4000, netCentavos: 16000, disputeHold: false }],
  } })
  at('/finance/commissions', <VendorCommissionPage />)
  expect(await screen.findByRole('table', { name: 'Commission by order' })).toBeInTheDocument()
  expect(screen.getByText('3.25%')).toBeInTheDocument()
  expect(within(screen.getByRole('table', { name: 'Commission by order' })).getByText('Rate 2.00%')).toBeInTheDocument()
  const orders = within(screen.getByRole('table', { name: 'Commission by order' }))
  expect(orders.getAllByRole('columnheader')).toHaveLength(6)
  for (const name of ['Materials value', 'Estimated commission', 'Commission charged', 'Final commission']) expect(orders.getByRole('columnheader', { name })).toBeInTheDocument()
  expect(orders.getByText('₱10,000.00')).toBeInTheDocument()
  expect(orders.getByText('₱200.00')).toBeInTheDocument()
  expect(orders.getByText('Fee reduction -₱40.00')).toBeInTheDocument()
  expect(orders.getByText('₱160.00')).toBeInTheDocument()
  const monthly = within(screen.getByRole('region', { name: 'This month’s commission' }))
  const totals = within(screen.getByRole('region', { name: 'Monthly commission totals' }))
  for (const name of ['Materials value', 'Estimated commission']) expect(totals.queryByText(name)).not.toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Monthly commission totals' })).getByRole('region', { name: 'This month’s commission' })).toBeInTheDocument()
  expect(monthly.getByText('₱160.00')).toBeInTheDocument()
  expect(monthly.queryByText('November 2026')).not.toBeInTheDocument()
  expect(monthly.getByText('Not due yet')).toBeInTheDocument()
  expect(monthly.getByText('Month ends')).toBeInTheDocument()
  expect(monthly.getByText('Nov 30, 2026')).toBeInTheDocument()
  expect(monthly.getByText(/Dec 1, 2026, 12:05 AM/)).toBeInTheDocument()
  expect(monthly.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument()
  const bills = within(screen.getByRole('region', { name: 'Commission bills' }))
  expect(bills.getByText('₱80.00')).toBeInTheDocument()
  expect(bills.getByText('Includes ₱20.00 overdue.')).toBeInTheDocument()
  expect(bills.getByRole('button', { name: 'History' })).toBeInTheDocument()
  const terms = within(screen.getByRole('region', { name: 'Commission terms' }))
  expect(terms.getByText('Version 3 · Policy v2')).toBeInTheDocument()
  expect(terms.getByText('Automatic issuance')).toBeInTheDocument()
  expect(terms.queryByRole('link', { name: /View Commission Terms/ })).not.toBeInTheDocument()
  expect(screen.queryByText('Annual total commission payment')).not.toBeInTheDocument()
  expect(screen.queryByText('Payment breakdown')).not.toBeInTheDocument()
  expect(screen.queryByText('Current commission balances')).not.toBeInTheDocument()
})

test('monthly order totals cover every page', async () => {
  const base = await vi.mocked(finance.getCommissionMonitoring).getMockImplementation()!()
  let month = base.monitoring.currentMonth
  vi.mocked(finance.getCommissionMonitoring).mockImplementation(async (page = 1) => ({ hasMore: page === 1, monitoring: { ...base.monitoring, currentMonth: month,
    assessments: [{ id: `a-${page}`, orderReference: `MONTH-ORDER-${page}`, state: 'ESTIMATED', commissionBasisCentavos: 10000, commissionBasisPoints: 200, estimatedCentavos: 200, earnedCentavos: 0, creditedCentavos: 0, netCentavos: 0, disputeHold: false }],
    assessmentTotals: { materialsValueCentavos: 30000, estimatedCommissionCentavos: 600, finalCommissionCentavos: 0 },
  } }))
  at('/finance/commissions', <VendorCommissionPage />)
  const totals = within(await screen.findByRole('region', { name: 'Monthly commission totals' }))
  expect(totals.getByRole('heading', { name: 'Total for November 2026' })).toBeInTheDocument()
  expect(totals.getByText('₱0.00')).toBeInTheDocument()
  for (const value of ['₱300.00', '₱6.00']) expect(totals.queryByText(value)).not.toBeInTheDocument()
  const panel = within(screen.getAllByRole('region', { name: 'Commission by order' })[0]!)
  fireEvent.click(panel.getByRole('button', { name: 'Next' }))
  expect(await screen.findByText('MONTH-ORDER-2')).toBeInTheDocument()
  expect(finance.getCommissionMonitoring).toHaveBeenLastCalledWith(2)
  expect(within(screen.getByRole('region', { name: 'Monthly commission totals' })).getByText('₱0.00')).toBeInTheDocument()
  month = { ...month, label: 'December 2026', endsOn: new Date('2026-12-31'), billsAt: new Date('2026-12-31T16:05:00Z') }
  fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
  await waitFor(() => expect(finance.getCommissionMonitoring).toHaveBeenLastCalledWith(1))
  expect(await screen.findByRole('heading', { name: 'Total for December 2026' })).toBeInTheDocument()
  expect(await screen.findByText('MONTH-ORDER-1')).toBeInTheDocument()
})

test('empty monthly orders show zero totals', async () => {
  const base = await vi.mocked(finance.getCommissionMonitoring).getMockImplementation()!()
  vi.mocked(finance.getCommissionMonitoring).mockResolvedValue({ ...base, monitoring: { ...base.monitoring, assessments: [], currentMonth: { ...base.monitoring.currentMonth, accruedCentavos: 0 }, assessmentTotals: { materialsValueCentavos: 0, estimatedCommissionCentavos: 0, finalCommissionCentavos: 0 } } })
  at('/finance/commissions', <VendorCommissionPage />)
  expect(await screen.findByText(/No commission records for November 2026/)).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Monthly commission totals' })).getAllByText('₱0.00')).toHaveLength(1)
})

test('current month separates held commission and refreshes after month-end billing', async () => {
  const base = await vi.mocked(finance.getCommissionMonitoring).getMockImplementation()!()
  vi.mocked(finance.getCommissionMonitoring).mockResolvedValue({ ...base, monitoring: { ...base.monitoring, assessmentTotals: { ...base.monitoring.assessmentTotals, finalCommissionCentavos: 2000 }, currentMonth: { ...base.monitoring.currentMonth, accruedCentavos: 0, heldCentavos: 2000 } } })
  at('/finance/commissions', <VendorCommissionPage />)
  const monthly = within(await screen.findByRole('region', { name: 'This month’s commission' }))
  expect(monthly.getByText('₱20.00')).toBeInTheDocument()
  expect(monthly.getByText('₱0.00')).toBeInTheDocument()
  expect(monthly.getByText('₱20.00 under dispute review is excluded from unbilled commission.')).toBeInTheDocument()
  vi.mocked(finance.getCommissionMonitoring).mockResolvedValue({ ...base, monitoring: { ...base.monitoring, currentMonth: { ...base.monitoring.currentMonth, label: 'December 2026', endsOn: new Date('2026-12-31'), billsAt: new Date('2026-12-31T16:05:00Z'), accruedCentavos: 0 } } })
  fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
  expect(await screen.findByRole('heading', { name: 'Total for December 2026' })).toBeInTheDocument()
  expect(screen.getByText('Dec 31, 2026')).toBeInTheDocument()
})

test('commission monitoring can retry a failed load without offering a payment', async () => {
  const base = await vi.mocked(finance.getCommissionMonitoring).getMockImplementation()!()
  vi.mocked(finance.getCommissionMonitoring).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(base)
  at('/finance/commissions', <VendorCommissionPage />)
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('region', { name: 'This month’s commission' })).toBeInTheDocument()
  expect(finance.payStatement).not.toHaveBeenCalled()
})

test('commission monitoring remains Owner-only', async () => {
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValue(snapshot(['portal.orders']))
  at('/finance/commissions', <VendorCommissionPage />)
  expect(await screen.findByText('Store-wide finance is Owner-only')).toBeInTheDocument()
  expect(finance.getCommissionMonitoring).not.toHaveBeenCalled()
})

test('reviewing commission terms opens a popup with fresh terms and keeps the Vendor in Finance', async () => {
  const current = snapshot(['portal.wallet'])
  const fresh = { ...current, verification: { commission_terms: { accepted: true, can_accept: true, agreement: { id: 'agreement-3', version: 3, content: 'Current published commission agreement' } } } }
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValueOnce(current).mockResolvedValue(fresh)
  at('/finance/commissions', <VendorCommissionPage />)
  const review = await screen.findByRole('button', { name: 'Review Commission Terms' })
  review.focus()
  fireEvent.click(review)
  const dialog = within(screen.getByRole('dialog', { name: 'Review Commission Terms' }))
  expect(await dialog.findByText('Current commission terms accepted for this organization.')).toBeInTheDocument()
  fireEvent.click(dialog.getByText('Read the full commission terms'))
  expect(await dialog.findByRole('region', { name: 'Current commission agreement' })).toHaveTextContent('Current published commission agreement')
  expect(onboarding.getVendorOnboarding).toHaveBeenCalledTimes(2)
  expect(dialog.queryByRole('checkbox')).not.toBeInTheDocument()
  fireEvent.click(dialog.getByRole('button', { name: 'Done' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Commission monitoring' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Review Commission Terms' })).toHaveFocus()
  expect(onboarding.acceptVendorCommission).not.toHaveBeenCalled()
})

test('Finance consent uses the freshly loaded version and organization lock and refreshes fees after acceptance', async () => {
  const current = snapshot(['portal.wallet'])
  const terms = { accepted: false, can_accept: true, agreement: { id: 'agreement-4', version: 4, content: 'Version four commission terms' } }
  const fresh = { ...current, lockVersion: 8, organization: { ...current.organization, lock_version: 7 }, verification: { commission_terms: terms } }
  const accepted = { ...fresh, lockVersion: 9, verification: { commission_terms: { ...terms, accepted: true } } }
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValueOnce(current).mockResolvedValue(fresh)
  let complete!: (value: typeof accepted) => void
  vi.mocked(onboarding.acceptVendorCommission).mockImplementation(() => new Promise(resolve => { complete = resolve }))
  at('/finance/commissions', <VendorCommissionPage />)
  fireEvent.click(await screen.findByRole('button', { name: 'Review Commission Terms' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Review Commission Terms' }))
  const checkbox = await dialog.findByRole('checkbox')
  expect(checkbox).not.toBeChecked()
  expect(checkbox).toBeDisabled()
  fireEvent.click(dialog.getByText('Read the full commission terms'))
  fireEvent.scroll(await dialog.findByRole('region', { name: 'Current commission agreement' }))
  fireEvent.click(checkbox)
  fireEvent.click(dialog.getByRole('button', { name: 'Accept commission terms' }))
  expect(onboarding.acceptVendorCommission).toHaveBeenCalledWith({ organizationLockVersion: 7, agreementVersionId: 'agreement-4', accepted: true })
  expect(dialog.getByRole('button', { name: 'Done' })).toBeDisabled()
  expect(dialog.getByRole('button', { name: 'Close review commission terms' })).toBeDisabled()
  complete(accepted)
  expect(await dialog.findByText('Current commission terms accepted for this organization.')).toBeInTheDocument()
  expect(finance.getCommissionMonitoring).toHaveBeenCalledTimes(2)
  expect(screen.getByRole('heading', { name: 'Commission monitoring' })).toBeInTheDocument()
})

test('failed popup loading offers a retry while keeping commission monitoring open', async () => {
  const current = snapshot(['portal.wallet'])
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValueOnce(current).mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ ...current, verification: { commissionTerms: { accepted: true, agreement: { id: 'agreement-1', version: 1, content: 'Published terms' } } } })
  at('/finance/commissions', <VendorCommissionPage />)
  fireEvent.click(await screen.findByRole('button', { name: 'Review Commission Terms' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Review Commission Terms' }))
  expect(await dialog.findByRole('alert')).toBeInTheDocument()
  fireEvent.click(dialog.getByRole('button', { name: 'Try again' }))
  expect(await dialog.findByText('Current commission terms accepted for this organization.')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Commission monitoring' })).toBeInTheDocument()
})






test('physical payment controls are managed in Store Profile instead of Finance overview', async () => {
  vi.mocked(finance.getFinanceOverview).mockResolvedValue(overview())
  at('/finance', <VendorFinancePage />)
  await screen.findByRole('heading', { name: 'Finance overview', level: 1 })
  expect(screen.queryByRole('heading', { name: 'Physical payments' })).not.toBeInTheDocument()
  expect(screen.queryByRole('checkbox', { name: /Accept Cash on Delivery/ })).not.toBeInTheDocument()
  expect(finance.updatePhysicalPayments).not.toHaveBeenCalled()
})

test('a manager without the finance module sees an owner-only explanation, not finance data', async () => {
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValue(snapshot(['portal.orders', 'orders.confirm']))
  at('/finance', <VendorFinancePage />)
  expect(await screen.findByRole('heading', { name: 'Store-wide finance is Owner-only' })).toBeInTheDocument()
  expect(finance.getFinanceOverview).not.toHaveBeenCalled()
  expect(finance.listTransactions).not.toHaveBeenCalled()
})

test('the Earnings route retains the finance module permission for payment records', async () => {
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValue(snapshot(['portal.earnings']))
  at('/finance/earnings', <VendorEarningsPage />)
  expect(await screen.findByRole('region', { name: 'Financial calculations' })).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Transactions' })).not.toBeInTheDocument()
  expect(finance.listTransactions).not.toHaveBeenCalled()
})

test('Finance overview contains Payments below its reports without a separate Transactions tab', async () => {
  vi.mocked(finance.listTransactions).mockImplementation(async tab => tab === 'PAYMENTS'
    ? { items: [{ id: 'p1', reference: 'ORD-1', purpose: 'FULL_ORDER_PAYMENT', status: 'PAID', gross_centavos: 1000000, buyer_processing_fee_centavos: 26441, evidence_origin: 'SIMULATED', at: '2026-10-02T02:30:00Z' }], hasMore: false, total: 1 }
    : { items: [], hasMore: false, total: 0 })
  at('/finance', <VendorFinancePage />)
  expect(await screen.findByRole('heading', { name: 'Finance overview', level: 1 })).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Transactions' })).not.toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Finance overview' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByRole('tab', { name: /Refunds and adjustments/ })).not.toBeInTheDocument()
  expect(screen.getByText('Use your authorized Xendit dashboard for available funds and money withdrawals.')).toBeInTheDocument()
  expect(screen.queryByText(/Read-only records/)).not.toBeInTheDocument()
  const toolbar = screen.getByRole('heading', { name: 'Payments', level: 2 }).closest('header') as HTMLElement
  expect(within(toolbar).queryByRole('button', { name: 'Last 30 days' })).not.toBeInTheDocument()
  expect(within(toolbar).getByText(/November 2026/)).toBeInTheDocument()
  expect(within(toolbar).getByRole('combobox', { name: 'Status' })).toBeInTheDocument()
  expect(within(toolbar).getByRole('button', { name: 'Export PDF' })).toBeInTheDocument()
  expect(within(toolbar).getByRole('button', { name: 'Export CSV' })).toBeInTheDocument()
  expect(screen.queryByText('DEMO — No real funds or BIR filing')).not.toBeInTheDocument()
  const table = await screen.findByRole('table', { name: 'Payments' })
  const reports = await screen.findByRole('region', { name: 'Financial calculations' })
  expect(screen.getByRole('tabpanel', { name: 'Finance overview' })).toContainElement(table)
  expect(reports.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(within(table).getByText('Paid — verified by provider')).toBeInTheDocument()
  expect(within(table).getByText('₱10,000.00')).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: /Physical receipts/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: /Remittances and withholding tax/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: /^Payments/ })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: /^Payments$/ })).toBeInTheDocument()
  expect(screen.queryByText('Not assessed')).not.toBeInTheDocument()
  expect(screen.queryByText(/balance:/i)).not.toBeInTheDocument()
})

test('selecting a month resets payment pagination and CSV exports use the whole selected month', async () => {
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [{ id: 'refund-1', reference: 'ORD-1', amount_centavos: 100, state: 'PENDING', at: '2026-10-09T00:00:00Z' }], hasMore: false, total: 1 })
  vi.mocked(finance.exportTransactions).mockRejectedValue(new Error('Export offline'))
  at('/finance/transactions?tab=REMITTANCES&page=3', <VendorTransactionHistoryPage />, '/finance/transactions')
  await screen.findByRole('table', { name: 'Payments' })
  expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 3, defaultDates())
  fireEvent.click(await screen.findByRole('button', { name: 'October 2026' }))
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from: '2026-10-01', to: '2026-10-31' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
  await waitFor(() => expect(finance.exportTransactions).toHaveBeenCalledWith('PAYMENTS', { from: '2026-10-01', to: '2026-10-31' }))
})

test('commission statements move into monitoring and old Transactions links retain dates and page', async () => {
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [{ id: 's1', payable: true, reference: 'SAMPLE-STMT-202610', period_start: '2026-10-01', due_on: '2026-11-15', state: 'ISSUED', outstanding_centavos: 20000 }], total: 50, hasMore: true })
  render(<MemoryRouter initialEntries={['/finance/transactions?tab=STATEMENTS&page=3&from=2026-10-01']}><Routes>
    <Route path="/finance/transactions" element={<VendorTransactionHistoryPage />} />
    <Route path="/finance/commissions" element={<VendorCommissionPage />} />
  </Routes></MemoryRouter>)
  const statements = within(await screen.findByRole('region', { name: 'Commission bills' }))
  expect(await statements.findByRole('link', { name: /SAMPLE-STMT-202610/ })).toHaveAttribute('href', '/finance/statements/s1?from=2026-10-01&statement_page=3')
  expect(finance.listTransactions).toHaveBeenCalledWith('STATEMENTS', 3, { statementState: 'NOT_PAID' })
  expect(statements.getByRole('button', { name: 'Export PDF' })).toBeInTheDocument()
  expect(statements.getByRole('button', { name: 'Export CSV' })).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Commission statements' })).not.toBeInTheDocument()
  fireEvent.click(statements.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.listTransactions).toHaveBeenCalledWith('STATEMENTS', 4, { statementState: 'NOT_PAID' }))
})

test('old transaction links open Finance overview at Payments and preserve dates, status and pagination', async () => {
  function Location() {
    const { pathname, search, hash } = useLocation()
    return <output aria-label="Current location">{pathname}{search}{hash}</output>
  }
  render(<MemoryRouter initialEntries={['/finance/transactions?tab=REMITTANCES&page=3&status=FAILED&from=2026-10-01&to=2026-10-31']}>
    <Location />
    <Routes>
      <Route path="/finance/transactions" element={<VendorTransactionHistoryPage />} />
      <Route path="/finance" element={<VendorFinancePage />} />
    </Routes>
  </MemoryRouter>)
  expect(await screen.findByRole('heading', { name: 'Finance overview', level: 1 })).toBeInTheDocument()
  expect(screen.getByLabelText('Current location')).toHaveTextContent('/finance?tab=PAYMENTS&page=3&status=FAILED&from=2026-10-01&to=2026-10-31#finance-transactions')
  await waitFor(() => expect(finance.listTransactions).toHaveBeenCalledWith('PAYMENTS', 3, { status: 'FAILED', from: '2026-10-01', to: '2026-10-31' }))
})

test('paid statement history opens on demand, filters and pages on the server, and keeps return context', async () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
  vi.mocked(finance.listTransactions).mockImplementation(async (_tab, _page, filters) => filters?.statementState === 'PAID'
    ? { items: [{ id: 'paid-1', reference: 'SAMPLE-PAID-1', state: 'PAID', period_start: '2026-10-01', issued_on: '2026-11-02', paid_centavos: 5120 }], total: 30, hasMore: true }
    : { items: [{ id: 'due-1', reference: 'SAMPLE-DUE-1', state: 'ISSUED', period_start: '2026-10-01', due_on: '2026-11-15', outstanding_centavos: 5120 }], total: 1, hasMore: false })
  at('/finance/commissions', <VendorCommissionPage />)
  const panel = within(await screen.findByRole('region', { name: 'Commission bills' }))
  expect(await panel.findByRole('link', { name: /SAMPLE-DUE-1/ })).toBeVisible()
  expect(panel.queryByRole('button', { name: 'All dates' })).not.toBeInTheDocument()
  expect(finance.listTransactions).not.toHaveBeenCalledWith('STATEMENTS', expect.anything(), expect.objectContaining({ statementState: 'PAID' }))
  fireEvent.click(panel.getByRole('button', { name: 'History' }))
  const history = within(await screen.findByRole('dialog', { name: 'Commission statement history' }))
  expect(await history.findByRole('link', { name: 'SAMPLE-PAID-1' })).toHaveAttribute('href', '/finance/statements/paid-1?statement_history=1')
  expect(history.getByText('₱51.20')).toBeVisible()
  expect(history.queryByText('SAMPLE-DUE-1')).not.toBeInTheDocument()
  fireEvent.click(history.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('STATEMENTS', 2, { statementState: 'PAID' }))
  fireEvent.click(history.getByRole('button', { name: 'All dates' }))
  fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-11-01' } })
  fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-11-30' } })
  fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('STATEMENTS', 1, { statementState: 'PAID', from: '2026-11-01', to: '2026-11-30' }))
  expect(history.getByRole('link', { name: 'SAMPLE-PAID-1' })).toHaveAttribute('href', '/finance/statements/paid-1?statement_history=1&from=2026-11-01&to=2026-11-30&date_label=Custom+range')
  expect(history.getByRole('button', { name: 'Export PDF' })).toBeVisible()
  expect(history.getByRole('button', { name: 'Export CSV' })).toBeVisible()
  fireEvent.click(history.getByRole('button', { name: 'Close commission statement history' }))
  expect(screen.queryByRole('dialog', { name: 'Commission statement history' })).not.toBeInTheDocument()
  expect(panel.getByRole('link', { name: /SAMPLE-DUE-1/ })).toBeVisible()
})

test('paid history retries a failed load and explains an empty filtered range', async () => {
  vi.mocked(finance.listTransactions).mockImplementation(async (_tab, _page, filters) => {
    if (filters?.statementState === 'PAID') throw new Error('History offline')
    return { items: [], hasMore: false, total: 0 }
  })
  at('/finance/commissions?statement_history=1&from=2026-11-01', <VendorCommissionPage />, '/finance/commissions')
  const history = within(await screen.findByRole('dialog', { name: 'Commission statement history' }))
  expect(await history.findByText('History offline')).toBeVisible()
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [], hasMore: false, total: 0 })
  fireEvent.click(history.getByRole('button', { name: 'Try again' }))
  expect(await history.findByText('No paid commission statements in these dates.')).toBeVisible()
})


test('the Payments status dropdown filters on the server, resets pagination, rides along with exports and clears with the tab', async () => {
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [{ id: 'p1', reference: 'ORD-1', purpose: 'FULL_ORDER_PAYMENT', status: 'FAILED', gross_centavos: 29305, evidence_origin: 'SIMULATED', at: '2026-10-07T03:47:00Z' }], hasMore: false, total: 1 })
  vi.mocked(finance.exportTransactions).mockResolvedValue(new Blob(['csv']))
  URL.createObjectURL = vi.fn(() => 'blob:test'); URL.revokeObjectURL = vi.fn()
  at('/finance/transactions?page=2', <VendorTransactionHistoryPage />, '/finance/transactions')
  await screen.findByRole('table', { name: 'Payments' })
  const dropdown = screen.getByRole('combobox', { name: 'Status' })
  expect(within(dropdown).getAllByRole('option').map(option => option.textContent)).toEqual(expect.arrayContaining(['All statuses', 'Failed — not charged', 'Paid — refunded', 'Paid — verified by provider']))
  fireEvent.change(dropdown, { target: { value: 'FAILED' } })
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { ...defaultDates(),  status: 'FAILED' }))
  expect(screen.getByRole('button', { name: /Failed — not charged/ })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
  await waitFor(() => expect(finance.exportTransactions).toHaveBeenCalledWith('PAYMENTS', { ...defaultDates(),  status: 'FAILED' }))

})


test.each([
  ['REFUNDED', 'Paid — refunded', 10000, '₱0.00'],
  ['PARTIALLY_REFUNDED', 'Paid — partially refunded', 4000, '₱60.00'],
  ['REFUND_PENDING', 'Paid — refund pending', 0, '₱100.00'],
  ['REFUND_FAILED', 'Paid — refund failed', 0, '₱100.00'],
])('payment history shows %s independently of the verified capture and displays the net amount', async (refundState, label, refunded, net) => {
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [{ id: 'p1', reference: 'ORD-REFUND', purpose: 'FULL_ORDER_PAYMENT', status: 'PAID', refund_state: refundState,
    gross_centavos: 10000, buyer_processing_fee_centavos: 0, refunded_centavos: refunded, net_collected_centavos: 10000 - refunded, evidence_origin: 'SIMULATED', at: '2026-10-02T02:30:00Z' }], hasMore: false, total: 1 })
  at('/finance/transactions', <VendorTransactionHistoryPage />)
  const table = await screen.findByRole('table', { name: 'Payments' })
  expect(within(table).getByText(label)).toBeInTheDocument()
  expect(within(table).getByRole('columnheader', { name: 'Refunded' })).toBeInTheDocument()
  expect(within(table).getByRole('columnheader', { name: 'Net collected' })).toBeInTheDocument()
  const cells = within(within(table).getAllByRole('row')[1]!).getAllByRole('cell')
  expect(cells[1]).toHaveTextContent('₱100.00')
  expect(cells[2]).toHaveTextContent(refunded > 0 ? `-₱${(refunded / 100).toFixed(2)}` : '₱0.00')
  expect(cells[2]).not.toHaveTextContent('-₱0.00')
  expect(cells[3]).toHaveTextContent(net)
})

test('Payments lists Cash on Delivery and In-Store orders beside online payments, with what is still owed', async () => {
  vi.mocked(finance.listTransactions).mockResolvedValue({ items: [
    { id: 'o1', kind: 'PHYSICAL', order_id: 'order-cod', reference: 'ORD-COD', purpose: 'CASH_ON_DELIVERY', status: 'PHYSICAL_TO_RECORD', refund_state: 'NOT_REQUESTED', gross_centavos: 2905250, buyer_processing_fee_centavos: 0,
      refunded_centavos: 0, net_collected_centavos: 0, collected_centavos: 0, remaining_centavos: 2905250, channel: 'CASH_ON_DELIVERY', evidence_origin: 'VENDOR_RECORD', at: '2026-10-20T02:30:00Z' },
    { id: 'o2', kind: 'PHYSICAL', reference: 'ORD-STORE', purpose: 'IN_STORE_PAYMENT', status: 'PHYSICAL_COLLECTED', refund_state: 'NOT_REQUESTED', gross_centavos: 100000, buyer_processing_fee_centavos: 0,
      refunded_centavos: 0, net_collected_centavos: 100000, collected_centavos: 100000, remaining_centavos: 0, channel: 'IN_STORE', evidence_origin: 'VENDOR_RECORD', at: '2026-10-19T02:30:00Z' },
    { id: 'p1', kind: 'ONLINE', order_id: 'order-online', reference: 'ORD-ONLINE', purpose: 'FULL_ORDER_PAYMENT', status: 'PAID', refund_state: 'NOT_REQUESTED', gross_centavos: 28550, buyer_processing_fee_centavos: 755,
      refunded_centavos: 0, net_collected_centavos: 28550, evidence_origin: 'XENDIT_TEST', at: '2026-10-18T02:30:00Z' },
    { id: 'released', kind: 'PHYSICAL', reference: 'ORD-CANCELLED', purpose: 'CASH_ON_DELIVERY', status: 'PHYSICAL_RELEASED', gross_centavos: 117360,
      net_collected_centavos: 0, remaining_centavos: 117360, channel: 'CASH_ON_DELIVERY', evidence_origin: 'VENDOR_RECORD' },
  ], hasMore: false, total: 4 })
  at('/finance/transactions', <VendorTransactionHistoryPage />)
  const rows = within(await screen.findByRole('table', { name: 'Payments' })).getAllByRole('row')
  expect(screen.getByRole('link', { name: 'ORD-COD' })).toHaveAttribute('href', '/orders/order-cod')
  expect(screen.getByRole('link', { name: 'ORD-ONLINE' })).toHaveAttribute('href', '/orders/order-online')
  expect(rows[1]).toHaveTextContent('Cash on Delivery'); expect(rows[1]).toHaveTextContent('Handed over — cash not recorded'); expect(rows[1]).toHaveTextContent('₱29,052.50 still owed'); expect(rows[1]).toHaveTextContent('COD · Vendor record')
  expect(rows[2]).toHaveTextContent('Collected — Vendor record'); expect(rows[2]).toHaveTextContent('In-Store · Vendor record'); expect(rows[2]).not.toHaveTextContent('still owed')
  expect(rows[3]).toHaveTextContent('Paid — verified by provider')
  expect(rows[3]).not.toHaveTextContent('E-wallet transaction fee')
  expect(rows[3]).toHaveTextContent('₱285.50')
  expect(rows[3]).not.toHaveTextContent('₱293.05')
  expect(rows[3]).not.toHaveTextContent('-₱7.55')
  expect(rows[1]).toHaveClass('mp-finance-payment-physical')
  expect(within(rows[1]!).getByText('Physical payment')).toBeInTheDocument()
  expect(rows[3]).toHaveClass('mp-finance-payment-online')
  expect(within(rows[3]!).getByText('Online payment')).toBeInTheDocument()
  expect(rows[4]).toHaveTextContent('No longer due')
  expect(rows[4]).not.toHaveTextContent('still owed')
  expect(rows[4]).toHaveTextContent('₱1,173.60')
  fireEvent.change(screen.getByRole('combobox', { name: 'Status' }), { target: { value: 'PHYSICAL_TO_RECORD' } })
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { ...defaultDates(),  status: 'PHYSICAL_TO_RECORD' }))
})


test.each([
  ['REFUND_PENDING', 'Late capture — refund queued'],
  ['REFUNDED', 'Late capture — refunded'],
  ['REFUND_FAILED', 'Late capture — refund failed'],
])('late capture retains its technical context for %s', (refundState, label) => {
  render(<PaymentAttemptBadge status="CAPTURED_LATE_REFUND_PENDING" refundStatus={refundState} />)
  expect(screen.getByText(label)).toBeInTheDocument()
})

const statement: FeeStatementDetail = {
  id: 's1', payable: true, reference: 'SAMPLE-STMT-202610-ABCD', state: 'ISSUED', overdue: false, periodStart: '2026-10-01', periodEnd: '2026-10-31', issuedOn: '2026-11-02', dueOn: '2026-11-15',
  chargesCentavos: 20000, creditsCentavos: 0, paidCentavos: 0, outstandingCentavos: 20000, disputedHeldCentavos: 0, lockVersion: 2, sampleNotice: 'SAMPLE statement — not an official invoice.',
  taxBreakdown: { commissionExclusiveCentavos: 17857, vatCentavos: 2143, totalInclusiveCentavos: 20000 },
  lines: [{ type: 'EARNED_COMMISSION', amount_centavos: 20000, description: 'Earned 2% commission on completed order', order_reference: 'ORD-1', basis_centavos: 1000000 }], payments: [],
  channels: [{ code: 'GCASH', displayName: 'GCash', kind: 'EWALLET', available: true, refundSupported: true, feeVersion: 1, rateLabel: '2.3%', feeCentavos: 0, totalCentavos: 20000, feeBearer: 'PLATFORM', rateSource: 'DEMO_PUBLISHED_RATE' }],
} as FeeStatementDetail

test('commission checkout discloses included VAT without adding it to the balance', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue(statement)
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  const totals = within(await screen.findByLabelText('Invoice totals'))
  expect(totals.getByText('Commission excluding VAT').parentElement).toHaveTextContent('₱178.57')
  expect(totals.getByText('VAT on commission (12%)').parentElement).toHaveTextContent('₱21.43')
  expect(totals.getByText('Total commission').parentElement).toHaveTextContent('₱200.00')
  expect(screen.getByRole('button', { name: 'Pay ₱200.00' })).toBeInTheDocument()
})

test.each([null, { commissionExclusiveCentavos: 20000, vatCentavos: 0, totalInclusiveCentavos: 20000 }])('commission tax disclosure distinguishes missing evidence from recorded zero VAT (%j)', async taxBreakdown => {
  vi.mocked(finance.getStatement).mockResolvedValue({ ...statement, taxBreakdown })
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  const totals = within(await screen.findByLabelText('Invoice totals'))
  expect(totals.getByText('VAT on commission (12%)').parentElement).toHaveTextContent(taxBreakdown ? '₱0.00' : 'Not available')
  expect(totals.getByText('Amount due').parentElement).toHaveTextContent('₱200.00')
})

test('an issued bill cannot offer payment before its billing month closes', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue({ ...statement, payable: false, channels: [] })
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  expect(await screen.findByText('No payment is currently due.')).toBeInTheDocument()
  expect(screen.queryByRole('complementary', { name: 'Pay statement' })).not.toBeInTheDocument()
  expect(finance.payStatement).not.toHaveBeenCalled()
})

test('settled invoices show a green paid check, signed totals and the original return context', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue({ ...statement, payable: false, state: 'PAID', outstandingCentavos: 0, paidCentavos: 19000, creditsCentavos: 1000, lines: [...statement.lines, { type: 'CREDIT_TRANSFER', amount_centavos: 1000, description: 'Approved commission credit' }] })
  at('/finance/statements/s1?statement_page=2', <VendorStatementPage />, '/finance/statements/:statementId')
  expect(await screen.findByText('Statement settled. No payment is due.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Commission statements' })).toHaveAttribute('href', '/finance/commissions?statement_page=2#commission-statements')
  expect(screen.queryByRole('complementary', { name: 'Pay statement' })).not.toBeInTheDocument()
  expect(within(screen.getByRole('table', { name: 'Statement breakdown' })).getByText('-₱10.00')).toBeInTheDocument()
  expect(screen.getByText('Amount due')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Commission invoice', level: 1 })).toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Commission invoice' })).toHaveAttribute('data-paid', 'true')
  expect(screen.getByText('Paid')).toHaveClass('text-status-success-text')
  expect(screen.getByText('Paid').querySelector('svg')).toHaveClass('lucide-circle-check')
  expect(screen.getByText('Paid in full')).toBeInTheDocument()
  const totals = within(screen.getByLabelText('Invoice totals'))
  expect(totals.getByText('-₱190.00')).toBeInTheDocument()
  expect(totals.getByText('-₱10.00')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Pay / })).not.toBeInTheDocument()
})

test('the owner pays an issued statement in part; the amount is validated before any request', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue(statement)
  vi.mocked(finance.payStatement).mockResolvedValue({ id: 'pay-1', purpose: 'PLATFORM_FEE_PAYMENT', status: 'PENDING', attemptNumber: 1, principalCentavos: 5000, processingFeeCentavos: 0, totalCentavos: 5000, feeBearer: 'PLATFORM', environment: 'TEST', evidenceOrigin: 'SIMULATED', canCheckStatus: true, message: 'Pending' } as Awaited<ReturnType<typeof finance.payStatement>>)
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  expect(await screen.findByRole('heading', { name: 'Commission invoice', level: 1 })).toBeInTheDocument()
  expect(within(screen.getByLabelText('Invoice totals')).queryByText('-₱0.00')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Pay ₱200.00' }))
  fireEvent.click(screen.getByLabelText('Pay part of the balance now'))
  fireEvent.change(screen.getByLabelText(/Amount \(₱\)/), { target: { value: '500' } })
  fireEvent.click(screen.getByRole('button', { name: /Pay amount/ }))
  expect(await screen.findByText(/Enter an amount from ₱0.01 to ₱200.00/)).toBeInTheDocument()
  expect(finance.payStatement).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText(/Amount \(₱\)/), { target: { value: '50' } })
  fireEvent.click(screen.getByRole('button', { name: /Pay amount/ }))
  await waitFor(() => expect(finance.payStatement).toHaveBeenCalledWith('s1', 'GCASH', 5000, expect.any(String)))
  open.mockRestore()
})

test('opening and closing invoice checkout preserves the idempotency key after an uncertain outcome', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue(statement)
  vi.mocked(finance.payStatement).mockRejectedValue(new Error('Connection interrupted'))
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  fireEvent.click(await screen.findByRole('button', { name: 'Pay ₱200.00' }))
  expect(finance.payStatement).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Pay ₱200.00 — TEST' }))
  await screen.findByText('Connection interrupted')
  fireEvent.click(screen.getByRole('button', { name: 'Close pay statement' }))
  fireEvent.click(screen.getByRole('button', { name: 'Pay ₱200.00' }))
  fireEvent.click(screen.getByRole('button', { name: 'Pay ₱200.00 — TEST' }))
  await waitFor(() => expect(finance.payStatement).toHaveBeenCalledTimes(2))
  expect(vi.mocked(finance.payStatement).mock.calls[0]![3]).toBe(vi.mocked(finance.payStatement).mock.calls[1]![3])
  open.mockRestore()
})

test('checking a verified invoice payment refreshes authoritative totals and the paid state', async () => {
  const pending: FeeStatementDetail['payments'][number] = { id: 'pay-1', purpose: 'PLATFORM_FEE_PAYMENT', attemptNumber: 1, status: 'PENDING', principalCentavos: 20000, processingFeeCentavos: 0, totalCentavos: 20000, feeBearer: 'PLATFORM', environment: 'TEST', channelName: 'GCash', canCheckStatus: true, createdAt: new Date('2026-11-02T09:00:00Z'), message: 'Awaiting provider verification.', evidenceOrigin: 'XENDIT_TEST' }
  const verified: typeof pending = { ...pending, status: 'PAID', canCheckStatus: false, message: 'Payment verified by provider.' }
  vi.mocked(finance.getStatement).mockResolvedValueOnce({ ...statement, payments: [pending] }).mockResolvedValue({ ...statement, state: 'PAID', payable: false, outstandingCentavos: 0, paidCentavos: 20000, payments: [verified] })
  vi.mocked(finance.refreshFeePayment).mockResolvedValue(verified)
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  await screen.findByRole('button', { name: 'Review pending payment' })
  expect(screen.queryByText('Paid in full')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Check status' }))
  expect(await screen.findByText('Paid in full')).toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Commission invoice' })).toHaveAttribute('data-paid', 'true')
  expect(finance.getStatement).toHaveBeenCalledTimes(2)
  expect(finance.payStatement).not.toHaveBeenCalled()
})

test('voided invoices retain their status without a payment action or a paid check', async () => {
  vi.mocked(finance.getStatement).mockResolvedValue({ ...statement, state: 'VOIDED', payable: false, outstandingCentavos: 0 })
  at('/finance/statements/s1', <VendorStatementPage />, '/finance/statements/:statementId')
  expect(await screen.findByText('This statement was voided. No payment is due.')).toBeInTheDocument()
  expect(screen.getByText('Voided')).toBeInTheDocument()
  expect(screen.queryByText('Paid in full')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Pay / })).not.toBeInTheDocument()
})

type EarningsData = Awaited<ReturnType<typeof finance.getEarnings>>
const figures = { commercialSalesCentavos: 0, onlineCollectionsCentavos: 0, onlineRefundsCentavos: 0, buyerProcessingFeesCentavos: 0, physicalCollectionsCentavos: 0, earnedCommissionCentavos: 0 }

function earnings(trend: Partial<EarningsData['trend']> = {}): EarningsData {
  return { demo: true, environment: 'TEST', notice: 'Internal Operational Report — Not a Tax Invoice.', commercialSalesCentavos: 1000000, includedVatCentavos: 0,
    onlineCollectionsCentavos: 1000000, onlineRefundsCentavos: 0, buyerProcessingFeesCentavos: 26441, physicalCollectionsCentavos: 0, earnedCommissionCentavos: 0, estimatedCommissionCentavos: 20000, unpaidStatementsCentavos: 0,
    breakdown: { sales: { orders: 2, materialsBeforeDiscountCentavos: 950000, vendorDiscountsCentavos: 50000, materialsAfterDiscountCentavos: 900000, deliveryCentavos: 100000, refundsCentavos: 0 },
      online: { payments: 1, principalPaidCentavos: 1000000, refundedPrincipalCentavos: 0 }, physical: { records: 0, cashOnDeliveryCentavos: 0, inStoreCentavos: 0, unrecordedCentavos: 0, unrecordedOrders: 0 } },
    products: { total: 2, truncated: false, items: [
      { listingId: 'l1', name: 'Portland Cement 40kg', category: 'Cement', sku: 'CEM-40', orders: 2, valueCentavos: 600000, vatCentavos: 64286, deliveryCentavos: 66667, totalCentavos: 666667 },
      { listingId: 'l2', name: 'Deformed Steel Bar 10mm', category: 'Steel', sku: null, orders: 1, valueCentavos: 300000, vatCentavos: 32143, deliveryCentavos: 33333, totalCentavos: 333333 }] },
    trend: { granularity: 'DAY', timezone: 'Asia/Manila', from: new Date(2026, 9, 8), to: new Date(2026, 9, 10), days: 3,
      points: [{ date: new Date(2026, 9, 8), ...figures }, { date: new Date(2026, 9, 9), ...figures, commercialSalesCentavos: 1000000, onlineCollectionsCentavos: 1000000, },
        { date: new Date(2026, 9, 10), ...figures }],
      previous: { from: new Date(2026, 9, 5), to: new Date(2026, 9, 7), totals: { ...figures, commercialSalesCentavos: 800000 },
        changePercent: { ...Object.fromEntries(Object.keys(figures).map(key => [key, null])), commercialSalesCentavos: 25 } as NonNullable<EarningsData['trend']['previous']>['changePercent'] },
      ...trend },
  }
}

test('the Earnings URL reuses the combined overview with monthly earnings and visible calculations', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue(earnings())
  at('/finance/earnings', <VendorEarningsPage />)
  expect(await screen.findByRole('heading', { name: 'Earnings', level: 1 })).toBeInTheDocument()
  expect(screen.queryByText('TEST dataset — DEMO figures')).not.toBeInTheDocument()
  expect(screen.queryByText(/Demo aggregates are TEST-only/)).not.toBeInTheDocument()
  expect((await screen.findAllByText('₱10,000.00')).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Unpaid commission statements/)).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'View statements' })).not.toBeInTheDocument()
  expect(screen.queryByText('View financial calculations')).not.toBeInTheDocument()
  expect(screen.queryByLabelText(/Chart details for/)).not.toBeInTheDocument()
  for (const name of ['Monthly earnings', 'Financial calculations', 'Product sales value']) expect(screen.getByRole('region', { name })).toBeInTheDocument()
  for (const name of ['Deductions and commission', 'Deductions and fees']) expect(screen.queryByRole('region', { name })).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Xendit Wallet' })).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Sales and collections' })).not.toBeInTheDocument()
  const summaryHeader = screen.getByRole('heading', { name: 'Sales overview' }).parentElement!
  expect(within(summaryHeader).getByText('November 2026', { exact: true })).toBeVisible()
  expect(within(summaryHeader).queryByText('Selected dates · Asia/Manila')).not.toBeInTheDocument()
  expect(screen.getAllByText(/vs previous/).length).toBeGreaterThan(0)
  expect(screen.queryByText('Collections by method')).not.toBeInTheDocument()
})

test('partial refunds reconcile product values to earnings and financial labels use plain full names', async () => {
  const data = earnings()
  data.commercialSalesCentavos = 975000
  data.breakdown.sales.refundsCentavos = 25000
  vi.mocked(finance.getEarnings).mockResolvedValue(data)
  at('/finance', <VendorFinancePage />)
  const sales = within(await screen.findByRole('table', { name: 'Earnings calculation' }))
  expect(sales.getByRole('row', { name: /^Completed refunds/ })).toHaveTextContent('-₱250.00')
  expect(sales.getByRole('row', { name: /^Earnings/ })).toHaveTextContent('₱9,750.00')
  const products = within(screen.getByLabelText('Product sales value reconciliation'))
  expect(products.getByText('Less completed refunds').parentElement).toHaveTextContent('-₱250.00')
  expect(products.getByText('Equals earnings').parentElement).toHaveTextContent('₱9,750.00')
  const product = within(screen.getByRole('table', { name: 'Product sales value' })).getByRole('row', { name: /Portland Cement/ })
  expect(product).toHaveTextContent('₱6,000.00₱666.67₱6,666.67')
  expect(screen.queryByText(/Earned commission|Simulated CWT/)).not.toBeInTheDocument()
})

test('a pending connection and unconfigured channels stay explicit in the combined overview', async () => {
  vi.mocked(finance.getFinanceOverview).mockResolvedValue(overview({
    xenditConnection: { status: 'PENDING', label: 'Connection pending reconciliation', environment: 'TEST' },
    onlineChannels: { provider_ready: false, channels: [] },
  }))
  at('/finance?from=2026-10-08&to=2026-10-10', <VendorFinancePage />, '/finance')
  await screen.findByRole('region', { name: 'Financial calculations' })
  expect(screen.queryByText('No online payment channels are configured.')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: 'Xendit Wallet' }))
  expect(await screen.findByText('No online payment channels are configured.')).toBeInTheDocument()
  expect(screen.getByText('Connection pending reconciliation')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Monthly earnings' })).not.toBeInTheDocument()
  expect(finance.getXenditWallet).toHaveBeenCalledWith()
})

test('the combined overview retries failed finance loading', async () => {
  vi.mocked(finance.getFinanceOverview).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(overview())
  at('/finance', <VendorFinancePage />)
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(finance.getEarnings).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('region', { name: 'Financial calculations' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Online payment channels' })).not.toBeInTheDocument()
})

test('every Earnings card shows the lines that add up to its number', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue({ ...earnings(), includedVatCentavos: 96429,
    breakdown: { sales: { orders: 2, materialsBeforeDiscountCentavos: 950000, vendorDiscountsCentavos: 50000, materialsAfterDiscountCentavos: 900000, deliveryCentavos: 100000, refundsCentavos: 0 },
      online: { payments: 3, principalPaidCentavos: 1300000, refundedPrincipalCentavos: 300000 }, physical: { records: 2, cashOnDeliveryCentavos: 40000, inStoreCentavos: 25000, unrecordedCentavos: 2905250, unrecordedOrders: 1 } },
    physicalCollectionsCentavos: 65000 })
  at('/finance/earnings', <VendorEarningsPage />)
  const sales = within(await screen.findByRole('table', { name: 'Earnings calculation' }))
  expect(sales.getByRole('row', { name: /^Materials before discounts/ })).toHaveTextContent('₱9,500.00')
  expect(sales.getByRole('row', { name: /^Vendor discounts/ })).toHaveTextContent('-₱500.00')
  expect(sales.getByRole('row', { name: /^Delivery/ })).toHaveTextContent('₱1,000.00')
  expect(sales.getByRole('row', { name: /^Earnings/ })).toHaveTextContent('₱10,000.00')
  expect(screen.getByText(/2 orders · includes ₱964.29 VAT\. Cancelled and fully refunded orders are left out\./)).toBeInTheDocument()
  const online = within(screen.getByRole('table', { name: 'Online collections calculation' }))
  expect(online.getByRole('row', { name: /^Verified online payments \(3\)/ })).toHaveTextContent('₱13,000.00')
  expect(online.getByRole('row', { name: /^Confirmed refunds of that principal/ })).toHaveTextContent('-₱3,000.00')
  expect(online.getByRole('row', { name: /^Online collections/ })).toHaveTextContent('₱10,000.00')
  const physical = within(screen.getByRole('table', { name: 'Physical collections calculation' }))
  expect(physical.getByRole('row', { name: /^Cash on Delivery/ })).toHaveTextContent('₱400.00')
  expect(physical.getByRole('row', { name: /^In-Store Payment/ })).toHaveTextContent('₱250.00')
  expect(physical.getByRole('row', { name: /^Physical collections \(2 receipts\)/ })).toHaveTextContent('₱650.00')
  // Cash still owed on handed-over orders is shown beside the recorded total, never added to it.
  expect(screen.getByText(/on 1 delivered or picked-up order is not recorded yet and not counted/)).toHaveTextContent('₱29,052.50')
  expect(screen.getByRole('link', { name: 'Review cash to record' })).toHaveAttribute('href', '/finance?year=2026&month=11&tab=PAYMENTS&status=PHYSICAL_TO_RECORD#finance-transactions')
})

test('earnings reconciles product values with earnings without a duplicate ranking', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue(earnings())
  at('/finance/earnings', <VendorEarningsPage />)
  const strip = within(await screen.findByLabelText('Product sales value reconciliation'))
  expect(strip.getByText('Product sales value').closest('dt')?.nextElementSibling).toHaveTextContent('₱9,000.00')
  expect(strip.getByText('Plus delivery').closest('dt')?.nextElementSibling).toHaveTextContent('₱1,000.00')
  expect(strip.getByText('Equals earnings').closest('dt')?.nextElementSibling).toHaveTextContent('₱10,000.00')
  const table = within(screen.getByRole('table', { name: 'Product sales value' }))
  for (const name of ['Product prices', 'Delivery fee', 'Total']) expect(table.getByRole('columnheader', { name: new RegExp(`^${name}$`) })).toBeInTheDocument()
  expect(table.queryByRole('row', { name: /^Delivery fees|^Product subtotal|^Overall total/ })).not.toBeInTheDocument()
  expect(table.getByRole('row', { name: /Portland Cement 40kg/ })).toHaveTextContent('Cement · SKU CEM-40')
  expect(table.getByRole('row', { name: /Portland Cement 40kg/ })).toHaveTextContent('66.7%')
  expect(table.getByRole('row', { name: /Portland Cement 40kg/ })).toHaveTextContent('₱6,000.00')
  expect(table.getByRole('row', { name: /Deformed Steel Bar 10mm/ })).toHaveTextContent('₱3,000.00')
  expect(table.getByRole('row', { name: /Portland Cement 40kg/ })).toHaveTextContent('₱6,000.00₱666.67₱6,666.67')
  expect(table.getByRole('row', { name: /Deformed Steel Bar 10mm/ })).toHaveTextContent('₱3,000.00₱333.33₱3,333.33')
  expect(table.getByRole('link', { name: 'Portland Cement 40kg' })).toHaveAttribute('href', '/analytics/products/l1')
  expect(screen.queryByRole('list', { name: 'Top selling products' })).not.toBeInTheDocument()
})

test('the product list says so when nothing sold and notes when it shows only the top products', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue({ ...earnings(), products: { items: [], total: 0, truncated: false } })
  const first = at('/finance/earnings', <VendorEarningsPage />)
  expect((await screen.findAllByText('No product was sold in these dates.')).length).toBe(1)
  first.unmount()
  const items = Array.from({ length: 12 }, (_, index) => ({ listingId: `l${index}`, name: `Product ${index + 1}`, category: 'Cement', sku: null, orders: 1, valueCentavos: 100000 - index, vatCentavos: 0, deliveryCentavos: 0, totalCentavos: 100000 - index }))
  vi.mocked(finance.getEarnings).mockResolvedValue({ ...earnings(), products: { items, total: 80, truncated: true } })
  at('/finance/earnings', <VendorEarningsPage />)
  expect(await screen.findByText('Showing the top 12 of 80 products by sales value.')).toBeInTheDocument()
  const table = within(screen.getByRole('table', { name: 'Product sales value' }))
  expect(table.queryByRole('row', { name: /Product 11/ })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /next/i }))
  expect(within(screen.getByRole('table', { name: 'Product sales value' })).getByRole('row', { name: /Product 11/ })).toBeInTheDocument()
})


test('legacy Xendit links open the wallet while the earnings year belongs to overview', async () => {
  at('/finance?section=threshold&from=2026-10-08&to=2026-10-10', <VendorFinancePage />, '/finance')
  expect(await screen.findByText('₱1,570.25')).toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Earnings year' })).not.toBeInTheDocument()
  expect(finance.getMonthlyEarnings).not.toHaveBeenCalled()
  expect(screen.getByRole('tab', { name: 'Xendit Wallet' })).toHaveAttribute('aria-selected', 'true')
  expect(finance.getEarnings).not.toHaveBeenCalled()
  expect(finance.getFinanceOverview).toHaveBeenCalledTimes(1)
})

test('earnings displays the server net collections without a refunds banner', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue({ ...earnings(), onlineCollectionsCentavos: 600000, onlineRefundsCentavos: 400000 })
  at('/finance', <VendorFinancePage />, '/finance')
  expect(await screen.findByText('Verified principal after confirmed refunds')).toBeInTheDocument()
  expect(screen.queryByText(/Refunded amounts are excluded from online collections/)).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'View refunds' })).not.toBeInTheDocument()
  const online = openFigureHelp('Online collections')
  expect(online.getByText(/Refunded money is not counted as paid/)).toHaveTextContent('₱4,000.00')
  expect(online.getByText(/Refunded money is not counted as paid/)).toHaveTextContent(/Pending or failed refunds remain counted/)
  fireEvent.click(online.getByRole('button', { name: 'Close calculation explanation' }))
  fireEvent.click(screen.getByRole('tab', { name: 'Xendit Wallet' }))
  const provider = within(await screen.findByRole('region', { name: 'Xendit Wallet' }))
  expect(provider.getByText('₱1,570.25')).toBeInTheDocument()
  expect(provider.queryByText('₱6,000.00')).not.toBeInTheDocument()
  expect(provider.queryByRole('button', { name: /How this is calculated/ })).not.toBeInTheDocument()
})

test('each financial figure has its own explanation instead of a full-page calculation notes panel', async () => {
  at('/finance', <VendorFinancePage />)
  const summary = await screen.findByRole('region', { name: 'At a glance' })
  expect(screen.queryByRole('region', { name: 'How these figures are calculated' })).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  const figures: [HTMLElement, string, RegExp][] = [
    [summary, 'Earnings', /Earnings = materials − discounts \+ delivery − completed refunds/],
    [summary, 'Online collections', /original payment date/],
    [summary, 'Physical collections', /date received/],
    [screen.getByRole('region', { name: 'Product sales value' }), 'Product sales value', /Product sales value \+ delivery − completed refunds = earnings/],
  ]
  for (const [scope, title, expected] of figures) {
    const trigger = within(scope).getByRole('button', { name: `How this is calculated: ${title}` })
    trigger.focus()
    fireEvent.click(trigger)
    expect(screen.getByRole('dialog', { name: title })).toHaveTextContent(expected)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  }
})

test('earnings compares with the previous equal period once a start date is chosen', async () => {
  vi.mocked(finance.getEarnings).mockResolvedValue(earnings())
  const first = at('/finance/earnings?from=2026-10-08&to=2026-10-10', <VendorEarningsPage />, '/finance/earnings')
  const summary = within(await screen.findByRole('region', { name: 'At a glance' }))
  expect(summary.getByText('+25.0%')).toBeInTheDocument()
  expect(summary.getByText('vs previous 3 days')).toBeInTheDocument()
  expect(summary.getAllByText('No comparison')).toHaveLength(2)
  expect(summary.getAllByText('No previous 3 days to compare')).toHaveLength(2)
  expect(screen.getByRole('table', { name: 'Earnings calculation' })).toBeVisible()
  first.unmount()

  vi.mocked(finance.getEarnings).mockResolvedValue(earnings({ granularity: 'MONTH', days: 120, from: new Date(2026, 5, 13), to: new Date(2026, 9, 10),
    points: [{ date: new Date(2026, 5, 1), ...figures }, { date: new Date(2026, 9, 1), ...figures, earnedCommissionCentavos: 20000 }] }))
  at('/finance/earnings', <VendorEarningsPage />)
  const sales = within(await screen.findByRole('region', { name: 'Financial calculations' }))
  expect(sales.getByRole('table', { name: 'Earnings calculation' })).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Sales and collections' })).not.toBeInTheDocument()
})




test('Finance overview opens the month of an old date link and preserves it across navigation', async () => {
  vi.mocked(finance.getFinanceOverview).mockResolvedValue(overview())
  vi.mocked(finance.getEarnings).mockResolvedValue(earnings())
  at('/finance?from=2026-10-08&to=2026-10-10', <VendorFinancePage />, '/finance')
  const overviewTab = await screen.findByRole('tab', { name: 'Finance overview' })
  expect(overviewTab).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByRole('tablist', { name: 'Workspace sections' })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Earnings' })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Finance reviews' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /^Earnings$/ })).not.toBeInTheDocument()
  expect(screen.queryByText('MateryalPH holds no wallet or balance for your store.')).not.toBeInTheDocument()
  expect(await screen.findByRole('region', { name: 'Financial calculations' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Earnings', level: 2 })).not.toBeInTheDocument()
  await waitFor(() => expect(finance.getEarnings).toHaveBeenCalledTimes(1))
  expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2026-10-01', to: '2026-10-31' })
  expect(screen.getAllByRole('button', { name: 'Export PDF' })).toHaveLength(2)
  for (const button of screen.getAllByRole('button', { name: 'Export PDF' })) expect(button).toBeEnabled()
  expect(screen.queryByRole('button', { name: 'Oct 8, 2026 – Oct 10, 2026' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'October 2026' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.queryByRole('heading', { name: 'Xendit connection', level: 2 })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Online payment channels' })).not.toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Xendit & payment channels' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: 'Xendit Wallet' }))
  expect(screen.queryByRole('button', { name: 'Export PDF' })).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Monthly earnings' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Xendit connection' })).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { name: 'Online payment channels' })).toHaveLength(1)
  fireEvent.click(screen.getByRole('tab', { name: 'Finance overview' }))
  expect(await screen.findByRole('region', { name: 'Financial calculations' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Online payment channels' })).not.toBeInTheDocument()
  expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2026-10-01', to: '2026-10-31' })
})
test('Finance overview does not request Earnings without its permission', async () => {
  vi.mocked(onboarding.getVendorOnboarding).mockResolvedValue(snapshot(['portal.wallet']))
  vi.mocked(finance.getFinanceOverview).mockResolvedValue(overview())
  at('/finance', <VendorFinancePage />)
  await screen.findByRole('heading', { name: 'Finance overview', level: 1 })
  expect(screen.queryByRole('tab', { name: 'Earnings' })).not.toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Finance overview' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByRole('heading', { name: 'Xendit connection' })).not.toBeInTheDocument()
  expect(finance.getEarnings).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('tab', { name: 'Xendit Wallet' }))
  expect(await screen.findByRole('heading', { name: 'Online payment channels' })).toBeInTheDocument()
  expect(finance.getEarnings).not.toHaveBeenCalled()
})

test('Monthly earnings is in Finance overview with online and physical amounts for every month', async () => {
  at('/finance?from=2026-10-08&to=2026-10-10', <VendorFinancePage />, '/finance')
  const monthly = within(await screen.findByRole('region', { name: 'Monthly earnings' }))
  const months = within(await monthly.findByRole('list', { name: 'Earnings for all months of 2026' }))
  expect(months.getAllByRole('listitem')).toHaveLength(12)
  const october = within(months.getByRole('button', { name: 'October 2026' }).closest('li')!)
  for (const amount of ['₱10,000.00', '₱7,500.00', '₱2,500.00']) expect(october.getByText(amount)).toBeInTheDocument()
  expect(october.getByText('3 payments')).toBeInTheDocument()
  expect(monthly.getByText('2026 total collections')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Sales and collections' })).not.toBeInTheDocument()
  expect(finance.getXenditWallet).not.toHaveBeenCalled()
  expect(finance.getMonthlyEarnings).toHaveBeenCalledWith(2026)
})

test('current and selected months stay distinct and selection updates every report while retaining status', async () => {
  vi.mocked(finance.getEarnings).mockImplementation(async filters => ({ ...earnings(), commercialSalesCentavos: filters?.from === '2026-10-01' ? 123400 : 1000000 }))
  at('/finance?status=FAILED&page=3', <VendorFinancePage />, '/finance')
  const november = await screen.findByRole('button', { name: 'November 2026' })
  expect(november).toHaveAttribute('aria-current', 'date')
  expect(november).toHaveAttribute('aria-pressed', 'true')
  const october = screen.getByRole('button', { name: 'October 2026' })
  fireEvent.click(october)
  await waitFor(() => expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2026-10-01', to: '2026-10-31' }))
  expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from: '2026-10-01', to: '2026-10-31', status: 'FAILED' })
  expect(october).toHaveAttribute('aria-pressed', 'true')
  expect(october).not.toHaveAttribute('aria-current')
  expect(november).toHaveAttribute('aria-current', 'date')
  expect(november).toHaveAttribute('aria-pressed', 'false')
  const summary = within(await screen.findByRole('region', { name: 'At a glance' }))
  expect(summary.getByText('October 2026')).toBeVisible()
  expect(summary.getByText('₱1,234.00')).toBeVisible()
  for (const name of ['Financial calculations', 'Product sales value', 'Payments']) {
    expect(within(screen.getByRole('region', { name })).getByText(/October 2026/)).toBeVisible()
  }
  expect(finance.getMonthlyEarnings).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('button', { name: /Clear all/ }))
  await waitFor(() => expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from: '2026-10-01', to: '2026-10-31' }))
})

test('full year shows annual sales and scopes Payments while retaining the annual collection total', async () => {
  at('/finance?year=2026&month=10', <VendorFinancePage />, '/finance')
  fireEvent.click(await screen.findByRole('button', { name: 'View full year' }))
  await waitFor(() => expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2026-01-01', to: '2026-12-31' }))
  expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from: '2026-01-01', to: '2026-12-31' })
  expect(screen.getByRole('button', { name: 'View full year' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'October 2026' })).toHaveAttribute('aria-pressed', 'false')
  const summary = within(await screen.findByRole('region', { name: 'At a glance' }))
  expect(summary.getByText('Full year 2026')).toBeVisible()
  expect(summary.getAllByText('₱10,000.00')[0]).toBeVisible()
  expect(screen.getByText('2026 total collections')).toBeVisible()
})

test.each([
  ['year=2024&month=02', '2024-02-01', '2024-02-29'],
  ['year=2025&month=02', '2025-02-01', '2025-02-28'],
  ['year=2100&month=02', '2100-02-01', '2100-02-28'],
  ['year=bad&month=13', '2026-11-01', '2026-11-30'],
  ['to=2026-10-12', '2026-10-01', '2026-10-31'],
])('calendar period %s uses inclusive month boundaries', async (query, from, to) => {
  at(`/finance?${query}`, <VendorFinancePage />, '/finance')
  await waitFor(() => expect(finance.getEarnings).toHaveBeenLastCalledWith({ from, to }))
  expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from, to })
})

test('Manila month rollover defaults to January even while UTC is still December', async () => {
  vi.setSystemTime(new Date('2026-12-31T16:30:00Z'))
  at('/finance', <VendorFinancePage />)
  await waitFor(() => expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2027-01-01', to: '2027-01-31' }))
})

test('a late response from a previously selected month cannot overwrite the current report', async () => {
  let completeOctober!: (value: ReturnType<typeof earnings>) => void
  vi.mocked(finance.getEarnings).mockImplementation(filters => filters?.from === '2026-10-01'
    ? new Promise(resolve => { completeOctober = resolve })
    : Promise.resolve({ ...earnings(), commercialSalesCentavos: 123400 }))
  at('/finance?year=2026&month=10', <VendorFinancePage />, '/finance')
  fireEvent.click(await screen.findByRole('button', { name: 'December 2026' }))
  const summary = await screen.findByRole('region', { name: 'At a glance' })
  expect(within(summary).getByText('December 2026')).toBeVisible()
  completeOctober({ ...earnings(), commercialSalesCentavos: 999900 })
  await waitFor(() => expect(within(summary).getByText('₱1,234.00')).toBeVisible())
  expect(within(summary).queryByText('₱9,999.00')).not.toBeInTheDocument()
})

test('Xendit Wallet shows provider balance and account controls without monthly earnings', async () => {
  at('/finance?section=xendit', <VendorFinancePage />, '/finance')
  const provider = within(await screen.findByRole('region', { name: 'Xendit Wallet' }))
  expect(await provider.findByText('₱1,570.25')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Monthly earnings' })).not.toBeInTheDocument()
  expect(provider.getByRole('button', { name: 'Manage Xendit account' })).toBeEnabled()
  expect(finance.getMonthlyEarnings).not.toHaveBeenCalled()
})

test('the removed collections row stays hidden while monthly net earnings remain distinct from the provider balance', async () => {
  vi.mocked(finance.getXenditWallet).mockResolvedValue(wallet({ balanceCentavos: 7073882, recordedOnlineCollectionsCentavos: 157025 }))
  at('/finance?section=xendit', <VendorFinancePage />, '/finance')
  const provider = within(await screen.findByRole('region', { name: 'Xendit Wallet' }))
  expect(await provider.findByText('₱70,738.82')).toBeInTheDocument()
  expect(provider.queryByText('MateryalPH online collections')).not.toBeInTheDocument()
  expect(provider.queryByText('₱1,570.25')).not.toBeInTheDocument()
  expect(provider.queryByText('Net collected · All recorded dates')).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Monthly earnings' })).not.toBeInTheDocument()
})

test('unavailable Xendit balance stays unknown while monthly earnings load and can be refreshed', async () => {
  vi.mocked(finance.getXenditWallet).mockResolvedValueOnce(wallet({ balanceStatus: 'UNAVAILABLE', balanceCentavos: null, balanceCheckedAt: null })).mockResolvedValue(wallet({ balanceCentavos: 0 }))
  at('/finance?section=xendit', <VendorFinancePage />, '/finance')
  expect(await screen.findByText(/Xendit balance is unavailable/)).toBeInTheDocument()
  const provider = within(screen.getByRole('region', { name: 'Xendit Wallet' }))
  expect(provider.getByText('Unavailable')).toBeInTheDocument()
  expect(provider.queryByText('₱0.00')).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Monthly earnings' })).not.toBeInTheDocument()
  fireEvent.click(provider.getByRole('button', { name: 'Refresh balance' }))
  expect(await provider.findByText('₱0.00')).toBeInTheDocument()
  expect(finance.getXenditWallet).toHaveBeenCalledTimes(2)
})

test('balance access denial explains the provider permission while retaining the confirmed connection and real logo', async () => {
  vi.mocked(finance.getXenditWallet).mockResolvedValue(wallet({ balanceStatus: 'UNAVAILABLE', balanceErrorCode: 'XENDIT_BALANCE_ACCESS_REQUIRED', balanceCentavos: null, balanceCheckedAt: null }))
  at('/finance?section=xendit', <VendorFinancePage />, '/finance')
  expect(await screen.findByText('Balance access needs attention')).toBeInTheDocument()
  expect(screen.getByText(/Xendit has not granted balance access/)).toBeInTheDocument()
  const provider = within(screen.getByRole('region', { name: 'Xendit Wallet' }))
  expect(provider.getByText('Connected — TEST')).toBeInTheDocument()
  expect(provider.getByRole('img', { name: 'Your store is connected to Xendit TEST' })).toBeInTheDocument()
  expect(provider.getAllByRole('img', { name: 'Xendit logo' }).length).toBeGreaterThan(0)
  expect(provider.getByRole('button', { name: 'Manage Xendit account' })).toBeInTheDocument()
  expect(provider.queryByText('₱0.00')).not.toBeInTheDocument()
})

test('wallet request failures retry without showing zero months or a zero balance', async () => {
  vi.mocked(finance.getXenditWallet).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(wallet())
  at('/finance?section=xendit', <VendorFinancePage />, '/finance')
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(screen.queryByRole('list', { name: /Earnings for all months/ })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('₱1,570.25')).toBeInTheDocument()
})


test('year changes retain the selected month and update all reports', async () => {
  const nextYear = { ...monthlyEarnings(), year: 2025, annualEarningsCentavos: 0, months: monthlyEarnings().months.map(month => ({ ...month, month: month.month.replace('2026', '2025'), earningsCentavos: 0, onlineCollectionsCentavos: 0, physicalCollectionsCentavos: 0, paymentCount: 0 })) }
  vi.mocked(finance.getMonthlyEarnings).mockResolvedValueOnce(monthlyEarnings()).mockResolvedValue(nextYear)
  at('/finance?from=2026-10-08&to=2026-10-10', <VendorFinancePage />, '/finance')
  const select = await screen.findByRole('combobox', { name: 'Earnings year' })
  await within(select).findByRole('option', { name: '2025' })
  fireEvent.change(select, { target: { value: '2025' } })
  expect(await screen.findByRole('list', { name: 'Earnings for all months of 2025' })).toBeInTheDocument()
  expect(finance.getMonthlyEarnings).toHaveBeenLastCalledWith(2025)
  expect(finance.getEarnings).toHaveBeenCalledTimes(2)
  expect(finance.getEarnings).toHaveBeenLastCalledWith({ from: '2025-10-01', to: '2025-10-31' })
  expect(finance.listTransactions).toHaveBeenLastCalledWith('PAYMENTS', 1, { from: '2025-10-01', to: '2025-10-31' })
  expect(finance.getXenditWallet).not.toHaveBeenCalled()
})

test('monthly failures retry independently without inventing zero activity', async () => {
  vi.mocked(finance.getMonthlyEarnings).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(monthlyEarnings())
  at('/finance', <VendorFinancePage />)
  const monthly = within(await screen.findByRole('region', { name: 'Monthly earnings' }))
  await monthly.findByRole('alert')
  expect(monthly.queryByRole('list')).not.toBeInTheDocument()
  expect(monthly.queryByText('₱0.00')).not.toBeInTheDocument()
  fireEvent.click(monthly.getByRole('button', { name: 'Try again' }))
  expect(await monthly.findByRole('list', { name: 'Earnings for all months of 2026' })).toBeInTheDocument()
})
