import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import * as finance from '../lib/finance-api'
import { CommissionManagementWorkspace } from './CommissionManagementWorkspace'
import { marketplacePaymentsFixture } from '../test/marketplace-payments-fixture'

vi.mock('../lib/finance-api', async original => ({ ...await original<typeof import('../lib/finance-api')>(), listCommissionPolicies: vi.fn(), financeKpis: vi.fn(), listStatements: vi.fn(), listCommissionTransactions: vi.fn(), getCommissionStatement: vi.fn(), previewCommissionPolicy: vi.fn(), publishCommissionPolicy: vi.fn(), resendCommissionEmail: vi.fn(), resendFailedCommissionEmails: vi.fn() }))

const current: finance.CommissionPolicy = { id: 'policy-1', version: 1, commissionBasisPoints: 200, rateLabel: '2.00%', effectiveFrom: new Date('2026-01-01T00:00:00+08:00'), termsVersion: 2, termsContent: 'Current terms', status: 'CURRENT' }
const bill = { id: 'bill-1', vendor_name: 'Test Supply', reference: 'STMT-OCT-1', state: 'ISSUED', period_start: '2026-10-01', period_end: '2026-10-31', due_on: '2026-11-19', charges_centavos: 60000, credits_centavos: 10000, paid_centavos: 20000, outstanding_centavos: 30000, overdue: false, email: { total: 1, sent: 1, failed: 0, blocked: 0, queued: 0 } }
const preview: finance.CommissionPolicyPreview = { vendorCount: 2, noticeHours: 0, noticeRequired: false, exampleCommissionCentavos: 15000, monthlyBasisCentavos: 1_000_000, estimatedMonthlyChangeCentavos: -5000, volumePeriod: '2026-08-01 to 2026-10-31', currentTerms: 'Current terms', newTerms: 'Proposed terms at 1.50%', emailSubject: 'Commission rate update: 2.00% -> 1.50%', emailHtml: '<p>Rendered email from the policy service</p>' }
const empty = { items: [], hasMore: false, total: 0 }
const overdue = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ policies: { current, latestVersion: 1, minNoticeDays: 30, canManage: true, canExport: true, eligibleVendorCount: 2, versions: [current] }, hasMore: false })
  vi.mocked(finance.financeKpis).mockResolvedValue(marketplacePaymentsFixture())
  vi.mocked(finance.listStatements).mockResolvedValue({ items: [bill], hasMore: false, total: 1, totals: { charges_centavos: 60000, credits_centavos: 10000, after_credits_centavos: 50000, outstanding_centavos: 30000 } })
  vi.mocked(finance.listCommissionTransactions).mockResolvedValue(empty)
  vi.mocked(finance.previewCommissionPolicy).mockResolvedValue(preview)
  vi.mocked(finance.publishCommissionPolicy).mockResolvedValue({ ...current, id: 'policy-2', version: 2, rateLabel: '1.50%', commissionBasisPoints: 150, delivery: { total: 2, sent: 0, queued: 2, failed: 0, blocked: 0 } })
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, can_resend: true, can_export: true, lock_version: 2, issuance_origin: 'SYSTEM', issued_at: '2026-11-07T00:00:00Z', lines: { items: [], meta: {} }, payments: { items: [], meta: {} }, rate_breakdown: [{ rate_label: '2.00%', basis_centavos: 3000000, commission_centavos: 60000 }], emails: [{ id: 'email-1', type: 'STATEMENT_ISSUED', state: 'SENT', attempts: 1, created_at: '2026-11-07T00:00:00Z', sent_at: '2026-11-07T00:01:00Z' }] })
  vi.mocked(finance.resendCommissionEmail).mockResolvedValue()
  vi.mocked(finance.resendFailedCommissionEmails).mockResolvedValue()
})

function mount() { return render(<MemoryRouter><CommissionManagementWorkspace navigation={<span>Finance view</span>} overdue={false} onOverdueChange={overdue} /></MemoryRouter>) }

