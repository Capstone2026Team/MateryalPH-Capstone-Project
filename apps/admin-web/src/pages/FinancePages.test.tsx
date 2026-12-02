import { calendarMonthRange, manilaToday } from '@materyalph/web-ui'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { ResponseError } from '@materyalph/api-client-ts'
import { Sparkline } from '@materyalph/web-ui'
import * as finance from '../lib/finance-api'
import { AdminFinancePage } from './FinancePages'
import { FinanceKpiPanel } from './FinanceOperationsPanels'
import { marketplacePaymentsFixture } from '../test/marketplace-payments-fixture'
import { commissionBillingFixture } from '../test/commission-billing-fixture'

vi.mock('../lib/finance-api', async original => ({ ...await original<typeof import('../lib/finance-api')>(), resolveReviewItem: vi.fn(), approveFeeCredit: vi.fn(),
  financeKpis: vi.fn(), commissionBillingReport: vi.fn(), getXenditWallet: vi.fn(), listPayments: vi.fn(), listCommissionTransactions: vi.fn(), updateStatementInvoice: vi.fn(), listStatements: vi.fn(), approveStatement: vi.fn(), draftStatements: vi.fn(), listChannelFees: vi.fn(), runReconciliation: vi.fn(), listCommissionPolicies: vi.fn(), publishCommissionPolicy: vi.fn(), previewCommissionPolicy: vi.fn(), getCommissionStatement: vi.fn(), }))
vi.mock('./PhaseThreeAdminPages', async original => ({ ...await original<typeof import('./PhaseThreeAdminPages')>(), AdminShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }))

const currentRange = () => {
  const today = manilaToday()
  const year = Number(today.slice(0, 4))
  const month = Number(today.slice(5, 7))
  const previous = new Date(Date.UTC(year, month - 1, 0))
  return calendarMonthRange(previous.getUTCFullYear(), previous.getUTCMonth() + 1)
}
const page = <T,>(items: T[]) => ({ items, hasMore: false, total: items.length })
const at = (path: string, element: React.ReactNode, pattern = path) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path={pattern} element={element} /><Route path="/finance" element={<AdminFinancePage />} /></Routes></MemoryRouter>)

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(finance.getXenditWallet).mockResolvedValue({ environment: 'TEST', currency: 'PHP', balanceStatus: 'AVAILABLE', balanceCentavos: 7073882, balanceCheckedAt: new Date('2026-11-25T00:00:00Z'), balanceErrorCode: null })
  vi.mocked(finance.listChannelFees).mockResolvedValue([])
  vi.mocked(finance.listCommissionTransactions).mockResolvedValue(page([]))
  vi.mocked(finance.listStatements).mockResolvedValue(page([]))
  vi.mocked(finance.commissionBillingReport).mockImplementation(async year => commissionBillingFixture(year))
  vi.mocked(finance.getCommissionStatement).mockImplementation(async () => { const result = await finance.listStatements(1); return { ...result.items[0], can_export: true, can_resend: false, emails: [], lines: { items: [], meta: {} }, payments: { items: [], meta: {} } } })
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ policies: { current: { id: 'policy-1', version: 1, commissionBasisPoints: 200, rateLabel: '2.00%', effectiveFrom: new Date('2026-10-01T00:00:00Z'), status: 'CURRENT' }, latestVersion: 1, canManage: true, canExport: true, versions: [] }, hasMore: false })
  vi.mocked(finance.financeKpis).mockResolvedValue({ label: 'Recorded transactions', period: { from: null, to: null }, commerce: [], finance: [
    { key: 'earned_commission', label: 'Platform commission charges before credits', valueCentavos: 20000, definition: 'Earned at completion.' },
    { key: 'refunded_commissions', label: 'Refunded commissions', valueCentavos: 4000, definition: 'Confirmed refunds.' },
    { key: 'net_platform_earnings', label: 'Net platform earnings', valueCentavos: 15000, definition: 'Revenue after credits and processing costs.' },
  ], counts: { draft_statements: 1 }, trendGranularity: 'MONTH', trend: [{ period: new Date(2026, 9, 1), earnedCentavos: 20000, creditsCentavos: 4000, collectedCentavos: 20000, refundedCentavos: 4000, netEarningsCentavos: 15000, gmvCentavos: 1000000, buyerPaymentsCentavos: 1023000, buyerRefundsCentavos: 0 }] })
})

