import { Fragment, type ReactNode } from 'react'
import type { CommissionBillingMonth, CommissionOrderTotals, CommissionPolicy, FinanceKpi, VendorCommissionAssessment } from '@materyalph/api-client-ts'
import { BadgeCheck, Banknote, CircleDashed, Clock, CreditCard, FlaskConical, History, Percent, ShieldCheck, XCircle } from 'lucide-react'
import { formatPesoCentavos } from './order-patterns'
import { StatusBadge } from './portal-shell'
import { DenseLedgerTable, formatManilaDateTime, type DateLike, type LedgerColumn } from './stock-ledger'
import { KpiBreakdown, type KpiBreakdownData } from './chart-patterns'
import { CalculationHelp } from './calculation-help'
import { DashboardPanel } from './dashboard-patterns'
import { PaymentChannelBrand } from './payment-channel-brand'
import './finance-overview.css'

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

/** Month-end context stays with the final total, with unbilled fees distinguished from holds. */
export function CommissionMonthlySummary({ month, finalCentavos }: { month: CommissionBillingMonth; finalCentavos: number }) {
  const endsOn = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }).format(month.endsOn)
  return <section className="mp-commission-monthly-summary" aria-label="This month’s commission">
    <header><strong className="mp-commission-monthly-amount">{formatPesoCentavos(finalCentavos)}</strong><StatusBadge label="Not due yet" tone="neutral" /></header>
    <div className="mp-commission-monthly-context"><h4>This month’s commission</h4><p>After fee reductions. May change until month-end.</p></div>
    {month.accruedCentavos !== finalCentavos && <p>Unbilled commission: <strong>{formatPesoCentavos(month.accruedCentavos)}</strong></p>}
    {month.heldCentavos > 0 && <p>{formatPesoCentavos(month.heldCentavos)} under dispute review is excluded from unbilled commission.</p>}
    <dl className="mp-commission-billing-schedule">
      <div><dt>Month ends</dt><dd><time dateTime={month.endsOn.toISOString().slice(0, 10)}>{endsOn}</time></dd></div>
      <div><dt>Billing starts</dt><dd><time dateTime={month.billsAt.toISOString()}>{formatManilaDateTime(month.billsAt)}</time></dd></div>
    </dl>
  </section>
}

/** The same published policy and billing facts are shown in both finance portals. */
export function CommissionTermsSummary({ policy, action, children, embedded = false, plainLanguage = false }: {
  policy: Pick<CommissionPolicy, 'version' | 'termsVersion'> | null | undefined; action?: ReactNode; children?: ReactNode; embedded?: boolean; plainLanguage?: boolean;
}) {
  return <DashboardPanel embedded={embedded} density="compact" title="Commission terms" {...(!plainLanguage ? { description: 'The current policy for new commercial transactions.' } : {})}>
    {plainLanguage ? <>
      <p className="mp-finance-caption">Commission is charged on completed materials after discounts, excluding materials VAT.</p>
      <dl className="mp-commission-term-facts"><div><dt>Monthly bill</dt><dd>Sent automatically on the 1st of the following month.</dd></div><div><dt>Payment deadline</dt><dd>The 15th, or 12 days after a late bill is issued, whichever is later. Due at the end of the day in Asia/Manila.</dd></div></dl>
    </> : <>
      <div className="flex flex-wrap gap-2">{['After discounts', 'Excl. materials VAT', 'Billed monthly'].map(chip => <span key={chip} className="mp-commission-basis-chip">{chip}</span>)}</div>
      <dl className="mp-commission-term-facts"><div><dt>Published terms</dt><dd>Version {policy?.termsVersion ?? '—'} · Policy v{policy?.version ?? '—'}</dd></div><div><dt>Due date</dt><dd>Later of the 15th or 12 days after issuance, end of day Asia/Manila.</dd></div><div><dt>Automatic issuance</dt><dd>1st of each month, 00:05 Asia/Manila. Recovery every 5 minutes.</dd></div></dl>
    </>}
    {action}
    {children}
  </DashboardPanel>
}

/** The rate header sits above issued bills and their published policy. */
export function CommissionSummaryLayout({ rate, children }: { rate: ReactNode; children: ReactNode }) {
  return <div className="mp-commission-workspace mp-card">{rate}<div className="mp-commission-panels">{children}</div></div>
}

