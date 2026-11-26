import { BackNavigation, buttonClassName, openPendingWindow, shouldRotateIdempotencyKey } from '@materyalph/web-ui'
import { DocumentExportButton } from '@materyalph/web-ui'
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Banknote, CreditCard, Download, ExternalLink, History, Info, Link2, RefreshCw, ShieldAlert, Wallet } from 'lucide-react'
import {
  ALL_DATES, ActiveFilters, useCommissionPolicyClock, AnalyticsSummary, XenditWalletCard, MonthlyEarningsCards, Button, CommissionOrderTable, CommissionRateSummary, DashboardPanel, DateFilter, DenseLedgerTable, FilterTabs, FinanceAmount, FinanceBreakdownPanel, FinancePaymentMethod, FinanceTransactionList, FormDialog, Pagination, PaymentAttemptBadge, PaymentChannelList,
  StatusBadge, StatusMessage, InfoNote, EmptyState, formatChartDay, formatChartMonth, formatCount, formatManilaDateTime, formatPesoCentavos, type DateFilterRange,
  XenditAccountDetails, XenditAccountManager, XenditDashboardLink, useAccountVerification,
} from '@materyalph/web-ui'
import {
  channelRows, exportTransactions, getCommissionMonitoring, getEarnings, getFinanceOverview, getMonthlyEarnings, getXenditWallet, getStatement, listTransactions, payStatement, readableFinanceError, refreshFeePayment, section,
  verifyXenditAccount, changeXenditAccount, xenditAccountAuthApi,
  type FeeStatementDetail, type FinanceRow, type FinanceTab, type PaymentAttempt, type PaymentStatusFilter, type VendorEarnings, type VendorFinanceOverview,
} from '../lib/finance-api'
import { pesoInputToCentavos } from '../lib/orders-api'
import { getVendorOnboarding, newIdempotencyKey } from '../lib/onboarding-api'
import { CommissionTerms } from '../components/CommissionTerms'
import { earningsCalculations } from '../components/earnings-calculations'
import { storeName } from '../lib/catalog-access'
import { useOnboardingSnapshot } from '../lib/vendor-status'
import { ErrorState, LoadingState, PageHeader, VendorShell } from './PhaseThreeVendorPages'
import { dateRangeFromParams, dateRangePatch } from '../lib/date-filters'
import { CommissionInvoice, CommissionSummaryLayout, CommissionTermsSummary } from '@materyalph/web-ui'

type Snapshot = NonNullable<ReturnType<typeof useOnboardingSnapshot>['snapshot']>

/**
 * Owner-only finance gate. The server enforces it on every request (FINANCE_OWNER_ONLY); this gate only avoids
 * showing a dead page. A Store Manager's operational order access never reaches these modules.
 */
function FinanceGate({ activeHref, permission, children }: { activeHref: string; permission: 'portal.wallet' | 'portal.earnings'; children: (snapshot: Snapshot, publish: (snapshot: Snapshot) => void) => ReactNode }) {
  const { snapshot, loading, error, refresh, setSnapshot } = useOnboardingSnapshot()
  if (loading) return <VendorShell activeHref={activeHref} accountLabel="Vendor" navigationData={null}><LoadingState label="Loading finance…" /></VendorShell>
  if (error || !snapshot) return <VendorShell activeHref={activeHref} accountLabel="Vendor" navigationData={null}><ErrorState message={error ?? 'Finance is unavailable.'} onRetry={() => void refresh()} /></VendorShell>
  return <VendorShell activeHref={activeHref} accountLabel={storeName(snapshot)} navigationData={snapshot}>
    {snapshot.permissions.includes(permission) ? children(snapshot, setSnapshot) : <OwnerOnly />}
  </VendorShell>
}

function OwnerOnly() {
  return <div className="grid gap-3 mp-card mp-card-padded" role="alert">
    <div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 shrink-0 text-text-action" size={20} aria-hidden="true" />
      <div><PageHeader eyebrow="Finance" title="Store-wide finance is Owner-only" description="Access depends on your assigned role." />
        <p className="mt-1 text-sm text-text-secondary">Earnings, Transactions and commission statements and finance exports are available to the Vendor Owner. Order-specific payment status stays visible on each order you can work on.</p></div></div>
    <Link className="text-sm font-semibold text-text-action underline" to="/orders">Go to Orders</Link>
  </div>
}

type FinanceView = 'overview' | 'commissions' | 'xendit'

const FINANCE_VIEWS: { value: FinanceView; label: string }[] = [
  { value: 'overview', label: 'Finance overview' }, { value: 'commissions', label: 'Commission monitoring' },
  { value: 'xendit', label: 'Xendit Wallet' },
]

function FinanceTabs({ current }: { current: FinanceView }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  return <FilterTabs appearance="tabs" label="Finance sections" value={current} chips={FINANCE_VIEWS} onChange={value => {
    if (value === 'commissions') { navigate('/finance/commissions'); return }
    const next = new URLSearchParams()
    for (const key of ['from', 'to', 'year', 'month']) { const value = params.get(key); if (value) next.set(key, value) }
    if (value !== 'overview') next.set('section', value)
    navigate({ pathname: '/finance', search: next.toString() })
  }} />
}

function useLoader<T>(load: () => Promise<T>, key?: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const reload = useCallback(() => setAttempt(value => value + 1), [])
  useEffect(() => {
    let active = true
    if (key !== undefined) setData(null)
    setError(null)
    load().then(value => { if (active) setData(value) }).catch(async cause => { const text = await readableFinanceError(cause); if (active) setError(text) })
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the loader identity is stable per page; attempt drives reloads.
  }, [attempt, key])
  return { data, setData, error, reload }
}

// ── Finance overview ────────────────────────────────────────────────────────────────────────────

export function VendorFinancePage() {
  return <FinanceGate activeHref="/finance" permission="portal.wallet">{snapshot => <FinanceOverview canViewEarnings={snapshot.permissions.includes('portal.earnings')} canViewTransactions />}</FinanceGate>
}

function FinanceOverview({ canViewEarnings, canViewTransactions, earningsRoute = false }: { canViewEarnings: boolean; canViewTransactions: boolean; earningsRoute?: boolean }) {
  const { data, error, reload } = useLoader(getFinanceOverview)
  const [params] = useSearchParams()
  const requestedSection = params.get('section')
  // Former Xendit links open the combined overview and retain their selected dates.
  const current = ['xendit', 'threshold'].includes(requestedSection ?? '') ? 'xendit' : 'overview'
  const period = useFinancePeriod()
  if (error) return <div className="grid gap-4"><ErrorState message={error} onRetry={reload} /></div>
  if (!data) return <LoadingState label="Loading finance overview…" />
  const mandatory = data.notices.filter(notice => notice.mandatory)

  return <div className="grid min-w-0 gap-4">
    <PageHeader compact eyebrow="Finance" title={current === 'xendit' ? 'Xendit Wallet' : earningsRoute ? 'Earnings' : 'Finance overview'} description={current === 'xendit' ? 'Your connected Xendit account balance and payment channels.' : 'Sales, collections and commission in one place.'} actions={canViewEarnings && current === 'overview' ? period.exportButton : undefined} />
    <FinanceTabs current={current} />
    {mandatory.length > 0 && <section aria-labelledby="notices-heading" className="grid gap-2">
      <h2 id="notices-heading" className="text-base font-semibold">Required finance notices</h2>
      <ul className="grid gap-2">{mandatory.slice(0, 3).map(notice => <li key={notice.id} className="rounded-control border border-status-error-border bg-status-error-surface p-3 text-sm text-status-error-text"><p className="font-semibold">{notice.title}</p><p className="mt-1">{notice.body}</p><p className="mt-1 text-xs">{formatManilaDateTime(notice.createdAt)} · Cannot be turned off</p></li>)}</ul>
    </section>}
    <section role="tabpanel" aria-label={FINANCE_VIEWS.find(view => view.value === current)?.label} className="min-w-0">
      {current === 'overview' ? <div className="grid min-w-0 gap-4">
        {canViewEarnings ? <Earnings period={period} /> : <StatusMessage tone="info">Sales reporting is unavailable for this account.</StatusMessage>}
        {canViewTransactions && <TransactionHistory period={period} />}
      </div> : <div className="grid min-w-0 gap-4">
        <XenditWallet paymentOverview={data} />
      </div>}
    </section>
  </div>
}