test.each(['/finance', '/finance?view=overview'])('%s opens Commission management without Finance overview', async path => {
  at(path, <AdminFinancePage />, '/finance')
  expect(await screen.findByRole('heading', { name: 'Commission management', level: 1 })).toBeInTheDocument()
  const navigation = within(screen.getByRole('tablist', { name: 'Finance view' }))
  expect(navigation.getAllByRole('tab')).toHaveLength(2)
  expect(navigation.getByRole('tab', { name: 'Commission management', selected: true })).toBeInTheDocument()
  expect(navigation.getByRole('tab', { name: 'Xendit Wallet' })).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Finance overview' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Financial calculations' })).not.toBeInTheDocument()
  expect(finance.getXenditWallet).not.toHaveBeenCalled()
})

test('refund-period sparklines keep negative amounts visible inside the chart', () => {
  const { container } = render(<Sparkline values={[-12000, null, 0, 6000]} />)
  const path = container.querySelector('path')?.getAttribute('d') ?? ''
  const heights = [...path.matchAll(/[ML][\d.]+,([\d.-]+)/g)].map(match => Number(match[1]))
  expect(heights).toHaveLength(3)
  expect(heights.every(value => value >= 0 && value <= 32)).toBe(true)
  expect(heights[0]).toBeGreaterThan(heights[1]!)
  expect(heights[1]).toBeGreaterThan(heights[2]!)
})

test('platform calculations retain their exact components and short ranges chart by day', async () => {
  vi.mocked(finance.financeKpis).mockResolvedValue(marketplacePaymentsFixture())
  render(<MemoryRouter><FinanceKpiPanel range={currentRange()} /></MemoryRouter>)
  const earned = within(await screen.findByRole('table', { name: 'Platform commission charges calculation' }))
  expect(earned.getByRole('row', { name: /^Platform commission charges before credits/ })).toHaveTextContent('₱200.00')
  expect(earned.getByRole('row', { name: /^Approved commission credits/ })).toHaveTextContent('-₱30.00')
  expect(earned.getByRole('row', { name: /^Platform commission charges(?! before)/ })).toHaveTextContent('₱170.00')
  const net = within(screen.getByRole('table', { name: 'Net platform earnings calculation' }))
  expect(net.getByRole('row', { name: /^Platform commission charges(?! before)/ })).toHaveTextContent('₱170.00')
  expect(net.getByRole('row', { name: /^Output VAT on fees/ })).toHaveTextContent('-₱18.21')
  expect(net.getByRole('row', { name: /^Commission revenue, excluding VAT/ })).toHaveTextContent('₱151.79')
  expect(net.getByRole('row', { name: /^Platform processing costs/ })).toHaveTextContent('-₱7.00')
  expect(net.getByRole('row', { name: /^Net platform earnings/ })).toHaveTextContent('₱144.79')
  fireEvent.click(earned.getByRole('button', { name: 'How this is calculated: Approved commission credits' }))
  const creditsHelp = screen.getByRole('dialog', { name: 'Approved commission credits' })
  expect(creditsHelp).toHaveTextContent('An unpaid bill is reduced.')
  expect(creditsHelp).toHaveTextContent('the cash refund is recorded separately when confirmed')
  expect(creditsHelp).toHaveTextContent('₱500.00 commission − ₱50.00 approved credit = ₱450.00')
  fireEvent.keyDown(document, { key: 'Escape' })
  const held = within(screen.getByRole('table', { name: 'Net commission collections calculation' }))
  expect(held.getByRole('row', { name: /^Commission refunds to Vendors/ })).toHaveTextContent('-₱10.00')
  expect(held.getByRole('row', { name: /^Net commission collections/ })).toHaveTextContent('₱80.00')
  const owed = within(screen.getByRole('table', { name: 'Outstanding receivables calculation' }))
  expect(owed.getByRole('row', { name: /^Issued, not yet due/ })).toHaveTextContent('₱35.00')
  expect(owed.getByRole('row', { name: /^Overdue/ })).toHaveTextContent('₱25.00')
  expect(owed.getByRole('row', { name: /^Outstanding receivables/ })).toHaveTextContent('₱60.00')
  fireEvent.click(screen.getByText('What every figure means'))
  expect(screen.getByText(/Charted by day · Oct 1 – Oct 2/)).toBeInTheDocument()
  expect(screen.getByRole('table', { name: 'Daily commission activity' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: /Platform commission charges, payments, credits and refunds per day/ })).toBeInTheDocument()
})