/** Compact, always-visible calculation using the same rows as dashboard metrics. */
export function FinanceBreakdownPanel({ title, hint, caption, rows, calculation, children }: KpiBreakdownData & { title: string; hint?: ReactNode; calculation?: ReactNode; children?: ReactNode }) {
  return <section className="mp-finance-breakdown" aria-label={caption}>
    {calculation ? <header className="mp-finance-breakdown-heading"><h3>{title}</h3><CalculationHelp title={title}>{calculation}</CalculationHelp></header> : <h3>{title}</h3>}
    {hint && <p className="mp-finance-caption">{hint}</p>}
    <KpiBreakdown caption={caption} rows={rows} />
    {children}
  </section>
}

/** Shared explanation for the posted commission adjustment, distinct from a cash refund. */
export function CommissionCreditsExplanation() {
  return <div className="mp-commission-credit-explanation">
    <p>Approved commission credits reverse part of an earned commission after an executed return or dispute award, or an independently approved correction.</p>
    <p>An unpaid bill is reduced. For a paid bill, the credit is owed back to the Vendor; the cash refund is recorded separately when confirmed.</p>
    <p><strong>Example:</strong> ₱500.00 commission − ₱50.00 approved credit = ₱450.00 commission after credits. The credit reduces earnings once.</p>
  </div>
}

export function PlatformEarningsBreakdown({ figures, title = 'Net platform earnings' }: { figures: readonly FinanceKpi[] | null; title?: string }) {
  const amount = (key: string, deduction = false) => {
    const value = figures?.find(figure => figure.key === key)?.valueCentavos
    return value === undefined ? '—' : formatPesoCentavos(deduction && value !== 0 ? -value : value)
  }
  return <FinanceBreakdownPanel title={title} caption="Net platform earnings calculation"
    calculation={<><p>Platform commission charges after approved credits − output VAT on fees = commission revenue excluding VAT. Subtract recorded platform processing costs to get Net platform earnings.</p><p>Earnings, approved credits and processing costs use their recorded event dates in Asia/Manila. Commission collections and refunds are separate cash events; they do not recognize or reverse earnings again. Buyer payments are excluded.</p></>}
    rows={[
      { key: 'commission', label: 'Platform commission charges', amount: amount('net_commission') },
      { key: 'vat', label: 'Output VAT on fees', amount: amount('fee_vat', true) },
      { key: 'revenue', label: 'Commission revenue, excluding VAT', amount: amount('platform_revenue'), total: true },
      { key: 'processing', label: 'Platform processing costs', amount: amount('processing_expense', true) },
      { key: 'total', label: 'Net platform earnings', amount: amount('net_platform_earnings'), total: true },
    ]} />
}

/** Related financial records align in columns when there is enough room. */
export function FinanceSummaryColumns({ children }: { children: ReactNode }) {
  return <div className="mp-finance-summary-columns">{children}</div>
}