function FinancePaymentChannels({ data }: { data: VendorFinanceOverview }) {
  const online = section(data.onlineChannels)
  return <DashboardPanel density="compact" title="Online payment channels">
    <PaymentChannelList layout="grid" showLogos showRates={false} caption="Configured online channels" channels={channelRows(online.channels)} />
  </DashboardPanel>
}

export function VendorCommissionPage() {
  return <FinanceGate activeHref="/finance" permission="portal.wallet">{(_, publish) => <CommissionMonitoring onSnapshotSaved={publish} />}</FinanceGate>
}

function CommissionMonitoring({ onSnapshotSaved }: { onSnapshotSaved: (snapshot: Snapshot) => void }) {
  const [page, setPage] = useState(1)
  const [statementRefresh, setStatementRefresh] = useState(0)
  const [termsOpen, setTermsOpen] = useState(false)
  const result = useLoader(() => getCommissionMonitoring(page), String(page))
  const data = result.data?.monitoring
  const monthLabel = data?.currentMonth.label
  const previousMonth = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (!monthLabel) return
    if (previousMonth.current && previousMonth.current !== monthLabel) setPage(1)
    previousMonth.current = monthLabel
  }, [monthLabel])
  const refreshAt = [data?.nextPolicy?.effectiveFrom, data?.monthlyPayments.resetsAt, data?.currentMonth.billsAt].filter((date): date is Date => date != null).sort((a, b) => a.valueOf() - b.valueOf())[0]
  useCommissionPolicyClock(refreshAt, result.reload)
  const total = data?.summary
  return <div className="mp-commission-monitoring grid min-w-0 gap-4">
    <PageHeader compact eyebrow="Finance" title="Commission monitoring" description="Track this month’s commission and pay your issued bills." actions={<Button variant="outline" onClick={() => { result.reload(); setStatementRefresh(value => value + 1) }}><RefreshCw size={16} aria-hidden="true" />Refresh</Button>} />
    <FinanceTabs current="commissions" />
    {result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : !data || !total ? <LoadingState label="Loading commission monitoring…" /> : <>
      {!data.termsAccepted && <StatusMessage tone="info">Review and accept the current Commission Terms before new transactions use this rate. Existing orders keep their saved rate.</StatusMessage>}
      <CommissionSummaryLayout rate={<CommissionRateSummary embedded rateLabel={data.currentPolicy?.rateLabel} effectiveFrom={data.currentPolicy?.effectiveFrom} nextRateLabel={data.nextPolicy?.rateLabel} nextEffectiveFrom={data.nextPolicy?.effectiveFrom}
        actions={<Button variant="outline" aria-haspopup="dialog" onClick={() => setTermsOpen(true)}>Review Commission Terms</Button>} />}>
        <CommissionStatementsPanel refreshToken={statementRefresh} outstandingCentavos={total.outstandingCentavos} overdueCentavos={total.overdueCentavos} />
        <CommissionTermsSummary embedded policy={data.currentPolicy} />
      </CommissionSummaryLayout>
      <DashboardPanel density="compact" title="Commission by order" description={`${data.currentMonth.label} · Materials are after discounts, excluding VAT and delivery.`}
        footer={(page > 1 || result.data?.hasMore) ? <Pagination page={page} hasMore={result.data?.hasMore ?? false} onChange={setPage} /> : undefined}>
        <CommissionOrderTable rows={data.assessments} totals={data.assessmentTotals} month={data.currentMonth} />
      </DashboardPanel>
    </>}
    {termsOpen && <CommissionTermsDialog onClose={() => setTermsOpen(false)} onSaved={snapshot => { onSnapshotSaved(snapshot); result.reload() }} />}
  </div>
}

function StatementState({ state, overdue = false }: { state: string; overdue?: boolean }) {
  return <StatusBadge label={overdue ? 'Overdue' : state === 'PAID' ? 'Paid' : state === 'PARTIALLY_PAID' ? 'Partly paid' : state === 'VOIDED' ? 'Voided' : 'Unpaid'} tone={overdue ? 'error' : state === 'PAID' ? 'success' : state === 'PARTIALLY_PAID' ? 'warning' : state === 'VOIDED' ? 'neutral' : 'info'} />
}

function CommissionStatementsPanel({ refreshToken, outstandingCentavos, overdueCentavos }: { refreshToken: number; outstandingCentavos: number; overdueCentavos: number }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('statement_page') ?? '1') || 1)
  const result = useLoader(() => listTransactions('STATEMENTS', page, { statementState: 'NOT_PAID' }), JSON.stringify([page, refreshToken]))
  const historyOpen = params.get('statement_history') === '1'
  const showHistory = (open: boolean) => setParams(current => {
    const next = new URLSearchParams(current)
    if (open) next.set('statement_history', '1'); else next.delete('statement_history')
    return next
  }, { replace: true })
  const search = params.toString()
  return <div id="commission-statements" className="mp-commission-statements">
    <DashboardPanel embedded density="compact" title="Commission bills" description="Amount to pay from issued bills"
      action={<Button variant="outline" aria-haspopup="dialog" onClick={() => showHistory(true)}><History size={16} aria-hidden="true" />History</Button>}
      footer={(page > 1 || result.data?.hasMore || Boolean(result.data?.items.length)) ? <div className="grid gap-2 py-2">
        {Boolean(result.data?.items.length) && <CommissionStatementExports state="NOT_PAID" />}
        {(page > 1 || result.data?.hasMore) && <Pagination page={page} hasMore={result.data?.hasMore ?? false} onChange={next => setParams(current => { const updated = new URLSearchParams(current); updated.set('statement_page', String(next)); return updated }, { replace: true })} />}
      </div> : undefined}>
      <div className="mp-commission-payment-total" data-settled={outstandingCentavos === 0 || undefined}><span className="sr-only">Amount to pay</span><strong>{formatPesoCentavos(outstandingCentavos)}</strong>{overdueCentavos > 0 && <span className="text-status-error-text">Includes {formatPesoCentavos(overdueCentavos)} overdue.</span>}</div>
      {result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : !result.data ? <LoadingState label="Loading commission statements…" /> : result.data.items.length === 0 ? <p className="text-sm leading-6 text-text-secondary">No unpaid bills. Paid bills are in History.</p> :
        <ul className="mp-commission-statement-list" aria-label="Published commission statements" tabIndex={0}>{result.data.items.map(row => <li key={String(row.id)}>
          <Link className="mp-commission-statement-link" aria-label={`View bill ${String(row.reference)}, ${formatPesoCentavos(Number(row.outstanding_centavos))} due`} to={`/finance/statements/${String(row.id)}${search ? `?${search}` : ''}`}><span>{formatChartMonth(String(row.period_start))}<span className="ml-2 font-normal underline underline-offset-4">View bill</span></span><strong>{formatPesoCentavos(Number(row.outstanding_centavos))}<span className="sr-only"> due</span></strong></Link>
          <div className="mp-commission-statement-meta"><span>Due {formatChartDay(String(row.due_on))}</span><StatementState state={String(row.state)} overdue={Boolean(row.overdue)} /></div>
        </li>)}</ul>}
    </DashboardPanel>
    {historyOpen && <CommissionStatementHistory refreshToken={refreshToken} onClose={() => showHistory(false)} />}
  </div>
}