test('legacy channel links open the wallet and its published payment channels', async () => {
  vi.mocked(finance.listChannelFees).mockResolvedValue([{ code: 'GCASH', displayName: 'GCash', version: 1, ratePpm: 23000, fixedCentavos: 0, rateIncludesVat: false, feeVatBasisPoints: 1200, refundSupported: true, enabled: true, sourceReference: 'Xendit published rates.' }] as Awaited<ReturnType<typeof finance.listChannelFees>>)
  at('/finance?view=channels', <AdminFinancePage />, '/finance')
  const link = await screen.findByRole('link', { name: /Open Xendit dashboard/ })
  expect(link).toHaveAttribute('href', 'https://dashboard.xendit.co/login')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link.getAttribute('rel')).toContain('noopener')
  expect(link.getAttribute('rel')).toContain('noreferrer')
  expect(await screen.findByRole('heading', { name: 'Online payment channels' })).toBeInTheDocument()
  expect(await screen.findByRole('list', { name: 'Commission payment channels' })).toHaveTextContent('GCash')
  expect(screen.queryByRole('table', { name: 'Channel fee versions' })).not.toBeInTheDocument()
  expect(finance.listChannelFees).toHaveBeenCalledOnce()
})








test('publishing a commission percentage sends basis points, the reviewed version and one request key', async () => {
  vi.mocked(finance.previewCommissionPolicy).mockResolvedValue({ vendorCount: 1, noticeHours: 0, noticeRequired: true, exampleCommissionCentavos: 32500, monthlyBasisCentavos: 1000000, estimatedMonthlyChangeCentavos: 12500, volumePeriod: 'Last three complete months', currentTerms: 'Current terms', newTerms: 'Updated terms', emailSubject: 'Commission rate update', emailHtml: '<p>TEST rate preview</p>' })
  vi.mocked(finance.publishCommissionPolicy).mockResolvedValue({ id: 'policy-2', version: 2, commissionBasisPoints: 325, rateLabel: '3.25%', effectiveFrom: new Date(), status: 'CURRENT' })
  at('/finance?view=statements', <AdminFinancePage />, '/finance')
  fireEvent.click(await screen.findByRole('button', { name: 'Edit rate' }))
  const editor = within(screen.getByRole('dialog', { name: 'Edit commission rate' }))
  fireEvent.change(editor.getByLabelText('New commission rate (%)'), { target: { value: '3.25' } })
  fireEvent.click(editor.getByLabelText('Explicitly override the minimum notice period'))
  fireEvent.change(editor.getByLabelText('Notice override reason'), { target: { value: 'Approved exceptional short notice' } })
  fireEvent.click(editor.getByRole('button', { name: 'Continue' }))
  fireEvent.change(editor.getByLabelText('Internal reason'), { target: { value: 'Approved commercial rate review' } })
  fireEvent.click(editor.getByRole('button', { name: 'Continue' }))
  expect(await editor.findByText(/₱325.00 commission/)).toBeInTheDocument()
  fireEvent.click(editor.getByRole('button', { name: 'Continue' }))
  fireEvent.click(editor.getByLabelText(/I reviewed the rate/))
  fireEvent.click(editor.getByRole('button', { name: 'Publish new rate' }))
  await waitFor(() => expect(finance.publishCommissionPolicy).toHaveBeenCalledWith(expect.objectContaining({ commissionBasisPoints: 325, expectedVersion: 1, effectiveFrom: null, reason: 'Approved commercial rate review', noticeOverride: true, noticeOverrideReason: 'Approved exceptional short notice' }), expect.stringMatching(/^[0-9a-f-]{36}$/)))
  expect(await editor.findByText(/Commission policy published/)).toBeInTheDocument()
})

test('read-only commission access shows the rate without publishing controls', async () => {
  const policies = await finance.listCommissionPolicies()
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ ...policies, policies: { ...policies.policies, canManage: false } })
  vi.mocked(finance.listStatements).mockResolvedValue(page([]))
  at('/finance?view=statements', <AdminFinancePage />, '/finance')
  expect(await screen.findByText('2.00%')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Edit rate' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'View history' })).toBeInTheDocument()
})

test('overdue debt offers collectible states and clear all resets its server query', async () => {
  vi.mocked(finance.listStatements).mockResolvedValue(page([]))
  at('/finance?view=overdue', <AdminFinancePage />, '/finance')
  await waitFor(() => expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, true, currentRange(), undefined, undefined, 'BILLING_PERIOD'))
  expect(await screen.findByText('No overdue commission balances match these filters.')).toBeInTheDocument()
  expect(screen.getByText('Monthly bill')).toBeInTheDocument()
  expect(screen.queryByLabelText('Settled')).not.toBeInTheDocument()
  fireEvent.click(screen.getByLabelText('Partially paid'))
  await waitFor(() => expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, true, currentRange(), undefined, 'PARTIALLY_PAID', 'BILLING_PERIOD'))
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
  await waitFor(() => expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, false, currentRange(), undefined, undefined, 'BILLING_PERIOD'))
  expect(screen.getByLabelText('Settled')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Draft last month' })).not.toBeInTheDocument()
})