test('bills separate before credits, credits, after credits and amount due with filter totals', async () => {
  mount()
  const table = within(await screen.findByRole('table', { name: 'Commission statements' }))
  const row = within(table.getByRole('row', { name: /Test Supply/ }))
  expect(row.getByText('₱600.00')).toBeVisible()
  expect(row.getByText('₱100.00')).toBeVisible()
  expect(row.getByText('₱500.00')).toBeVisible()
  expect(row.getByText('₱300.00')).toBeVisible()
  expect(table.getByRole('row', { name: /Totals/ })).toHaveTextContent('₱500.00')
  expect(screen.queryByRole('button', { name: 'Last 30 days' })).not.toBeInTheDocument()
  expect(within(await screen.findByRole('list', { name: /Commission collections for all months/ })).getAllByRole('button')).toHaveLength(12)
  expect(screen.getAllByText('TEST/DEMO billing')).toHaveLength(1)
})

test('one reporting period drives KPIs, bills and payments and keeps the search filter', async () => {
  mount()
  await screen.findByRole('table', { name: 'Commission statements' })
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Test Supply' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Collections year' }), { target: { value: '2026' } })
  fireEvent.click(await screen.findByRole('button', { name: 'October 2026' }))
  await waitFor(() => expect(finance.financeKpis).toHaveBeenCalledWith('2026-10-01', '2026-10-31'))
  expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, false, expect.objectContaining({ from: '2026-10-01', to: '2026-10-31' }), 'Test Supply', undefined)
  expect(finance.listCommissionTransactions).toHaveBeenLastCalledWith(1, expect.objectContaining({ from: '2026-10-01', to: '2026-10-31' }), undefined, 'Test Supply', undefined)
  expect(screen.getByRole('searchbox')).toHaveValue('Test Supply')
  expect(screen.getByRole('button', { name: 'October 2026' })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'View full year' }))
  await waitFor(() => expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, false, expect.objectContaining({ from: '2026-01-01', to: '2026-12-31' }), 'Test Supply', undefined))
  expect(screen.getByRole('button', { name: 'October 2026' })).toHaveAttribute('aria-pressed', 'false')
  fireEvent.change(screen.getByRole('combobox', { name: 'Collections year' }), { target: { value: '2024' } })
  fireEvent.click(await screen.findByRole('button', { name: 'February 2024' }))
  await waitFor(() => expect(finance.listStatements).toHaveBeenLastCalledWith(1, undefined, false, expect.objectContaining({ from: '2024-02-01', to: '2024-02-29' }), 'Test Supply', undefined))
})

test('monthly collections keep refunds separate, include zero months and keep rate beside terms without duplicate credits', async () => {
  const fixture = marketplacePaymentsFixture()
  fixture.trend = [{ period: new Date('2026-10-01T00:00:00Z'), collectedCentavos: 20000, refundedCentavos: 3000, earnedCentavos: 0, creditsCentavos: 0, netEarningsCentavos: 0, gmvCentavos: 0, buyerPaymentsCentavos: 0, buyerRefundsCentavos: 0 },
    { period: new Date('2026-11-01T00:00:00Z'), collectedCentavos: 0, refundedCentavos: 5000, earnedCentavos: 0, creditsCentavos: 0, netEarningsCentavos: 0, gmvCentavos: 0, buyerPaymentsCentavos: 0, buyerRefundsCentavos: 0 }]
  fixture.finance = fixture.finance.map(item => item.key === 'net_collected' ? { ...item, valueCentavos: 12000 } : item)
  vi.mocked(finance.financeKpis).mockResolvedValue(fixture)
  mount()
  fireEvent.change(screen.getByRole('combobox', { name: 'Collections year' }), { target: { value: '2026' } })
  const months = within(await screen.findByRole('region', { name: 'Monthly collections' }))
  expect(await months.findByText('₱120.00')).toBeVisible()
  expect(months.getByRole('button', { name: 'October 2026' })).toHaveTextContent('₱170.00')
  expect(months.getByRole('button', { name: 'October 2026' })).toHaveTextContent('Payments₱200.00Refunds₱30.00')
  expect(months.getByRole('button', { name: 'November 2026' })).toHaveTextContent('-₱50.00')
  expect(months.getByRole('button', { name: 'January 2026' })).toHaveTextContent('₱0.00')
  expect(screen.getByRole('region', { name: 'Current rate' })).toHaveTextContent('2.00%')
  expect(screen.getByRole('region', { name: 'Commission terms' })).toHaveTextContent('Payment deadline')
  expect(screen.queryByText('Credits applied')).not.toBeInTheDocument()
  expect(screen.queryByText('No comparison available')).not.toBeInTheDocument()
  expect(screen.queryByText(/Recovery every 5 minutes/)).not.toBeInTheDocument()
})