function CommissionStatementExports({ state, range = ALL_DATES }: { state: 'PAID' | 'NOT_PAID'; range?: DateFilterRange }) {
  const filters = { tab: 'STATEMENTS', statement_state: state, ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) }
  return <div className="flex flex-wrap gap-2">
    <DocumentExportButton basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} audience="vendor" types={['TRANSACTION_HISTORY']} filters={filters} title="Commission statements" />
    <DocumentExportButton basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} audience="vendor" types={['TRANSACTION_HISTORY']} format="CSV" filters={filters} title="Commission statements" />
  </div>
}

function CommissionStatementHistory({ refreshToken, onClose }: { refreshToken: number; onClose: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('history_page') ?? '1') || 1)
  const range = params.has('from') || params.has('to') ? dateRangeFromParams(params) : ALL_DATES
  const filters = { statementState: 'PAID' as const, ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) }
  const result = useLoader(() => listTransactions('STATEMENTS', page, filters), JSON.stringify([page, range.from, range.to, refreshToken]))
  const update = (patch: Record<string, string>) => setParams(current => {
    const next = new URLSearchParams(current)
    for (const [key, value] of Object.entries(patch)) { if (value) next.set(key, value); else next.delete(key) }
    if (!('history_page' in patch)) next.delete('history_page')
    return next
  }, { replace: true })
  const search = params.toString()
  return <FormDialog open size="compact" initialFocus="title" title="Commission statement history" description="Fully paid commission statements. Filter by statement issue date." onClose={onClose}
    bodyClassName="mp-commission-history min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6"
    headerDetails={<DateFilter title="Statement issue dates" value={range} onChange={next => update(dateRangePatch(next))} />}
    footer={result.data && (result.data.items.length > 0 || page > 1) ? <div className="grid gap-3">
      {result.data.items.length > 0 && <CommissionStatementExports state="PAID" range={range} />}
      {(page > 1 || result.data.hasMore) && <Pagination page={page} hasMore={result.data.hasMore} onChange={next => update({ history_page: String(next) })} />}
    </div> : null}>
    {result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : !result.data ? <LoadingState label="Loading paid commission statements…" /> : result.data.items.length === 0 ? <p className="py-3 text-sm text-text-secondary">{range.from || range.to ? 'No paid commission statements in these dates.' : 'No paid commission statements yet.'}</p> :
      <DenseLedgerTable<FinanceRow & { key: string }> compact responsive caption="Paid commission statements" rowKey={row => row.key} rows={result.data.items.map(row => ({ ...row, key: String(row.id) }))} columns={[
        { key: 'reference', header: 'Statement', cell: row => <div className="grid gap-1"><Link className="inline-flex min-h-11 items-center break-all font-semibold text-text-action underline underline-offset-4" to={`/finance/statements/${String(row.id)}?${search}`}>{String(row.reference)}</Link><span className="text-xs text-text-secondary">{formatChartMonth(String(row.period_start))}</span></div> },
        { key: 'issued', header: 'Issued', cell: row => String(row.issued_on) },
        { key: 'paid', header: 'Amount paid', headerClassName: 'text-right', className: 'text-right tabular-nums font-semibold', cell: row => formatPesoCentavos(Number(row.paid_centavos)) },
      ]} />}
  </FormDialog>
}

function CommissionTermsDialog({ onClose, onSaved }: { onClose: () => void; onSaved: (snapshot: Snapshot) => void }) {
  // Fetch again on every open so the version and organization lock are current.
  const { data, setData, error, reload } = useLoader(getVendorOnboarding)
  const [busy, setBusy] = useState(false)
  return <FormDialog open title="Review Commission Terms" description="Read your store's current agreement and review its acceptance status here in Finance." busy={busy} onClose={onClose}
    footer={<div className="flex justify-end"><Button variant="outline" disabled={busy} onClick={onClose}>Done</Button></div>}>
    {error ? <ErrorState message={error} onRetry={reload} /> : !data ? <LoadingState label="Loading Commission Terms…" /> : <CommissionTerms snapshot={data} onBusyChange={setBusy} onSaved={snapshot => { setData(snapshot); onSaved(snapshot) }} />}
  </FormDialog>
}

// ── Transactions ─────────────────────────────────────────────────────────────────────────

const TABS: { value: FinanceTab; label: string }[] = [
  { value: 'PAYMENTS', label: 'Payments' },
]
const EMPTY: Record<FinanceTab, string> = {
  PAYMENTS: 'No payments yet. Online payments and Cash on Delivery or In-Store orders appear here.', PHYSICAL: 'No Cash on Delivery or In-Store records yet.',
  STATEMENTS: 'No issued commission statements yet.', REFUNDS: 'No refunds or adjustments.',
}

/** Labels match the badge each Payments row shows, so the dropdown and the table read the same. */
const PAYMENT_STATUSES: { value: PaymentStatusFilter; label: string }[] = [
  { value: 'PAID', label: 'Paid — verified by provider' }, { value: 'PAID_REFUNDED', label: 'Paid — refunded' }, { value: 'PAID_PARTIALLY_REFUNDED', label: 'Paid — partially refunded' },
  { value: 'PAID_REFUND_PENDING', label: 'Paid — refund pending' }, { value: 'PAID_REFUND_FAILED', label: 'Paid — refund failed' }, { value: 'PENDING', label: 'Pending verification' },
  { value: 'FAILED', label: 'Failed — not charged' }, { value: 'EXPIRED', label: 'Expired — not charged' }, { value: 'LATE_CAPTURE', label: 'Late capture' },
  { value: 'PHYSICAL_COLLECTED', label: 'Cash — collected (Vendor record)' }, { value: 'PHYSICAL_PARTIAL', label: 'Cash — partially collected' },
  { value: 'PHYSICAL_TO_RECORD', label: 'Cash — handed over, not recorded' }, { value: 'PHYSICAL_AWAITING', label: 'Cash — awaiting delivery or pickup' },
  { value: 'PHYSICAL_RELEASED', label: 'Cash — not collected, order cancelled' },
]

export function VendorTransactionHistoryPage() {
  const [params] = useSearchParams()
  const next = new URLSearchParams(params)
  if (params.get('tab') === 'STATEMENTS') {
    next.delete('tab')
    if (next.has('page')) { next.set('statement_page', next.get('page')!); next.delete('page') }
    return <Navigate replace to={{ pathname: '/finance/commissions', search: next.toString(), hash: '#commission-statements' }} />
  }
  if (next.get('tab') === 'REMITTANCES') next.set('tab', 'PAYMENTS')
  next.delete('section')
  return <Navigate replace to={{ pathname: '/finance', search: next.toString(), hash: '#finance-transactions' }} />
}