test.each(['tax-remittance', 'tax', 'adjustments', 'queue', 'remittances', 'withholding'])('removed tax view %s falls back to Commission management', async view => {
  at(`/finance?view=${view}`, <AdminFinancePage />, '/finance')
  expect(await screen.findByRole('heading', { name: 'Commission management', level: 1 })).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: /Tax|Withholding|Issues/ })).not.toBeInTheDocument()
})

test('commission transactions show the billing period and reset pagination when it changes', async () => {
  vi.mocked(finance.listCommissionTransactions).mockResolvedValue({ items: [{ id: 'p2', reference: 'FS-2026-10', vendor_name: 'Test Supply', purpose: 'PLATFORM_FEE_PAYMENT', account_scope: 'PLATFORM_ACCOUNT', channel_name: 'Maya', status: 'PAID', total_centavos: 2000, refunded_centavos: 500, net_collected_centavos: 1500, evidence_origin: 'XENDIT_TEST', paid_at: '2026-11-03T01:00:00Z', period_start: '2026-10-01', period_end: '2026-10-31' }], hasMore: true, total: 70 })
  at('/finance?view=payments', <AdminFinancePage />, '/finance')
  expect(await screen.findByText('FS-2026-10')).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Commission management' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByRole('tab', { name: 'Payments and refunds' })).not.toBeInTheDocument()
  expect(screen.getByText('₱20.00')).toBeInTheDocument()
  expect(screen.getByText('₱5.00')).toBeInTheDocument()
  expect(screen.getByText('₱15.00')).toBeInTheDocument()
  expect(finance.listPayments).not.toHaveBeenCalled()
  const payments = within(screen.getByRole('region', { name: 'Commission records' }))
  expect(payments.getByRole('columnheader', { name: 'Billing period' })).toBeInTheDocument()
  expect(payments.getByText(/2026-10-01/)).toHaveTextContent('2026-10-31')
  fireEvent.click(payments.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.listCommissionTransactions).toHaveBeenLastCalledWith(2, currentRange(), undefined, undefined, undefined, 'BILLING_PERIOD'))
  fireEvent.change(screen.getByRole('combobox', { name: 'Collections year' }), { target: { value: '2024' } })
  fireEvent.click(await screen.findByRole('button', { name: 'October 2024' }))
  await waitFor(() => expect(finance.listCommissionTransactions).toHaveBeenLastCalledWith(1, calendarMonthRange(2024, 10), undefined, undefined, undefined, 'BILLING_PERIOD'))
  expect(screen.getByText('Page 1 · 70 records')).toBeInTheDocument()
})

const draftStatement = { id: 'stmt-1', reference: 'SAMPLE-STMT-202610', vendor_name: 'Test Supply', period_start: '2026-10-01', period_end: '2026-10-31', state: 'DRAFT', charges_centavos: 20000, credits_centavos: 3000, paid_centavos: 0, outstanding_centavos: 17000, lock_version: 4 }

test('monthly bills are read-only with automatic issuance and no approval work', async () => {
  vi.mocked(finance.listStatements).mockResolvedValue(page([draftStatement]))
  at('/finance?view=statements', <AdminFinancePage />, '/finance')
  expect(await screen.findByText('Preparing')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Approve and issue|Edit e-invoice|Draft last month/ })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Test Supply' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Commission statement' }))
  expect(await dialog.findByLabelText('Invoice totals')).toHaveTextContent('₱170.00')
  expect(dialog.queryByRole('button', { name: /Approve|Edit/ })).not.toBeInTheDocument()
  expect(finance.approveStatement).not.toHaveBeenCalled()
  expect(finance.draftStatements).not.toHaveBeenCalled()
})

test('issued statements have no invoice editing control', async () => {
  vi.mocked(finance.listStatements).mockResolvedValue(page([{ ...draftStatement, state: 'ISSUED', due_on: '2026-11-15' }]))
  at('/finance?view=statements', <AdminFinancePage />, '/finance')
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  expect(await screen.findByLabelText('Invoice totals')).toHaveTextContent('₱170.00')
  expect(within(screen.getByRole('dialog', { name: 'Commission statement' })).getByRole('button', { name: 'Export PDF' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Edit e-invoice' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Approve and issue' })).not.toBeInTheDocument()
})

