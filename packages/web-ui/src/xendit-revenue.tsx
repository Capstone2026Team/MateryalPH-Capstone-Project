import type { ReactNode } from 'react'
import { Landmark } from 'lucide-react'
import { AnalyticsSummary } from './analytics-layout'
import { formatPesoCentavos } from './order-patterns'

/** Shared cash-collection summary for Vendor and platform Xendit accounts. */
export function XenditRevenueSummary({ collected, refunded, net, context, actions, calculation, showPaymentMetrics = true }: {
  collected: number | null
  refunded: number | null
  net: number | null
  context: string
  actions: ReactNode
  calculation: ReactNode
  showPaymentMetrics?: boolean
}) {
  return <div className="mp-xendit-revenue-summary" data-payment-metrics={showPaymentMetrics}><AnalyticsSummary embedded density="compact" title="Xendit cash revenue" context={context} actions={actions}
    featured={{ label: 'Cash revenue after refunds', value: formatPesoCentavos(net), hint: 'Verified payments less completed refunds', icon: <Landmark size={17} />, calculation }}
    metrics={showPaymentMetrics ? [
      { label: 'Payments received', value: formatPesoCentavos(collected), hint: 'Successful payments only' },
      { label: 'Completed refunds', value: formatPesoCentavos(refunded), hint: 'Deducted once from payments' },
    ] : []} /></div>
}