function TransactionHistory({ period }: { period: ReturnType<typeof useFinancePeriod> }) {
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const sectionRef = useRef<HTMLElement>(null)
  const tabs = TABS
  const tab = (tabs.some(item => item.value === params.get('tab')) ? params.get('tab') : 'PAYMENTS') as FinanceTab
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1)
  const { range } = period
  const status = tab === 'PAYMENTS' ? PAYMENT_STATUSES.find(item => item.value === params.get('status')) : undefined
  const dates = { ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) }
  const statusValue = status?.value
  const filters = { ...dates, ...(statusValue ? { status: statusValue } : {}) }
  const update = (patch: Record<string, string>) => setParams(current => {
    const next = new URLSearchParams(current)
    for (const [key, value] of Object.entries(patch)) { if (value) next.set(key, value); else next.delete(key) }
    if (!('page' in patch)) next.delete('page')
    return next
  }, { replace: true })
  const [rows, setRows] = useState<FinanceRow[] | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (hash === '#finance-transactions') sectionRef.current?.scrollIntoView({ block: 'start' })
  }, [hash])
  useEffect(() => {
    let active = true
    setRows(null); setError(null)
    listTransactions(tab, page, { ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}), ...(statusValue ? { status: statusValue } : {}) }).then(result => { if (active) { setRows(result.items); setHasMore(result.hasMore) } }).catch(async cause => { const text = await readableFinanceError(cause); if (active) setError(text) })
    return () => { active = false }
  }, [tab, page, range.from, range.to, statusValue, attempt])
  async function download() {
    setExporting(true)
    try {
      const blob = await exportTransactions(tab, filters)
      const url = URL.createObjectURL(blob)
      const link = Object.assign(document.createElement('a'), { href: url, download: `materyalph-${tab.toLowerCase()}-test.csv` })
      link.click(); URL.revokeObjectURL(url)
    } catch (cause) { setError(await readableFinanceError(cause)) }
    finally { setExporting(false) }
  }
  return <section ref={sectionRef} id="finance-transactions" aria-label="Transactions" className="grid min-w-0 scroll-mt-4 gap-4">
    <InfoNote>Use your authorized Xendit dashboard for available funds and money withdrawals.</InfoNote>
    <DashboardPanel title={tabs.find(item => item.value === tab)?.label ?? transactionLabel(tab)}
      {...(tab === 'PAYMENTS' ? { description: `${period.label} · Online payments and recorded cash receipts. Commission is billed separately.` } : {})}
      density="compact" divided action={<div className="flex w-full min-w-0 max-w-full flex-wrap items-center justify-end gap-2 xl:w-auto xl:max-w-[calc(100%_-_14rem)]">
      {tabs.length > 1 && <FilterTabs label="Transaction type" chips={tabs} value={tab} onChange={value => update({ tab: value, status: '' })} />}
      {tab === 'PAYMENTS' && <label className="flex min-w-0 items-center gap-2 text-sm font-semibold">Status
        <select className="min-h-11 w-56 min-w-0 max-w-full rounded-control border border-border-default bg-surface-primary px-3 text-sm font-normal" value={status?.value ?? ''} onChange={event => update({ status: event.target.value })}>
          <option value="">All statuses</option>
          {PAYMENT_STATUSES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>}
      <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
        <DocumentExportButton basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} audience="vendor" types={['TRANSACTION_HISTORY']} filters={{ tab, ...filters }} title="Transactions" />
        <Button variant="secondary" disabled={exporting || !rows || rows.length === 0} onClick={() => void download()}><Download size={16} aria-hidden="true" />{exporting ? 'Preparing…' : 'Export CSV'}</Button>
      </div>
    </div>} footer={(page > 1 || hasMore) ? <Pagination page={page} hasMore={hasMore} busy={rows === null} onChange={next => update({ page: String(next) })} /> : undefined}>
    <ActiveFilters filters={[
      ...(status ? [{ key: 'status', label: status.label, onRemove: () => update({ status: '' }) }] : []),
    ]} onClear={() => update({ status: '' })} />
    {error ? <ErrorState message={error} onRetry={() => setAttempt(value => value + 1)} />
      : rows === null ? <LoadingState label="Loading records…" />
        : rows.length === 0 ? <EmptyState icon={<Wallet size={24} aria-hidden="true" />} message={EMPTY[tab]} action={<Button variant="secondary" onClick={() => setAttempt(value => value + 1)}>Retry</Button>} />
          : <TransactionTable tab={tab} rows={rows} />}
    </DashboardPanel>
  </section>
}

type Column = { header: string; cell: (row: FinanceRow) => ReactNode; numeric?: boolean }
const money = (key: string, deduction = false, total = false): Column['cell'] => row => <FinanceAmount centavos={row[key] === null || row[key] === undefined ? null : Number(row[key])} deduction={deduction} total={total} />
const text = (key: string): Column['cell'] => row => String(row[key] ?? '—').replaceAll('_', ' ')
const transactionLabels: Record<string, string> = {
  FULL_ORDER_PAYMENT: 'Full order payment', NRPC_ASSURANCE_PAYMENT: 'NRPC assurance payment', REMAINING_BALANCE_PAYMENT: 'Remaining balance payment',
  CASH_ON_DELIVERY: 'Cash on Delivery', IN_STORE_PAYMENT: 'In-Store payment', XENDIT_TEST: 'Xendit TEST', SIMULATED: 'Simulated',
  VENDOR_RECORD: 'Vendor record',
}
const transactionLabel = (value: unknown) => value === null || value === undefined || value === '' ? '—' : transactionLabels[String(value)] ?? String(value).replaceAll('_', ' ').toLowerCase().replace(/^./, letter => letter.toUpperCase())
/** The order reference, opening the order when the record belongs to one. */
const orderLink: Column['cell'] = row => row.order_id ? <Link className="mp-finance-order-link" to={`/orders/${String(row.order_id)}`}>{String(row.reference)}</Link> : text('reference')(row)
const transactionDate: Column['cell'] = row => <time dateTime={typeof row.at === 'string' ? row.at : undefined}>{formatManilaDateTime(row.at as string).replace(' (Asia/Manila)', '').replace(/ (AM|PM)$/, '\u00a0$1')}</time>

const COLUMNS: Record<FinanceTab, Column[]> = {
  PAYMENTS: [
    { header: 'Order', cell: row => <div className="mp-finance-record">{orderLink(row)}<FinancePaymentMethod kind={row.kind === 'PHYSICAL' ? 'PHYSICAL' : 'ONLINE'} /><span className="mp-finance-record-note">{transactionLabel(row.purpose)}</span><span className="mp-finance-record-note">{transactionDate(row)} · Asia/Manila</span></div> },
    { header: 'Status', cell: row => <div className="mp-finance-record">{<PaymentAttemptBadge status={String(row.status)} refundStatus={String(row.refund_state ?? 'NOT_REQUESTED')} />}<span className="mp-finance-record-note">{row.kind === 'PHYSICAL' ? `${row.channel === 'IN_STORE' ? 'In-Store' : 'COD'} · Vendor record` : transactionLabel(row.evidence_origin)}</span></div> },
    { header: 'Gross', cell: money('gross_centavos'), numeric: true },
    { header: 'Refunded', cell: money('refunded_centavos', true), numeric: true },
    { header: 'Net collected', cell: row => <div className="mp-finance-record mp-finance-record-numeric">{money('net_collected_centavos', false, true)(row)}
      {row.kind === 'PHYSICAL' && (row.status === 'PHYSICAL_RELEASED' ? <span className="mp-finance-record-note">No longer due</span> : Number(row.remaining_centavos) > 0 ? <span className="mp-finance-record-note">{money('remaining_centavos')(row)} still owed</span> : null)}</div>, numeric: true },
  ],
  PHYSICAL: [{ header: 'Order', cell: orderLink }, { header: 'Record', cell: text('kind') }, { header: 'Amount', cell: money('amount_centavos'), numeric: true }, { header: 'Remaining', cell: money('remaining_centavos'), numeric: true },
    { header: 'Source', cell: text('evidence_origin') }, { header: 'Buyer acknowledged', cell: row => row.buyer_acknowledged ? 'Yes' : 'No' }, { header: 'Date', cell: row => formatManilaDateTime(row.at as string) }],
  STATEMENTS: [{ header: 'Statement', cell: row => <Link className="font-semibold text-text-action underline" to={`/finance/statements/${String(row.id)}`}>{String(row.reference)}</Link> },
    { header: 'Period', cell: row => `${String(row.period_start)} – ${String(row.period_end)}` }, { header: 'State', cell: row => `${String(row.state).replaceAll('_', ' ')}${row.overdue ? ' · overdue' : ''}` },
    { header: 'Charges', cell: money('charges_centavos'), numeric: true }, { header: 'Credits', cell: money('credits_centavos'), numeric: true }, { header: 'Outstanding', cell: money('outstanding_centavos'), numeric: true }, { header: 'Due', cell: text('due_on') }],
  REFUNDS: [{ header: 'Order', cell: orderLink }, { header: 'Trigger', cell: text('trigger') }, { header: 'Amount', cell: money('amount_centavos'), numeric: true }, { header: 'State', cell: text('state') }, { header: 'Date', cell: row => formatManilaDateTime(row.at as string) }],
}