test('commission transaction failures expose retry and the Xendit wallet can recover independently', async () => {
  vi.mocked(finance.listCommissionTransactions).mockRejectedValue(new ResponseError(new Response(JSON.stringify({ errors: [{ code: 'UNAVAILABLE', message: 'Commission records unavailable' }] }), { status: 503 }), 'unavailable'))
  const mounted = at('/finance?view=transactions', <AdminFinancePage />, '/finance')
  expect(await screen.findByText(/Commission records unavailable/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  mounted.unmount()
  vi.mocked(finance.getXenditWallet).mockRejectedValueOnce(new ResponseError(new Response(JSON.stringify({ errors: [{ code: 'UNAVAILABLE', message: 'Balance unavailable' }] }), { status: 503 }), 'unavailable'))
  at('/finance?view=xendit', <AdminFinancePage />, '/finance')
  const account = within(screen.getByRole('region', { name: 'Xendit Wallet' }))
  expect(await account.findByText(/Balance unavailable/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Refresh balance' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('rel', 'noopener noreferrer')
  expect(account.queryByText('₱0.00')).not.toBeInTheDocument()
  fireEvent.click(account.getByRole('button', { name: 'Try again' }))
  expect(await account.findByText('₱70,738.82')).toBeInTheDocument()
})

test('commission payment outcome changes reset pagination and expose matching exports', async () => {
  vi.mocked(finance.listCommissionTransactions).mockResolvedValue({ items: [], hasMore: true, total: 30 })
  at('/finance?view=statements', <AdminFinancePage />, '/finance')
  fireEvent.click(screen.getByRole('tab', { name: 'Payments' }))
  const payments = within(screen.getByRole('region', { name: 'Commission records' }))
  fireEvent.click(await payments.findByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.listCommissionTransactions).toHaveBeenLastCalledWith(2, currentRange(), undefined, undefined, undefined, 'BILLING_PERIOD'))
  fireEvent.click(payments.getByLabelText('Refunded'))
  await waitFor(() => expect(finance.listCommissionTransactions).toHaveBeenLastCalledWith(1, currentRange(), undefined, undefined, 'PAID_REFUNDED', 'BILLING_PERIOD'))
  fireEvent.click(screen.getByText('Export'))
  expect(screen.getByRole('button', { name: 'Export PDF' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Export CSV' })).toBeInTheDocument()
})

test('Xendit Wallet shows and refreshes the provider balance separately from commission collections', async () => {
  at('/finance?view=xendit', <AdminFinancePage />, '/finance')
  const account = within(screen.getByRole('region', { name: 'Xendit Wallet' }))
  expect(await account.findByText('₱70,738.82')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Xendit Wallet', level: 1 })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Xendit Wallet', selected: true })).toBeInTheDocument()
  expect(account.getByText('Xendit balance')).toBeInTheDocument()
  expect(account.getByText('Platform account · TEST')).toBeInTheDocument()
  expect(account.getByText('Connected — TEST')).toBeInTheDocument()
  expect(screen.queryByText(/withholding|Gross-remittance threshold|Platform tax records/i)).not.toBeInTheDocument()
  expect(finance.financeKpis).not.toHaveBeenCalled()
  expect(screen.queryByRole('heading', { name: 'Payment breakdown' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Cash revenue over time' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Last 30 days' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('rel', 'noopener noreferrer')
  vi.mocked(finance.getXenditWallet).mockResolvedValue({ environment: 'TEST', currency: 'PHP', balanceStatus: 'AVAILABLE', balanceCentavos: 0, balanceCheckedAt: new Date('2026-11-25T00:01:00Z'), balanceErrorCode: null })
  fireEvent.click(account.getByRole('button', { name: 'Refresh balance' }))
  expect(await account.findByText('₱0.00')).toBeInTheDocument()
  expect(finance.getXenditWallet).toHaveBeenCalledTimes(2)
})

test('provider balance access failure stays unknown while payment channels remain available', async () => {
  vi.mocked(finance.getXenditWallet).mockResolvedValue({ environment: 'TEST', currency: 'PHP', balanceStatus: 'UNAVAILABLE', balanceCentavos: null, balanceCheckedAt: null, balanceErrorCode: 'XENDIT_BALANCE_ACCESS_REQUIRED' })
  at('/finance?view=xendit', <AdminFinancePage />, '/finance')
  const account = within(screen.getByRole('region', { name: 'Xendit Wallet' }))
  expect(await account.findByText('Balance access needs attention')).toBeInTheDocument()
  expect(account.getByText('Unavailable', { exact: true })).toBeInTheDocument()
  expect(account.queryByText('₱0.00')).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Online payment channels' })).toBeInTheDocument()
})
