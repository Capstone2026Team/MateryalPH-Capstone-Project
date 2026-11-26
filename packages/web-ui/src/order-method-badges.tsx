import { Banknote, CircleDashed, Store, Truck, Wallet, type LucideIcon } from 'lucide-react'
import type { OrderSummary } from '@materyalph/api-client-ts'

type MethodBadge = { label: string; icon: LucideIcon; className: string }

const neutral = 'border-border-default bg-surface-raised text-text-strong'
const fulfillment: Record<OrderSummary['fulfillmentMethod'], MethodBadge> = {
  PICKUP: { label: 'Self-Pickup', icon: Store, className: 'border-status-info-border/50 bg-status-info-surface text-status-info-text' },
  DELIVERY: { label: 'Site Delivery', icon: Truck, className: 'border-text-action/25 bg-brand-orange-50 text-text-action' },
}
const payment: Record<OrderSummary['paymentMethod'], MethodBadge> = {
  ONLINE: { label: 'Online payment', icon: Wallet, className: 'border-status-success-border/60 bg-status-success-surface text-status-success-text' },
  CASH_ON_DELIVERY: { label: 'Cash on Delivery', icon: Banknote, className: 'border-payment-physical/25 bg-payment-physical-surface text-payment-physical' },
  IN_STORE: { label: 'In-Store Payment', icon: Store, className: neutral },
}

function OrderMethodBadge({ badge, area }: { badge: MethodBadge | undefined; area: string }) {
  const { label, icon: Icon, className } = badge ?? { label: 'Unavailable', icon: CircleDashed, className: neutral }
  return <span className={`inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-semibold leading-4 ${className}`}>
    <Icon size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
    <span className="sr-only">{area}: </span><span className="min-w-0 break-words">{label}</span>
  </span>
}

/** Saved order methods, independent of payment and fulfillment progress. */
export function OrderFulfillmentBadge({ method }: { method: OrderSummary['fulfillmentMethod'] }) {
  return <OrderMethodBadge area="Fulfillment" badge={fulfillment[method]} />
}

export function OrderPaymentMethodBadge({ method }: { method: OrderSummary['paymentMethod'] }) {
  return <OrderMethodBadge area="Payment method" badge={payment[method]} />
}
