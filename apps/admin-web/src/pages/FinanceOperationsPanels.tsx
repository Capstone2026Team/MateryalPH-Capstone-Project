import {
  AnalyticsChartCard, AnalyticsSummary, CalculationHelp, ChartDataTable, CommissionCreditsExplanation, DashboardPanel, FinanceBreakdownPanel, PlatformEarningsBreakdown, MethodNote, PaymentChannelList, TrendLineChart,
  analyticsDay, formatChartDay, formatChartMonth, formatCompactCentavos, formatPesoCentavos,
  type DateFilterRange,
} from '@materyalph/web-ui'
import { Link, } from 'react-router-dom'
import { Landmark, Percent, Wallet } from 'lucide-react'
import { financeKpis, listChannelFees, type FinanceKpi, type FinanceKpis } from '../lib/finance-api'
import { useLoad, } from '../lib/operations-hooks'
import { ErrorState, LoadingState } from './PhaseThreeAdminPages'

/**
 * Platform Finance overview: commission earnings, collected fees and billing debt.
 * Buyer/Vendor marketplace payments are presented separately in Marketplace Analytics.
 */
export function FinanceKpiPanel({ range }: { range: DateFilterRange }) {
  const kpis = useLoad(() => financeKpis(range.from, range.to), [range.from, range.to])
  return <section aria-label="Platform finance figures" className="mp-analytics grid min-w-0 gap-3">
    {kpis.error ? <ErrorState message={kpis.error} onRetry={kpis.retry} /> : !kpis.data ? <LoadingState /> : <FinanceOverview data={kpis.data} />}
  </section>
}

const minus = (centavos: number) => formatPesoCentavos(centavos === 0 ? 0 : -centavos)

function figureOf(items: FinanceKpi[]) {
  return (key: string) => items.find(item => item.key === key)?.valueCentavos ?? 0
}