function TransactionTable({ tab, rows }: { tab: FinanceTab; rows: FinanceRow[] }) {
  const columns = COLUMNS[tab]
  return <FinanceTransactionList caption={TABS.find(item => item.value === tab)?.label ?? transactionLabel(tab)}
    embedded
    rows={rows} rowKey={row => `${String(row.kind ?? tab)}:${String(row.id)}`} paymentKind={tab === 'PAYMENTS' ? row => row.kind === 'PHYSICAL' ? 'PHYSICAL' : 'ONLINE' : undefined}
    columns={columns.map(column => ({ key: column.header, header: column.header, cell: column.cell, ...(column.numeric ? { className: 'text-right', headerClassName: 'text-right' } : {}) }))} />
}

// ── Statement detail and platform-fee payment ────────────────────────────────────────────────────

export function VendorStatementPage() {
  const { statementId = '' } = useParams()
  return <FinanceGate activeHref="/finance" permission="portal.wallet">{() => <StatementDetail statementId={statementId} />}</FinanceGate>
}

function StatementDetail({ statementId }: { statementId: string }) {
  const { data, setData, error, reload } = useLoader(() => getStatement(statementId), statementId)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentBusy, setPaymentBusy] = useState(false)
  if (error) return <div className="grid gap-4"><BackToStatements /><ErrorState message={error} onRetry={reload} /></div>
  if (!data) return <div className="grid gap-4"><BackToStatements /><LoadingState label="Loading statement…" /></div>
  const payable = data.payable && ['ISSUED', 'PARTIALLY_PAID'].includes(data.state) && data.outstandingCentavos > 0
  return <div className="mp-statement-detail grid min-w-0 gap-4">
    <div className="mp-statement-toolbar"><BackToStatements /><DocumentExportButton basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} audience="vendor" types={['FEE_STATEMENT']} resourceId={statementId} title={data.reference} /></div>
    {data.disputedHeldCentavos > 0 && <StatusMessage tone="info">{formatPesoCentavos(data.disputedHeldCentavos)} is held for disputes and is separate from the collectible amount due.</StatusMessage>}
    <CommissionInvoice statement={data} paymentAction={payable ? <Button onClick={() => setPaymentOpen(true)}><CreditCard size={16} aria-hidden="true" />{data.payments.some(payment => payment.status === 'PENDING') ? 'Review pending payment' : `Pay ${formatPesoCentavos(data.outstandingCentavos)}`}</Button> : undefined}
      history={data.payments.length > 0 ? <PaymentHistory payments={data.payments} onUpdated={updated => { setData({ ...data, payments: data.payments.map(item => item.id === updated.id ? updated : item) }); reload() }} /> : undefined}>
        <DashboardPanel embedded density="compact" title="Statement breakdown" description="Original order rates and approved fee reductions.">
          {data.lines.length === 0 ? <p className="py-3 text-sm text-text-secondary">No statement lines are available.</p> : <div className="mp-statement-lines" role="region" aria-label="Statement line items" tabIndex={0}><DenseLedgerTable<FinanceRow & { key: string }> responsive compact caption="Statement breakdown" rows={data.lines.map((line, index) => ({ ...section(line), key: String(index) }))} rowKey={row => row.key} columns={[
            { key: 'description', header: 'Order / description', cell: row => <div className="grid gap-1"><span className="font-semibold">{String(row.order_reference ?? row.description)}</span>{Boolean(row.order_reference) && <span className="text-xs text-text-secondary">{String(row.description)}</span>}</div> },
            { key: 'basis', header: 'Materials value', headerClassName: 'text-right', className: 'text-right tabular-nums', cell: row => row.basis_centavos == null ? '—' : formatPesoCentavos(Number(row.basis_centavos)) },
            { key: 'rate', header: 'Commission rate', headerClassName: 'text-right', className: 'text-right tabular-nums', cell: row => row.commission_basis_points == null ? '—' : `${(Number(row.commission_basis_points) / 100).toFixed(2)}%` },
            { key: 'amount', header: 'Amount', headerClassName: 'text-right', className: 'text-right font-semibold tabular-nums', cell: row => formatPesoCentavos(['CREDIT', 'CREDIT_TRANSFER'].includes(String(row.type)) && Number(row.amount_centavos) !== 0 ? -Number(row.amount_centavos) : Number(row.amount_centavos)) },
          ]} /></div>}
        </DashboardPanel>
    </CommissionInvoice>
    {payable && <FormDialog open={paymentOpen} title="Pay statement" description={`${data.reference} · Amount due ${formatPesoCentavos(data.outstandingCentavos)}`} size="small" busy={paymentBusy} onClose={() => setPaymentOpen(false)} footer={null}>
      <PayStatementForm statement={data} onStarted={reload} onBusyChange={setPaymentBusy} />
    </FormDialog>}
  </div>
}