test('a failed annual report stays unknown and can retry without hiding the current bills', async () => {
  let annualCalls = 0
  vi.mocked(finance.financeKpis).mockImplementation(async (from, to) => {
    if (from.endsWith('-01-01') && to.endsWith('-12-31') && ++annualCalls === 1) throw new Error('Annual report unavailable')
    return { ...marketplacePaymentsFixture(), trend: [] }
  })
  mount()
  const months = within(screen.getByRole('region', { name: 'Monthly collections' }))
  const retry = await months.findByRole('button', { name: 'Try again' })
  expect(months.queryByRole('list')).not.toBeInTheDocument()
  expect(months.queryByText('₱0.00')).not.toBeInTheDocument()
  expect(screen.getByRole('table', { name: 'Commission statements' })).toBeVisible()
  fireEvent.click(retry)
  const list = await months.findByRole('list')
  expect(within(list).getAllByRole('button')).toHaveLength(12)
})

test('the rate stepper previews authoritative impact and publishes one reviewed request', async () => {
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Edit rate' }))
  const drawer = within(screen.getByRole('dialog'))
  fireEvent.change(drawer.getByLabelText('New commission rate (%)'), { target: { value: '1.50' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  fireEvent.change(drawer.getByLabelText('Internal reason'), { target: { value: 'Approved commercial rate review' } })
  fireEvent.change(drawer.getByLabelText('Vendor-facing message (optional)'), { target: { value: 'A lower rate for future transactions.' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(await drawer.findByText('2 Vendors will be notified')).toBeVisible()
  expect(drawer.getByText(/₱150.00 commission/)).toBeVisible()
  expect(drawer.getByTitle('Commission rate email preview')).toHaveAttribute('sandbox', '')
  expect(finance.publishCommissionPolicy).not.toHaveBeenCalled()
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(drawer.getByRole('button', { name: 'Publish new rate' })).toBeDisabled()
  fireEvent.click(drawer.getByRole('checkbox', { name: /I reviewed the rate/ }))
  fireEvent.click(drawer.getByRole('button', { name: 'Publish new rate' }))
  await waitFor(() => expect(finance.publishCommissionPolicy).toHaveBeenCalledWith(expect.objectContaining({ commissionBasisPoints: 150, expectedVersion: 1, effectiveFrom: null, reason: 'Approved commercial rate review', vendorMessage: 'A lower rate for future transactions.', noticeOverride: false }), expect.stringMatching(/^[0-9a-f-]{36}$/)))
  expect(await drawer.findByText(/Notified 0 of 2/)).toBeVisible()
})

test('an immediate increase requires the explicit notice override and a reason', async () => {
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Edit rate' }))
  const drawer = within(screen.getByRole('dialog'))
  fireEvent.change(drawer.getByLabelText('New commission rate (%)'), { target: { value: '3.00' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(await drawer.findByText(/Increases require 30 days/)).toBeVisible()
  fireEvent.click(drawer.getByLabelText('Explicitly override the minimum notice period'))
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(await drawer.findByText(/Give a notice override reason/)).toBeVisible()
  fireEvent.change(drawer.getByLabelText('Notice override reason'), { target: { value: 'Explicitly approved short notice exception' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(drawer.getByLabelText('Internal reason')).toBeVisible()
  expect(finance.publishCommissionPolicy).not.toHaveBeenCalled()
})

test('a configured zero-day notice period allows an immediate increase without an override', async () => {
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ policies: { current, latestVersion: 1, minNoticeDays: 0, canManage: true, versions: [current] }, hasMore: false })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Edit rate' }))
  const drawer = within(screen.getByRole('dialog'))
  fireEvent.change(drawer.getByLabelText('New commission rate (%)'), { target: { value: '3.00' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Continue' }))
  expect(drawer.getByLabelText('Internal reason')).toBeVisible()
  expect(drawer.queryByLabelText('Explicitly override the minimum notice period')).not.toBeInTheDocument()
})

test('statement drawer shows saved rate detail and permission-gated email resend', async () => {
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  expect(await drawer.findByRole('heading', { name: 'Commission invoice' })).toBeVisible()
  expect(drawer.getByRole('table', { name: 'Statement rates' })).toHaveTextContent('2.00%')
  fireEvent.click(drawer.getByRole('tab', { name: 'Charges and credits' }))
  expect(await drawer.findByRole('table', { name: 'Statement charges and credits' })).toBeVisible()
  fireEvent.click(drawer.getByRole('tab', { name: 'Activity and emails' }))
  fireEvent.click(drawer.getByRole('button', { name: 'Resend email' }))
  await waitFor(() => expect(finance.resendCommissionEmail).toHaveBeenCalledWith('email-1', expect.stringMatching(/^[0-9a-f-]{36}$/)))
  expect(await drawer.findByText(/Statement email queued/)).toBeVisible()
})

test('paid Admin invoices show the billed Vendor, green check and recorded totals without payment controls', async () => {
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, state: 'PAID', issued_on: '2026-11-01', outstanding_centavos: 0, paid_centavos: 50000, can_export: true, rate_breakdown: [{ rate_label: '2.00%', basis_centavos: 3000000, commission_centavos: 60000 }], emails: [] })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  const invoice = within(await drawer.findByRole('article', { name: 'Commission invoice' }))
  expect(invoice.getByText('Test Supply')).toBeVisible()
  expect(invoice.getByText('Billed to')).toBeVisible()
  expect(invoice.getByText('Paid')).toHaveClass('text-status-success-text')
  expect(invoice.getByText('Paid').querySelector('svg')).toHaveClass('lucide-circle-check')
  expect(invoice.getByText('Paid in full')).toBeVisible()
  const totals = within(invoice.getByLabelText('Invoice totals'))
  expect(totals.getByText('Commission after credits').parentElement).toHaveTextContent('₱500.00')
  expect(totals.getByText('Paid before refunds').parentElement).toHaveTextContent('-₱500.00')
  expect(totals.getByText('Amount due').parentElement).toHaveTextContent('₱0.00')
  expect(drawer.queryByRole('button', { name: /^Pay / })).not.toBeInTheDocument()
  expect(drawer.getByRole('button', { name: 'Export PDF' })).toBeVisible()
})

test('Admin invoices disclose the same posted VAT after credits while keeping payments separate', async () => {
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, can_export: true, rate_breakdown: [], tax_breakdown: { commission_exclusive_centavos: 44643, vat_centavos: 5357, total_inclusive_centavos: 50000 } })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  const totals = within(await drawer.findByLabelText('Invoice totals'))
  expect(totals.getByText('Commission excluding VAT').parentElement).toHaveTextContent('₱446.43')
  expect(totals.getByText('VAT on commission (12%)').parentElement).toHaveTextContent('₱53.57')
  expect(totals.getByText('Commission after credits').parentElement).toHaveTextContent('₱500.00')
  expect(totals.getByText('Amount due').parentElement).toHaveTextContent('₱300.00')
})

test.each(['DRAFT', 'VOIDED'])('zero-due %s invoices do not imply payment or expose forbidden exports', async state => {
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, state, issued_on: '', due_on: '', outstanding_centavos: 0, paid_centavos: 0, can_export: false, rate_breakdown: [], emails: [] })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  const invoice = await drawer.findByRole('article', { name: 'Commission invoice' })
  expect(invoice).toHaveAttribute('data-paid', 'false')
  expect(within(invoice).getByText(state === 'DRAFT' ? 'Preparing' : 'Voided')).toBeVisible()
  if (state === 'DRAFT') expect(within(invoice).getByText('Set on issuance')).toBeVisible()
  expect(within(invoice).queryByText('Paid in full')).not.toBeInTheDocument()
  expect(drawer.queryByRole('button', { name: 'Export PDF' })).not.toBeInTheDocument()
  expect(drawer.queryByRole('button', { name: /^Pay / })).not.toBeInTheDocument()
})

test('unpaid invoices show the outstanding amount and retain independent charge and payment pagination', async () => {
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, state: 'PARTIALLY_PAID', can_export: true, emails: [], rate_breakdown: [], lines: { items: [{ id: 'line-1', type: 'CREDIT', description: 'Approved credit', amount_centavos: 10000 }], meta: { has_more: true } }, payments: { items: [{ id: 'payment-1', status: 'PAID', channel_name: 'GCash', paid_at: '2026-11-02T00:00:00Z', total_centavos: 20000 }], meta: { has_more: true } } })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  expect(await drawer.findByText('Awaiting Vendor payment.')).toBeVisible()
  expect(drawer.getByText('Partly paid')).toBeVisible()
  expect(within(drawer.getByLabelText('Invoice totals')).getByText('Amount due').parentElement).toHaveTextContent('₱300.00')
  fireEvent.click(drawer.getByRole('tab', { name: 'Charges and credits' }))
  expect(drawer.getByRole('table', { name: 'Statement charges and credits' })).toHaveTextContent('-₱100.00')
  fireEvent.click(drawer.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.getCommissionStatement).toHaveBeenLastCalledWith('bill-1', 2, 1))
  fireEvent.click(drawer.getByRole('tab', { name: /^Payments$/ }))
  expect(drawer.getByRole('table', { name: 'Statement payments' })).toHaveTextContent('₱200.00')
  fireEvent.click(drawer.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(finance.getCommissionStatement).toHaveBeenLastCalledWith('bill-1', 2, 2))
})

test('read-only roles have no rate or email mutation controls', async () => {
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ policies: { current, latestVersion: 1, canManage: false, versions: [current] }, hasMore: false })
  vi.mocked(finance.getCommissionStatement).mockResolvedValue({ ...bill, can_resend: false, emails: [{ id: 'email-1', state: 'SENT', type: 'STATEMENT_ISSUED', attempts: 1, created_at: '2026-11-07T00:00:00Z' }] })
  mount()
  await screen.findByText('2.00%')
  expect(screen.queryByRole('button', { name: 'Edit rate' })).not.toBeInTheDocument()
  fireEvent.click(await screen.findByRole('button', { name: 'Test Supply' }))
  const drawer = within(screen.getByRole('dialog'))
  fireEvent.click(drawer.getByRole('tab', { name: 'Activity and emails' }))
  await drawer.findByText(/delivery attempts/)
  expect(drawer.queryByRole('button', { name: 'Resend email' })).not.toBeInTheDocument()
})

test('failed rate delivery exposes resend failed without changing the policy', async () => {
  const policy = { ...current, delivery: { total: 2, sent: 1, failed: 1, queued: 0, blocked: 0 } }
  vi.mocked(finance.listCommissionPolicies).mockResolvedValue({ policies: { current: policy, latestVersion: 1, canManage: true, versions: [policy] }, hasMore: false })
  mount()
  fireEvent.click(await screen.findByRole('button', { name: 'View history' }))
  expect(await screen.findByText('Notified 1 of 2, 1 failed')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Resend failed' }))
  await waitFor(() => expect(finance.resendFailedCommissionEmails).toHaveBeenCalledWith('policy-1', expect.any(String)))
  expect(finance.publishCommissionPolicy).not.toHaveBeenCalled()
})