/** Vendor Finance composition, using platform earnings, commission collections and billing records. */
function FinanceOverview({ data }: { data: FinanceKpis }) {
  const finance = figureOf(data.finance)
  const points = data.trend ?? []
  const monthly = data.trendGranularity !== 'DAY'
  const unit = monthly ? 'month' : 'day'
  const dates = points.map(point => analyticsDay(point.period) ?? '')
  const formatLabel = monthly ? formatChartMonth : formatChartDay
  const rows = dates.map(formatLabel)
  const chartValue = (value: number) => formatCompactCentavos(Math.round(value))
  const column = (header: string, values: number[]) => ({ key: header, header, values: values.map(value => formatPesoCentavos(value)) })
  const receivables = finance('receivables')
  const overdue = finance('overdue')
  return <>
    {points.length === 0 && <p className="text-sm text-text-secondary">No financial activity is recorded for these dates.</p>}
    <section aria-label="Platform earnings overview" className="mp-finance-overview">
      <p className="text-xs text-text-secondary">Charted by {unit} · Asia/Manila. Earnings and payments use their recorded event dates.</p>
      <AnalyticsSummary density="compact" title="Platform earnings" context={data.period.from && data.period.to ? `${formatChartDay(analyticsDay(data.period.from) ?? '')} – ${formatChartDay(analyticsDay(data.period.to) ?? '')} · Asia/Manila` : 'Selected transaction dates · Asia/Manila'} featured={{ label: 'Net platform earnings', value: formatPesoCentavos(finance('net_platform_earnings')), icon: <Landmark size={17} />, hint: 'Commission revenue less processing costs' }} metrics={[
        { label: 'Platform commission charges', value: formatPesoCentavos(finance('net_commission')), icon: <Percent size={17} />, hint: 'After approved commission credits' },
        { label: 'Net commission collections', value: formatPesoCentavos(finance('net_collected')), icon: <Wallet size={17} />, hint: 'Successful payments less confirmed refunds' },
      ]} />
      <div className="mp-finance-main">
      <div className="mp-finance-report-row">
      <AnalyticsChartCard title="Commission activity" description={`Commission earned and payments received per ${unit}.`}
        calculation={<p>Commission is earned on completed orders, after approved credits. Collections record successful Vendor payments separately; they are not earned revenue a second time.</p>}>
        <TrendLineChart variant="bar" title={`Platform commission charges, payments, credits and refunds per ${unit}`} labels={dates} formatLabel={formatLabel} formatValue={chartValue} formatTooltipValue={value => formatPesoCentavos(Math.round(value))} emptyReason="No commission activity in this period." series={[
          { key: 'earned', label: 'Commission earned', colorVar: '--mp-viz-series-1', values: points.map(point => point.earnedCentavos), kind: 'bar' },
          { key: 'collected', label: 'Payments received', colorVar: '--mp-viz-series-2', values: points.map(point => point.collectedCentavos) },
        ]} />
        <ChartDataTable caption={`${monthly ? 'Monthly' : 'Daily'} commission activity`} rowHeader={monthly ? 'Month' : 'Date'} rows={rows} columns={[
          column('Platform commission charges before credits', points.map(point => point.earnedCentavos)), column('Approved credits', points.map(point => point.creditsCentavos)),
          column('Collected', points.map(point => point.collectedCentavos)), column('Commission refunds', points.map(point => point.refundedCentavos)), column('Net platform earnings', points.map(point => point.netEarningsCentavos)),
        ]} />
      </AnalyticsChartCard>
      <DashboardPanel density="compact" title="Financial calculations" description="Commission earnings and collected payments use their own event dates.">
        <div className="mp-finance-calculations">
          <PlatformEarningsBreakdown figures={data.finance} />
          <FinanceBreakdownPanel title="Platform commission charges" caption="Platform commission charges calculation" rows={[
            { key: 'earned', label: 'Platform commission charges before credits', amount: formatPesoCentavos(finance('earned_commission')) },
            { key: 'credits', label: <span className="inline-flex items-center gap-2"><span>Approved commission credits</span><CalculationHelp title="Approved commission credits"><CommissionCreditsExplanation /></CalculationHelp></span>, amount: minus(finance('fee_credits')) },
            { key: 'net', label: 'Platform commission charges', amount: formatPesoCentavos(finance('net_commission')), total: true },
          ]} />
          <FinanceBreakdownPanel title="Net commission collections" caption="Net commission collections calculation" rows={[
            { key: 'collected', label: 'Commission payments collected', amount: formatPesoCentavos(finance('collected')) },
            { key: 'refunds', label: 'Commission refunds to Vendors', amount: minus(finance('refunded_commissions')) },
            { key: 'net', label: 'Net commission collections', amount: formatPesoCentavos(finance('net_collected')), total: true },
          ]} />
        </div>
      </DashboardPanel>
      </div>
      <div className="mp-finance-report-row">
        <AnalyticsChartCard title="Commission adjustments" description={`Approved fee credits and confirmed refunds per ${unit}.`}
          calculation={<p>Approved credits reduce commission earnings on their approval date. Confirmed refunds reduce collected cash on their successful refund date. These are separate events.</p>}>
          <TrendLineChart variant="area" title={`Commission credits and refunds per ${unit}`} labels={dates} formatLabel={formatLabel} formatValue={chartValue} formatTooltipValue={value => formatPesoCentavos(Math.round(value))} emptyReason="No commission credits or refunds in this period." series={[
            { key: 'credits', label: 'Approved credits', colorVar: '--mp-viz-series-3', values: points.map(point => point.creditsCentavos) },
            { key: 'refunds', label: 'Commission refunds', colorVar: '--mp-viz-series-4', values: points.map(point => point.refundedCentavos) },
          ]} />
          <ChartDataTable caption={`${monthly ? 'Monthly' : 'Daily'} commission adjustments`} rowHeader={monthly ? 'Month' : 'Date'} rows={rows} columns={[
            column('Approved credits', points.map(point => point.creditsCentavos)), column('Commission refunds', points.map(point => point.refundedCentavos)),
          ]} />
        </AnalyticsChartCard>
        <DashboardPanel density="compact" title="Deductions and tax records" description="Recorded charges and evidence. Fee VAT and processing costs are recorded separately.">
          <dl className="mp-finance-fee-totals">{[
            { key: 'processing_expense', label: 'Platform processing costs', hint: 'Provider charges on commission payments; absorbed by the platform.' },
            { key: 'fee_vat', label: 'Output VAT on fees', hint: 'The VAT portion of commission charges, under the recorded platform tax profile.' },
            { key: 'fee_credits', label: 'Approved commission credits', hint: 'Already deducted from platform commission charges.' },
          ].map(item => <div key={item.key}><dt className="flex min-h-11 items-center justify-between gap-2 text-xs text-text-secondary"><span>{item.label}</span><CalculationHelp title={item.label}><p>{data.finance.find(figure => figure.key === item.key)?.definition ?? item.hint}</p></CalculationHelp></dt><dd className="text-base font-semibold tabular-nums">{formatPesoCentavos(finance(item.key))}</dd><dd className="mp-finance-caption">{item.hint}</dd></div>)}</dl>
        </DashboardPanel>
      </div>
      <DashboardPanel density="compact" title="Commission billing" description="Issued statements and current balances, filtered by statement issue date."
        action={<Link className="inline-flex min-h-11 items-center text-xs font-semibold text-text-action underline underline-offset-4" to="/finance?view=statements">Manage statements</Link>}>
        <div className="grid gap-4">
          <dl className="mp-finance-product-totals">{[
            ['Issued commission bills', finance('billed')], ['Outstanding receivables', receivables], ['Overdue receivables', overdue],
          ].map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{formatPesoCentavos(Number(amount))}</dd></div>)}</dl>
          <FinanceBreakdownPanel title="Outstanding receivables" caption="Outstanding receivables calculation" rows={[
            { key: 'current', label: 'Issued, not yet due', amount: formatPesoCentavos(Math.max(0, receivables - overdue)) },
            { key: 'overdue', label: 'Overdue', amount: formatPesoCentavos(overdue) },
            { key: 'total', label: 'Outstanding receivables', amount: formatPesoCentavos(receivables), total: true },
          ]} />
        </div>
      </DashboardPanel>
      <FinanceOverviewChannels />
      </div>

    </section>

    <MethodNote label="What every figure means">
      <p className="mb-2">Dates use Asia/Manila. Collections and earnings use their recorded event dates.</p>
      {points.length > 0 && <p className="mb-4">{`Charted by ${unit} · ${formatLabel(dates[0] ?? '')}${points.length > 1 ? ` – ${formatLabel(dates.at(-1) ?? '')}` : ''} (Asia/Manila)`}</p>}
      <div className="grid gap-4 md:grid-cols-2">{[['Platform figures', data.finance]].map(([title, items]) => <div key={String(title)} className="min-w-0">
        <p className="font-semibold text-text-strong">{String(title)}</p>
        <dl className="mt-2 grid gap-2">{(items as FinanceKpi[]).map(item => <div key={item.key}><dt className="font-semibold text-text-strong">{item.label}</dt><dd>{item.definition}</dd></div>)}</dl>
      </div>)}</div>
    </MethodNote>
  </>
}

/** The same channel grid used in Vendor Finance, with the platform's published TEST schedule. */
export function FinanceOverviewChannels({ compact = false }: { compact?: boolean }) {
  const channels = useLoad(listChannelFees, [])
  return <DashboardPanel density="compact" title="Online payment channels" {...(!compact ? { description: 'Published TEST rates for commission payments. The platform absorbs these processing charges.' } : {})}>
    {channels.error ? <ErrorState message={channels.error} onRetry={channels.retry} /> : !channels.data ? <LoadingState /> : <PaymentChannelList layout="grid" showLogos={compact} showRates={!compact} caption="Commission payment channels" channels={channels.data.map(channel => ({
      code: channel.code, displayName: channel.displayName, available: channel.enabled, refundSupported: channel.refundSupported,
      unavailableReason: channel.disabledReason,
      rateLabel: `${(channel.ratePpm / 10000).toFixed(2)}%${channel.fixedCentavos > 0 ? ` + ${formatPesoCentavos(channel.fixedCentavos)}` : ''} · ${channel.rateIncludesVat ? 'VAT included' : `${channel.feeVatBasisPoints / 100}% VAT on fee`}`,
    }))} />}
  </DashboardPanel>
}