function PayStatementForm({ statement, onStarted, onBusyChange }: { statement: FeeStatementDetail; onStarted: () => void; onBusyChange: (busy: boolean) => void }) {
  const channels = statement.channels.filter(channel => channel.available)
  const [channel, setChannel] = useState(channels[0]?.code ?? '')
  const [installment, setInstallment] = useState(false)
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const key = useRef(newIdempotencyKey())
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null)
  // Each provider attempt has a separate key; unknown transport outcomes retain the current one.
  const attemptState = statement.payments.map(payment => `${payment.id}:${payment.status}`).join('|')
  const previousState = useRef(attemptState)
  const pendingAttempt = statement.payments.some(payment => payment.status === 'PENDING')
  useEffect(() => {
    if (previousState.current === attemptState) return
    previousState.current = attemptState
    if (!pendingAttempt) key.current = newIdempotencyKey()
  }, [attemptState, pendingAttempt])
  const open = statement.payments.find(payment => payment.status === 'PENDING')
  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    const centavos = installment ? pesoInputToCentavos(amount) : null
    if (installment && (centavos === null || centavos < 1 || centavos > statement.outstandingCentavos)) { setError(`Enter an amount from ₱0.01 to ${formatPesoCentavos(statement.outstandingCentavos)}.`); return }
    const tab = openPendingWindow()
    setBusy(true)
    onBusyChange(true)
    try {
      const attempt = await payStatement(statement.id, channel, centavos, key.current)
      setCheckoutUrl(attempt.checkoutUrl ?? null)
      if (attempt.checkoutUrl && tab && !tab.closed) tab.location.replace(attempt.checkoutUrl)
      else if (!attempt.checkoutUrl) tab?.close()
      onStarted()
    } catch (cause) { tab?.close(); if (shouldRotateIdempotencyKey(cause)) key.current = newIdempotencyKey(); setError(await readableFinanceError(cause)) }
    finally { setBusy(false); onBusyChange(false) }
  }
  const fallback = checkoutUrl && <a href={checkoutUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-text-action underline">Open payment checkout</a>
  if (open) return <div className="grid gap-3"><StatusMessage tone="info">A payment for this statement is pending verification. Check its status below before starting another.</StatusMessage>{fallback}</div>
  return <form className="grid gap-4" onSubmit={event => void submit(event)} aria-label="Statement payment">
    <p className="text-sm text-text-secondary">Xendit TEST payment to the MateryalPH platform account. No real charge, no automatic debit; MateryalPH absorbs the processing charge on its own bill.</p>
    <fieldset className="grid gap-2"><legend className="text-sm font-semibold">Channel</legend>
      {channels.length === 0 && <StatusMessage tone="error">No payment channel is available right now. Try again later.</StatusMessage>}
      {channels.map(item => <label key={item.code} className="flex min-h-11 items-center gap-3 rounded-control border border-border-default px-3 text-sm"><input type="radio" name="channel" className="h-5 w-5 accent-action-primary" value={item.code} checked={channel === item.code} onChange={() => setChannel(item.code)} disabled={busy} />{item.displayName}</label>)}
    </fieldset>
    <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-action-primary" checked={installment} onChange={event => setInstallment(event.target.checked)} disabled={busy} />Pay part of the balance now</label>
    {installment && <label className="grid gap-2 text-sm font-semibold">Amount (₱)<input className="min-h-12 rounded-control border border-border-default px-3 text-base font-normal" inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)} disabled={busy} aria-describedby="amount-hint" /><span id="amount-hint" className="text-xs font-normal text-text-secondary">Up to {formatPesoCentavos(statement.outstandingCentavos)}</span></label>}
    {error && <StatusMessage tone="error">{error}</StatusMessage>}
    <Button type="submit" disabled={busy || !channel}>{busy ? 'Opening payment…' : `Pay ${installment ? 'amount' : formatPesoCentavos(statement.outstandingCentavos)} — TEST`} <ExternalLink size={16} aria-hidden="true" /></Button>
    {fallback}
    <p className="text-xs text-text-secondary">The payment opens in a new tab. The statement updates only after the provider verifies it; returning from the payment page does not confirm it.</p>
  </form>
}