/** A finance management ledger and its supporting policy/actions share one responsive workspace. */
export function FinanceManagementLayout({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return <div className="mp-finance-management"><div className="mp-finance-main">{children}</div><aside className="mp-finance-aside" aria-label="Commission policy and billing">{aside}</aside></div>
}

/** One ledger surface with labelled mobile records and contained desktop scrolling. */
export function FinanceTransactionList<T>({ caption, hint, columns, rows, rowKey, paymentKind, embedded = false }: {
  caption: string; hint?: ReactNode; columns: LedgerColumn<T>[]; rows: T[]; rowKey: (row: T) => string; paymentKind?: ((row: T) => 'ONLINE' | 'PHYSICAL') | undefined; embedded?: boolean
}) {
  return <section className={`mp-finance-transactions${embedded ? ' mp-finance-transactions-embedded' : ' mp-card'}`} aria-label={`${caption} records`}>
    {!embedded && <header className="mp-finance-transactions-heading">
      <div><h2>{caption}</h2>{hint && <p>{hint}</p>}</div>
      <DemoLabel>DEMO — No real funds or BIR filing</DemoLabel>
    </header>}
    <DenseLedgerTable caption={caption} columns={columns} rows={rows} rowKey={rowKey} rowClassName={row => paymentKind ? `mp-finance-payment-${paymentKind(row).toLowerCase()}` : ''} responsive compact />
  </section>
}

/** Text and icons identify the payment method alongside its color. */
export function FinancePaymentMethod({ kind }: { kind: 'ONLINE' | 'PHYSICAL' }) {
  const Icon = kind === 'PHYSICAL' ? Banknote : CreditCard
  return <span className="mp-finance-payment-method" data-kind={kind}><Icon size={14} aria-hidden="true" />{kind === 'PHYSICAL' ? 'Physical payment' : 'Online payment'}</span>
}

export function FinanceAmount({ centavos, deduction = false, total = false }: { centavos: number | null | undefined; deduction?: boolean; total?: boolean }) {
  const amount = centavos === null || centavos === undefined ? null : deduction && centavos !== 0 ? -Math.abs(centavos) : centavos
  return <span className={`mp-finance-amount${total ? ' mp-finance-amount-total' : ''}`}>{amount === null ? '—' : formatPesoCentavos(amount)}</span>
}

/** Monthly order details and full-month totals share one responsive ledger. */
export function CommissionOrderTable({ rows, totals, month }: {
  rows: VendorCommissionAssessment[]; totals: CommissionOrderTotals; month: CommissionBillingMonth;
}) {
  return <div className="mp-commission-orders">
    <section className="mp-commission-order-totals" aria-label="Monthly commission totals">
      <div className="mp-commission-order-totals-heading"><h3>Total for {month.label}</h3><p>Full month · all pages</p></div>
      <dl>
        <div className="mp-commission-final-total"><dt>Final commission</dt><dd><CommissionMonthlySummary month={month} finalCentavos={totals.finalCommissionCentavos} /></dd></div>
      </dl>
      {month.heldCentavos > 0 && <p className="mp-commission-totals-note">Final commission includes {formatPesoCentavos(month.heldCentavos)} under dispute review. This amount cannot be paid while under review.</p>}
    </section>
    {rows.length === 0 ? <p className="py-4 text-sm text-text-secondary">No commission records for {month.label}. Estimates appear when orders are accepted; final commission is charged when they are completed.</p> : <DenseLedgerTable caption="Commission by order" rows={rows} rowKey={row => row.id} responsive compact columns={[
      { key: 'order', header: 'Order', cell: row => <span className="mp-commission-order-reference font-semibold">{row.orderReference}</span> },
      { key: 'basis', header: 'Materials value', className: 'tabular-nums', headerClassName: 'text-right', cell: row => <div className="mp-commission-amount"><span>{formatPesoCentavos(row.commissionBasisCentavos)}</span><span className="mp-commission-secondary">Rate {(row.commissionBasisPoints / 100).toFixed(2)}%</span></div> },
      { key: 'estimated', header: 'Estimated commission', className: 'tabular-nums', headerClassName: 'text-right', cell: row => <div className="mp-commission-amount">{formatPesoCentavos(row.estimatedCentavos)}</div> },
      { key: 'charges', header: 'Commission charged', className: 'tabular-nums', headerClassName: 'text-right', cell: row => <div className="mp-commission-amount"><span>{formatPesoCentavos(row.earnedCentavos)}</span>{row.creditedCentavos > 0 && <span className="mp-commission-secondary">Fee reduction {formatPesoCentavos(-row.creditedCentavos)}</span>}</div> },
      { key: 'net', header: 'Final commission', className: 'tabular-nums', headerClassName: 'text-right', cell: row => <div className="mp-commission-amount font-semibold">{formatPesoCentavos(row.netCentavos)}</div> },
      { key: 'status', header: 'Status', cell: row => <div className="mp-commission-status"><StatusBadge label={row.disputeHold ? 'Dispute hold' : row.state === 'EARNED' ? 'Charged' : row.state === 'ESTIMATED' ? 'Estimated' : 'Cancelled'} tone={row.disputeHold ? 'warning' : row.state === 'EARNED' ? 'success' : row.state === 'ESTIMATED' ? 'info' : 'error'} />{row.earnedAt && <span className="mp-commission-secondary">{formatManilaDateTime(row.earnedAt)}</span>}</div> },
    ]} />}
  </div>
}

/** Provider facts and payment details share one surface without inventing payout data. */
export function FinanceProviderCard({ title, status, items, note, action, summary, children, layout = 'stacked' }: { title: string; status: ReactNode; items: [string, ReactNode][]; note?: ReactNode; action: ReactNode; summary?: ReactNode; children?: ReactNode; layout?: 'stacked' | 'split' }) {
  return <section aria-label={title} className="mp-finance-provider" data-layout={layout}>
    {summary && <div className="mp-finance-provider-summary">{summary}</div>}
    <div className="mp-finance-provider-connection">
      <header><h2>{title}</h2>{status}</header>
      <dl>{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {note && <p>{note}</p>}
      <div className="mp-finance-provider-action">{action}</div>
    </div>
    {children && <div className="mp-finance-provider-content">{children}</div>}
  </section>
}

/** One commission-policy summary for both accounting and Vendor monitoring. */
export function CommissionRateSummary({ rateLabel, effectiveFrom, nextRateLabel, nextEffectiveFrom, actions, layout = 'inline', embedded = false }: {
  rateLabel?: string | undefined; effectiveFrom?: DateLike | undefined; nextRateLabel?: string | undefined; nextEffectiveFrom?: DateLike | undefined; actions?: ReactNode; layout?: 'inline' | 'panel'; embedded?: boolean
}) {
  return <section aria-label="Commission rate" data-layout={layout} className={`mp-commission-rate flex min-w-0 flex-wrap items-center justify-between gap-4 ${embedded ? '' : 'mp-card '}mp-card-padded`}>
    <div className="flex min-w-0 items-start gap-3"><Percent size={20} className="mt-1 shrink-0 text-text-action" aria-hidden="true" />
      <div className="min-w-0"><p className="text-sm font-semibold text-text-strong">Current commission rate <span className="ml-2 text-xl tabular-nums">{rateLabel ?? 'Not configured'}</span></p>
        <p className="mt-1 text-xs text-text-secondary">{effectiveFrom ? `Effective ${formatManilaDateTime(effectiveFrom)}` : 'An approved policy is required.'}</p>
        <p className="mt-1 text-sm text-text-secondary">Completed materials after discounts, excluding materials VAT.{!embedded && ' Billed monthly.'}</p>
        {nextRateLabel && <p className="mt-2 text-sm font-semibold text-text-strong">Scheduled: {nextRateLabel} · {formatManilaDateTime(nextEffectiveFrom)}</p>}
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </section>
}

export type FinanceCalculationRow = { key: string; label: string; note?: string; detail?: ReactNode; amountCentavos: number | null; deduction?: boolean }

/** Display recorded calculation components; the authoritative total is supplied by the API. */
export function FinanceCalculationBreakdown({ caption, rows, totalLabel, totalCentavos, minusSigns = false, emphasizeTotal = false }: {
  caption: string; rows: readonly FinanceCalculationRow[]; totalLabel: string; totalCentavos: number | null; minusSigns?: boolean; emphasizeTotal?: boolean
}) {
  return <div className="overflow-hidden rounded-control border border-border-default">
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-surface-canvas text-xs text-text-secondary"><tr><th scope="col" className="px-4 py-2.5 text-left font-semibold">Item</th><th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">Amount</th></tr></thead>
      <tbody>{rows.map(row => <Fragment key={row.key}><tr className="border-t border-border-default">
        <th scope="row" className="px-4 py-3 text-left font-normal text-text-secondary">{row.label}{row.note && <span className="mt-1 block text-xs leading-5">{row.note}</span>}</th>
        <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-text-strong">{row.amountCentavos === null ? '—' : formatPesoCentavos(row.deduction && row.amountCentavos !== 0 ? -row.amountCentavos : row.amountCentavos).replace('-', minusSigns ? '−' : '-')}</td>
      </tr>{row.detail && <tr><td colSpan={2} className="mp-finance-subcalculation">{row.detail}</td></tr>}</Fragment>)}</tbody>
      <tfoot><tr className={`border-t border-border-default ${emphasizeTotal ? 'bg-brand-orange-50 text-text-strong' : 'bg-surface-canvas text-text-strong'}`}><th scope="row" className={`px-4 ${emphasizeTotal ? 'py-4' : 'py-3.5'} text-left font-semibold`}>{totalLabel}</th><td className={`whitespace-nowrap px-4 ${emphasizeTotal ? 'py-4' : 'py-3.5'} text-right font-semibold tabular-nums ${emphasizeTotal ? 'text-2xl' : ''}`}>{totalCentavos === null ? '—' : formatPesoCentavos(totalCentavos)}</td></tr></tfoot>
    </table>
  </div>
}

/** Visible label for every simulated figure (FIN-12). Text, not color, carries the meaning. */
export function DemoLabel({ children = 'DEMO — simulated figures' }: { children?: ReactNode }) {
  return <span className="inline-flex min-h-7 items-center gap-1.5 rounded-pill border border-status-warning-border bg-status-warning-surface px-2.5 text-xs font-semibold uppercase tracking-wide text-status-warning-text">
    <FlaskConical size={14} aria-hidden="true" />{children}
  </span>
}

const attemptStatus: Record<string, { label: string; tone: Tone; icon: typeof ShieldCheck }> = {
  PENDING: { label: 'Pending verification', tone: 'warning', icon: Clock },
  PAID: { label: 'Paid — verified by provider', tone: 'success', icon: BadgeCheck },
  FAILED: { label: 'Failed — not charged', tone: 'error', icon: XCircle },
  EXPIRED: { label: 'Expired — not charged', tone: 'neutral', icon: CircleDashed },
  CAPTURED_LATE_REFUND_PENDING: { label: 'Late capture — refund queued', tone: 'info', icon: History },
  // Cash on Delivery / In-Store obligations: a Vendor record, never provider verification.
  PHYSICAL_COLLECTED: { label: 'Collected — Vendor record', tone: 'success', icon: Banknote },
  PHYSICAL_PARTIAL: { label: 'Partially collected', tone: 'info', icon: Banknote },
  PHYSICAL_TO_RECORD: { label: 'Handed over — cash not recorded', tone: 'warning', icon: Clock },
  PHYSICAL_AWAITING: { label: 'Awaiting delivery or pickup', tone: 'neutral', icon: CircleDashed },
  PHYSICAL_RELEASED: { label: 'Not collected — order cancelled', tone: 'neutral', icon: CircleDashed },
}

const paidRefundStatus: Record<string, { label: string; tone: Tone; icon: typeof ShieldCheck }> = {
  REFUNDED: { label: 'Paid — refunded', tone: 'neutral', icon: History },
  PARTIALLY_REFUNDED: { label: 'Paid — partially refunded', tone: 'info', icon: History },
  REFUND_PENDING: { label: 'Paid — refund pending', tone: 'warning', icon: Clock },
  REFUND_FAILED: { label: 'Paid — refund failed', tone: 'error', icon: XCircle },
}

const lateRefundStatus: Record<string, { label: string; tone: Tone; icon: typeof ShieldCheck }> = {
  REFUNDED: { label: 'Late capture — refunded', tone: 'neutral', icon: History },
  REFUND_FAILED: { label: 'Late capture — refund failed', tone: 'error', icon: XCircle },
}

/** One payment attempt's status as text plus icon. Pending is never shown as success. */
export function PaymentAttemptBadge({ status, refundStatus }: { status: string; refundStatus?: string | undefined }) {
  const meta = (refundStatus ? (status === 'PAID' ? paidRefundStatus[refundStatus] : status === 'CAPTURED_LATE_REFUND_PENDING' ? lateRefundStatus[refundStatus] : undefined) : undefined)
    ?? attemptStatus[status] ?? attemptStatus.PENDING!
  const Icon = meta.icon
  return <StatusBadge label={meta.label} tone={meta.tone} icon={<Icon size={14} aria-hidden="true" />} />
}

export type PaymentChannelRow = { code: string; displayName: string; available: boolean; unavailableReason?: string | null | undefined; refundSupported: boolean; rateLabel: string; feeCentavos?: number | null | undefined; totalCentavos?: number | null | undefined }

const unavailableText: Record<string, string> = {
  REFUND_ROUTE_UNAVAILABLE: 'Not offered: no approved refund route', PROVIDER_NOT_CONFIGURED: 'Provider not configured',
  ADAPTER_UNSUPPORTED: 'Not supported by the provider configuration', BELOW_CHANNEL_MINIMUM: 'Below channel minimum', ABOVE_CHANNEL_MAXIMUM: 'Above channel maximum',
}

/** Configured online channels with optional DEMO rates and availability reasons; amounts show only when quoted. */
export function PaymentChannelList({ channels, caption, showAmounts = false, showLogos = false, showRates = true, layout = 'compact' }: { channels: PaymentChannelRow[]; caption: string; showAmounts?: boolean; showLogos?: boolean; showRates?: boolean; layout?: 'compact' | 'columns' | 'grid' }) {
  const columns = layout === 'columns'
  const rate = (channel: PaymentChannelRow) => channel.available ? `${channel.rateLabel} · DEMO rate` : (unavailableText[channel.unavailableReason ?? ''] ?? 'Unavailable')
  return <div className="mp-payment-channel-set min-w-0" data-branded={showLogos || undefined}>
    {columns && <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto] gap-4 border-b border-border-default pb-3 text-xs font-semibold text-text-secondary md:grid"><span>Payment channel</span><span>{showRates ? 'Published DEMO rate' : 'Availability details'}</span><span>Availability</span></div>}
    <ul data-layout={layout} data-branded={showLogos || undefined} className={`mp-payment-channel-list grid ${layout === 'grid' ? '' : 'divide-y divide-border-default'} ${layout === 'compact' ? 'mp-card' : ''}`} aria-label={caption}>
    {channels.length === 0 && <li className="px-4 py-5 text-sm text-text-secondary">No online payment channels are configured.</li>}
    {channels.map(channel => <li key={channel.code} data-available={channel.available} className={columns ? 'grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 py-4 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]' : 'flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm'}>
      <span className="mp-payment-channel-identity">{showLogos && <PaymentChannelBrand code={channel.code} />}<span className="grid min-w-0 gap-0.5"><span className="font-semibold text-text-strong [overflow-wrap:anywhere]">{channel.displayName}</span>{!columns && (showRates || !channel.available) && <span className="text-xs text-text-secondary">{rate(channel)}</span>}</span></span>
      {columns && (showRates || !channel.available) && <span className="col-start-1 row-start-2 text-xs leading-5 text-text-secondary [overflow-wrap:anywhere] md:col-start-2 md:row-start-1">{rate(channel)}</span>}
      {channel.available
        ? <span className={`flex items-center gap-2 text-sm font-semibold text-status-success-text ${columns ? 'col-start-2 row-start-1 md:col-start-3' : ''}`}><BadgeCheck className="shrink-0" size={16} aria-hidden="true" />{showAmounts && channel.totalCentavos !== null && channel.totalCentavos !== undefined ? `${formatPesoCentavos(channel.totalCentavos)} incl. ${formatPesoCentavos(channel.feeCentavos ?? 0)} fee` : 'Available'}</span>
        : <span className={`flex items-center gap-2 text-sm font-semibold text-text-secondary ${columns ? 'col-start-2 row-start-1 md:col-start-3' : ''}`}><XCircle className="shrink-0" size={16} aria-hidden="true" />Disabled</span>}
    </li>)}
    </ul>
  </div>
}

/** A titled section with a divider; split layout keeps settings context beside its details on wide screens. */
export function FinanceSection({ id, title, description, badge, icon, children, layout = 'stacked' }: { id: string; title: string; description?: string; badge?: ReactNode; icon?: ReactNode; children: ReactNode; layout?: 'stacked' | 'split' | 'compact' }) {
  const split = layout === 'split'
  return <section aria-labelledby={`${id}-heading`} className={`grid min-w-0 gap-5 border-t border-border-default pt-6 first:border-t-0 first:pt-0 ${split ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] xl:gap-10 xl:pt-8' : ''} ${layout === 'compact' ? 'mp-finance-section-compact' : ''}`}>
    <div className={split ? (icon ? 'grid min-w-0 content-start grid-cols-[2.5rem_minmax(0,1fr)] gap-3' : 'min-w-0 space-y-3') : 'flex min-w-0 flex-wrap items-start justify-between gap-3'}>
      <div className={`flex min-w-0 max-w-3xl items-start gap-3 ${icon && split ? 'col-span-2' : ''}`}>
        {icon && <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-canvas text-text-secondary">{icon}</span>}
        <div className="min-w-0"><h2 id={`${id}-heading`} className="text-lg font-semibold leading-7 text-text-strong">{title}</h2>{description && <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>}</div>
      </div>
      {badge && <div className={`min-w-0 max-w-full [&>span]:max-w-full [&>span]:whitespace-normal ${icon && split ? 'col-start-2' : ''}`}>{badge}</div>}
    </div>
    <div className="grid min-w-0 content-start gap-4">{children}</div>
  </section>
}

/** Readable finance facts with consistent spacing and wrapping for provider names and reconciliation times. */
export function FinanceDetails({ items, appearance = 'plain' }: { items: [string, ReactNode][]; appearance?: 'plain' | 'rows' | 'compact' }) {
  const rows = appearance === 'rows'
  return <dl className={`grid min-w-0 gap-x-8 gap-y-5 sm:grid-cols-2 ${appearance === 'compact' ? 'mp-finance-details-compact' : ''}`}>{items.map(([label, value]) => <div key={label} className={`min-w-0 space-y-2 ${rows ? 'border-b border-border-default pb-4' : ''}`}>
    <dt className={`text-xs text-text-secondary ${rows ? 'font-semibold' : 'font-medium'}`}>{label}</dt>
    <dd className="text-sm font-semibold leading-6 text-text-strong [overflow-wrap:anywhere]">{value}</dd>
  </div>)}</dl>
}