function PaymentHistory({ payments, onUpdated }: { payments: PaymentAttempt[]; onUpdated: (payment: PaymentAttempt) => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  if (payments.length === 0) return null
  async function check(id: string) {
    setBusy(id); setError(null)
    try { onUpdated(await refreshFeePayment(id)) } catch (cause) { setError(await readableFinanceError(cause)) } finally { setBusy(null) }
  }
  return <DashboardPanel embedded density="compact" title="Payment history">
    {error && <StatusMessage tone="error">{error}</StatusMessage>}
    <ul className="grid divide-y divide-border-default">
      {payments.map(payment => <li key={payment.id} className="grid gap-2 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold tabular-nums">{formatPesoCentavos(payment.totalCentavos)} · {payment.channelName ?? payment.channelCode}</span><PaymentAttemptBadge status={payment.status} /></div>
        <p className="text-text-secondary">{payment.message}</p>
        <p className="text-xs text-text-secondary">Started {formatManilaDateTime(payment.createdAt)}{payment.expiresAt ? ` · expires ${formatManilaDateTime(payment.expiresAt)}` : ''} · {payment.evidenceOrigin === 'SIMULATED' ? 'SIMULATED' : 'Xendit TEST'}</p>
        {payment.canCheckStatus && <div className="flex flex-wrap gap-2">
          {payment.checkoutUrl && <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-action underline" href={payment.checkoutUrl} target="_blank" rel="noopener noreferrer">Open payment page <ExternalLink size={14} aria-hidden="true" /></a>}
          <Button variant="secondary" disabled={busy === payment.id} onClick={() => void check(payment.id)}><RefreshCw size={16} aria-hidden="true" />{busy === payment.id ? 'Checking…' : 'Check status'}</Button>
        </div>}
      </li>)}
    </ul>
  </DashboardPanel>
}

function BackToStatements() {
  const [params] = useSearchParams()
  return <BackNavigation><Link to={{ pathname: '/finance/commissions', search: params.toString(), hash: '#commission-statements' }}>Commission statements</Link></BackNavigation>
}

// ── Earnings ────────────────────────────────────────────────────────────────────────────────────

export function VendorEarningsPage() {
  return <FinanceGate activeHref="/finance" permission="portal.earnings">{snapshot => <FinanceOverview canViewEarnings canViewTransactions={snapshot.permissions.includes('portal.wallet')} earningsRoute />}</FinanceGate>
}

/** One Manila calendar period drives reports and exports; old date links open their starting month. */
function useFinancePeriod() {
  const [params, setParams] = useSearchParams()
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).formatToParts(new Date())
  const currentYear = Number(today.find(part => part.type === 'year')!.value)
  const currentMonth = today.find(part => part.type === 'month')!.value
  const legacyDate = [params.get('from'), params.get('to')].find(value => value && /^(20\d{2}|2100)-(0[1-9]|1[0-2])-\d{2}$/.test(value))
  const rawYear = params.get('year') ?? legacyDate?.slice(0, 4)
  const year = rawYear && /^(20\d{2}|2100)$/.test(rawYear) ? Number(rawYear) : currentYear
  const rawMonth = params.get('month')
  const month = rawMonth && /^(0[1-9]|1[0-2]|all)$/.test(rawMonth) ? rawMonth : legacyDate?.slice(5, 7) ?? currentMonth
  const range = { from: `${year}-${month === 'all' ? '01' : month}-01`, to: month === 'all' ? `${year}-12-31` : `${year}-${month}-${new Date(Date.UTC(year, Number(month), 0)).getUTCDate()}` }
  const label = month === 'all' ? `Full year ${year}` : new Intl.DateTimeFormat('en-PH', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${range.from}T00:00:00Z`))
  const select = (nextYear: number, nextMonth: string) => setParams(current => {
    const next = new URLSearchParams(current)
    for (const key of ['from', 'to', 'date_label', 'page']) next.delete(key)
    next.set('year', String(nextYear)); next.set('month', nextMonth)
    return next
  })
  const exportButton = <DocumentExportButton basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} audience="vendor" types={['EARNINGS']} filters={{ ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) }} title="Earnings" />
  return { range, label, year, month, currentMonth: `${currentYear}-${currentMonth}`, select, exportButton }
}

function Earnings({ period }: { period: ReturnType<typeof useFinancePeriod> }) {
  const { range } = period
  const { data, error, reload } = useLoader<VendorEarnings>(() => getEarnings({ ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) }), `${range.from}|${range.to}`)
  return <div className="mp-analytics mp-finance-overview">
    <div className="mp-finance-earnings-layout">
      <MonthlyEarnings period={period} />
      <div className="mp-finance-period-reports">
        {error ? <ErrorState message={error} onRetry={reload} /> : !data ? <LoadingState label="Loading earnings…" /> : <EarningsAnalytics data={data} period={period} />}
      </div>
    </div>
    {data && !error && <EarningsProducts key={`${range.from}|${range.to}`} data={data} periodLabel={period.label} calculation={earningsCalculations(data).productSales} />}
  </div>
}

/** The provider balance is current; changing the year only scopes the separate monthly activity. */
function XenditWallet({ paymentOverview }: { paymentOverview: VendorFinanceOverview }) {
  const [manage, setManage] = useState(false)
  const [accountChanged, setAccountChanged] = useState(false)
  const changeRequest = useRef<{ payload: string; key: string } | null>(null)
  const verification = useAccountVerification({ api: xenditAccountAuthApi, portal: 'vendors', explainError: readableFinanceError })
  const { data, error, reload } = useLoader(() => getXenditWallet())
  const connection = section(paymentOverview.xenditConnection)
  const connected = connection.status === 'CONNECTED_TEST'
  const account = data?.accountDetails
  const refresh = <Button variant="outline" onClick={reload} disabled={!data && !error}><RefreshCw size={16} aria-hidden="true" />Refresh balance</Button>
  async function saveAccount(accountId: string, version: number) {
    const payload = JSON.stringify([accountId, version])
    if (changeRequest.current?.payload !== payload) changeRequest.current = { payload, key: newIdempotencyKey() }
    try { await changeXenditAccount(accountId, version, changeRequest.current.key); changeRequest.current = null }
    catch (cause) { if (shouldRotateIdempotencyKey(cause)) changeRequest.current = null; throw cause }
  }
  return <div className="grid min-w-0 gap-4">
    {accountChanged && <StatusMessage tone="success">Xendit account changed. Existing payments and refunds remain with their original account.</StatusMessage>}
    <XenditWalletCard connected={connected} unavailable={data?.balanceStatus === 'UNAVAILABLE'} refreshAction={refresh} balance={data?.balanceStatus === 'AVAILABLE' ? data.balanceCentavos : null}
      status={<StatusBadge label={String(connection.label ?? 'Not connected')} tone={connected ? 'success' : 'warning'} />}
      checkedAt={data?.balanceStatus === 'AVAILABLE' ? `Updated ${formatManilaDateTime(data.balanceCheckedAt)}` : data?.balanceStatus === 'NOT_CONNECTED' ? 'Connect your store to view its Xendit balance.' : 'PHP · Xendit TEST account'}
      account={account ? <XenditAccountDetails account={account} connectionState={connected ? 'connected' : 'disconnected'} /> : <p className="mp-finance-caption">{data ? 'Account details are unavailable. Refresh to try again.' : 'Loading account details…'}</p>}
      actions={<div className="flex flex-wrap items-center gap-3"><XenditDashboardLink />{connected ? <Button variant="secondary" disabled={!account} onClick={() => { setAccountChanged(false); setManage(true) }}><Link2 size={16} aria-hidden="true" />Manage Xendit account</Button> : <Link className={buttonClassName('secondary')} to="/onboarding/setup"><Link2 size={16} aria-hidden="true" />Connect Xendit</Link>}</div>}>
      {error ? <ErrorState message={error} onRetry={reload} /> : !data ? <LoadingState label="Loading Xendit Wallet…" /> : data.balanceStatus === 'UNAVAILABLE' ? <div className="mp-xendit-balance-notice" role="status"><Info size={22} aria-hidden="true" /><div>
        <strong>{data.balanceErrorCode === 'XENDIT_BALANCE_ACCESS_REQUIRED' ? 'Balance access needs attention' : data.balanceErrorCode === 'XENDIT_BALANCE_NOT_CONFIGURED' ? 'Balance access is not configured' : 'Xendit balance is unavailable'}</strong>
        <p>{data.balanceErrorCode === 'XENDIT_BALANCE_ACCESS_REQUIRED' ? 'Your store is connected, but Xendit has not granted balance access. Contact platform support to enable it.' : data.balanceErrorCode === 'XENDIT_BALANCE_NOT_CONFIGURED' ? 'The payment provider needs a platform configuration update before the balance can be displayed.' : 'The current balance could not be verified with Xendit. Refresh to try again.'}</p>
        <p className="mt-2">Monthly earnings are available in Finance overview.</p>
      </div></div> : null}
    </XenditWalletCard>
    {manage && account && <XenditAccountManager currentAccount={account} verifyAccount={verifyXenditAccount} saveAccount={saveAccount}
      authorizeChange={() => verification.verify('Verify Xendit account change')} explainError={readableFinanceError} onClose={() => setManage(false)}
      onChanged={() => { setManage(false); setAccountChanged(true); reload() }} />}
    {verification.dialog}
    <FinancePaymentChannels data={paymentOverview} />
  </div>
}

/** The year total stays visible while each month selects the shared report period. */
function MonthlyEarnings({ period }: { period: ReturnType<typeof useFinancePeriod> }) {
  const { year, month, currentMonth, select } = period
  const { data, error, reload } = useLoader(() => getMonthlyEarnings(year), String(year))
  const [calendar, setCalendar] = useState<{ year: number; currentYear: number; earliestYear: number } | null>(null)
  useEffect(() => { if (data) setCalendar({ year: data.year, currentYear: data.currentYear, earliestYear: data.earliestYear }) }, [data])
  const selectedYear = year ?? data?.year ?? calendar?.year
  const availableCalendar = data ?? calendar
  const years = availableCalendar && selectedYear ? Array.from({ length: Math.max(availableCalendar.currentYear, selectedYear) - Math.min(availableCalendar.earliestYear, selectedYear) + 1 }, (_, index) => Math.max(availableCalendar.currentYear, selectedYear) - index) : selectedYear ? [selectedYear] : []
  return <MonthlyEarningsCards months={data?.months ?? null} year={selectedYear ?? null} annualEarnings={data?.annualEarningsCentavos ?? null}
    selectedMonth={month === 'all' ? null : `${year}-${month}`} currentMonth={currentMonth} onSelectMonth={value => select(year, value.slice(5, 7))}
    annualAction={<Button variant={month === 'all' ? 'primary' : 'outline'} aria-pressed={month === 'all'} onClick={() => select(year, 'all')}>View full year</Button>}
    controls={selectedYear && <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-text-secondary">Year<select aria-label="Earnings year" className="min-h-11 rounded-control border border-border-default bg-surface-primary px-3 text-text-strong" value={selectedYear} onChange={event => select(Number(event.target.value), month)}>{years.map(option => <option key={option} value={option}>{option}</option>)}</select></label>}>
    {error ? <ErrorState message={error} onRetry={reload} /> : !data ? <LoadingState label="Loading monthly earnings…" /> : null}
  </MonthlyEarningsCards>
}

/** FIN-11 calculations use the selected calendar period and the existing comparison. */
function EarningsAnalytics({ data, period }: { data: VendorEarnings; period: ReturnType<typeof useFinancePeriod> }) {
  const calculations = earningsCalculations(data)
  const trend = data.trend
  const previous = trend.previous
  const periodLabel = `previous ${formatCount(trend.days)} ${trend.days === 1 ? 'day' : 'days'}`
  const summaryChange = (figure: keyof NonNullable<VendorEarnings['trend']['previous']>['changePercent']) => ({
    changePercent: previous?.changePercent[figure], comparison: `vs ${periodLabel}`,
    comparisonUnavailable: previous ? `No ${periodLabel} to compare` : 'Previous period unavailable',
  })
  const { sales, online, physical } = data.breakdown
  const minus = (centavos: number) => formatPesoCentavos(centavos === 0 ? 0 : -centavos)
  return <div className="mp-analytics mp-finance-overview">
    <div className="mp-finance-main">
    <AnalyticsSummary density="compact" title="Sales overview" context={<><strong className="text-sm font-semibold text-text-strong">{period.label}</strong><span>{formatChartDay(period.range.from)} – {formatChartDay(period.range.to)} · Asia/Manila</span></>} featured={{ label: 'Earnings', value: formatPesoCentavos(data.commercialSalesCentavos), calculation: calculations.commercialSales, icon: <Wallet size={17} />, hint: `${formatCount(sales.orders)} orders · VAT included`, ...summaryChange('commercialSalesCentavos') }} metrics={[
      { label: 'Online collections', value: formatPesoCentavos(data.onlineCollectionsCentavos), calculation: calculations.onlineCollections, icon: <CreditCard size={17} />, hint: 'After confirmed refunds', ...summaryChange('onlineCollectionsCentavos') },
      { label: 'Physical collections', value: formatPesoCentavos(data.physicalCollectionsCentavos), calculation: calculations.physicalCollections, icon: <Banknote size={17} />, hint: 'Recorded COD / In-Store receipts', ...summaryChange('physicalCollectionsCentavos') },
    ]} />
    <DashboardPanel density="compact" title="Financial calculations" description={`${period.label} · Recorded amounts behind the overview totals.`}>
    <div aria-label="Earnings summary" className="mp-finance-calculations">
      <FinanceBreakdownPanel title="Earnings" calculation={calculations.commercialSales}
        hint={`${formatCount(sales.orders)} ${sales.orders === 1 ? 'order' : 'orders'} · includes ${formatPesoCentavos(data.includedVatCentavos)} VAT. Cancelled and fully refunded orders are left out.`}
        caption="Earnings calculation" rows={[
          { key: 'materials', label: 'Materials before discounts', amount: formatPesoCentavos(sales.materialsBeforeDiscountCentavos) },
          { key: 'discounts', label: 'Vendor discounts', amount: minus(sales.vendorDiscountsCentavos) },
          { key: 'delivery', label: 'Delivery', amount: formatPesoCentavos(sales.deliveryCentavos) },
          ...(sales.refundsCentavos ? [{ key: 'refunds', label: 'Completed refunds', amount: minus(sales.refundsCentavos) }] : []),
          { key: 'total', label: 'Earnings', amount: formatPesoCentavos(data.commercialSalesCentavos), total: true },
        ]} />
      <FinanceBreakdownPanel title="Online collections" calculation={calculations.onlineCollections} hint="Verified principal after confirmed refunds"
        caption="Online collections calculation" rows={[
          { key: 'paid', label: `Verified online payments (${formatCount(online.payments)})`, amount: formatPesoCentavos(online.principalPaidCentavos) },
          { key: 'refunds', label: 'Confirmed refunds of that principal', amount: minus(online.refundedPrincipalCentavos) },
          { key: 'total', label: 'Online collections', amount: formatPesoCentavos(data.onlineCollectionsCentavos), total: true },
        ]} />
      <FinanceBreakdownPanel title="Physical collections" calculation={calculations.physicalCollections}
        hint={physical.unrecordedCentavos > 0 ? <>Your recorded COD / In-Store receipts. <strong className="font-semibold text-text-strong">{formatPesoCentavos(physical.unrecordedCentavos)}</strong> on {formatCount(physical.unrecordedOrders)} delivered or picked-up {physical.unrecordedOrders === 1 ? 'order is' : 'orders are'} not recorded yet and not counted. <Link className="font-semibold text-text-action underline underline-offset-2" to={`/finance?year=${period.year}&month=${period.month}&tab=PAYMENTS&status=PHYSICAL_TO_RECORD#finance-transactions`}>Review cash to record</Link></> : 'Your recorded COD / In-Store receipts'}
        caption="Physical collections calculation" rows={[
          { key: 'cod', label: 'Cash on Delivery', amount: formatPesoCentavos(physical.cashOnDeliveryCentavos) },
          { key: 'store', label: 'In-Store Payment', amount: formatPesoCentavos(physical.inStoreCentavos) },
          { key: 'total', label: `Physical collections (${formatCount(physical.records)} ${physical.records === 1 ? 'receipt' : 'receipts'})`, amount: formatPesoCentavos(data.physicalCollectionsCentavos), total: true },
        ]} />
    </div>
    </DashboardPanel>
    </div>
  </div>
}

const PRODUCTS_PER_PAGE = 10

/**
 * Sales value per product and the best sellers for the same orders and dates as Earnings, laid out like
 * Product analytics. Materials plus delivery less completed partial refunds equal Earnings.
 */
function EarningsProducts({ data, periodLabel, calculation }: { data: VendorEarnings; periodLabel: string; calculation: ReactNode }) {
  const [page, setPage] = useState(1)
  const { items, total, truncated } = data.products
  const { materialsAfterDiscountCentavos: productValue, deliveryCentavos } = data.breakdown.sales
  const lastPage = Math.max(1, Math.ceil(items.length / PRODUCTS_PER_PAGE))
  const visible = items.slice((Math.min(page, lastPage) - 1) * PRODUCTS_PER_PAGE, Math.min(page, lastPage) * PRODUCTS_PER_PAGE)
  const share = (value: number) => (productValue > 0 ? `${((value / productValue) * 100).toFixed(1)}%` : '—')
  const name = (item: (typeof items)[number]) => (item.listingId ? <Link className="hover:text-text-action hover:underline" to={`/analytics/products/${item.listingId}`}>{item.name}</Link> : item.name)
  const stats: [string, string][] = [['Product sales value', formatPesoCentavos(productValue)], ['Plus delivery', formatPesoCentavos(deliveryCentavos)], ...(data.breakdown.sales.refundsCentavos ? [['Less completed refunds', formatPesoCentavos(-data.breakdown.sales.refundsCentavos)] as [string, string]] : []), ['Equals earnings', formatPesoCentavos(data.commercialSalesCentavos)]]
  return <div className="min-w-0">
      <DashboardPanel density="compact" title="Product sales value" calculation={calculation} description={`${periodLabel} · Product sales after vendor discounts, VAT included.`}>
        <div className="grid gap-4">
          <dl aria-label="Product sales value reconciliation" className="mp-finance-product-totals">
            {stats.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{amount}</dd></div>)}
          </dl>
          {items.length === 0 ? <p className="rounded-control border border-dashed border-border-default px-4 py-6 text-center text-sm text-text-secondary">No product was sold in these dates.</p> : <>
            <div className="overflow-x-auto rounded-control border border-border-default">
              <table className="w-full min-w-[40rem] border-collapse text-sm">
                <caption className="sr-only">Product sales value</caption>
                <thead className="bg-surface-canvas text-xs text-text-secondary"><tr>
                  <th scope="col" className="px-4 py-2.5 text-left font-semibold">Product</th><th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Orders</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Share</th><th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Product prices</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Delivery fee</th><th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Total</th></tr></thead>
                <tbody>{visible.map(item => <tr key={item.listingId ?? 'unlisted'} className="border-t border-border-default align-top">
                  <th scope="row" className="min-w-0 px-4 py-3 text-left font-normal"><span className="block font-semibold text-text-strong">{name(item)}</span><span className="block text-xs text-text-secondary">{item.category}{item.sku ? ` · SKU ${item.sku}` : ''}</span></th>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatCount(item.orders)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-text-secondary">{share(item.valueCentavos)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-text-strong">{formatPesoCentavos(item.valueCentavos)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatPesoCentavos(item.deliveryCentavos)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-text-strong">{formatPesoCentavos(item.totalCentavos)}</td>
                </tr>)}</tbody>
              </table>
            </div>
            {truncated && <p className="text-xs text-text-secondary">Showing the top {formatCount(items.length)} of {formatCount(total)} products by sales value.</p>}
            {lastPage > 1 && <Pagination page={Math.min(page, lastPage)} lastPage={lastPage} total={items.length} onChange={setPage} />}
          </>}
        </div>
      </DashboardPanel>

    </div>
}
