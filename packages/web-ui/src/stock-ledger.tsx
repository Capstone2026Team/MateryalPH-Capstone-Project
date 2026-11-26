import { Fragment, useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Clock, EyeOff, XCircle } from 'lucide-react'
import { Button } from './button'
import './compact-page-patterns.css'

export type StockLabelValue = 'IN_STOCK' | 'LIMITED_STOCK' | 'OUT_OF_STOCK'

const stockLabels: Record<StockLabelValue, { text: string; icon: typeof CheckCircle2; className: string }> = {
  IN_STOCK: { text: 'In Stock', icon: CheckCircle2, className: 'border-status-success-border bg-status-success-surface text-status-success-text' },
  LIMITED_STOCK: { text: 'Limited Stock', icon: AlertTriangle, className: 'border-status-warning-border bg-status-warning-surface text-status-warning-text' },
  OUT_OF_STOCK: { text: 'Out of Stock', icon: XCircle, className: 'border-status-error-border bg-status-error-surface text-status-error-text' },
}

export function stockLabelText(label: string): string {
  return stockLabels[label as StockLabelValue]?.text ?? 'Out of Stock'
}

/** The only stock wording a Buyer receives, shown as text plus icon beside the Vendor's private numbers. */
export function StockLabelBadge({ label, prefix = 'Buyers see' }: { label: string; prefix?: string }) {
  const entry = stockLabels[label as StockLabelValue] ?? stockLabels.OUT_OF_STOCK
  const Icon = entry.icon
  return <span className={`inline-flex max-w-full items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${entry.className}`}>
    <Icon size={14} aria-hidden="true" /><span className="min-w-0">{prefix ? <span className="font-normal">{prefix}: </span> : null}{entry.text}</span>
  </span>
}

export type LedgerColumn<T> = { key: string; header: ReactNode; cell: (row: T) => ReactNode; className?: string; headerClassName?: string; fullWidthOnMobile?: boolean }

/**
 * Dense ledger. The header stays visible while rows scroll, the identifier column is frozen, and wide
 * content scrolls horizontally inside the table's own labelled region, never the page. An expanded row
 * renders an inline editor directly under its row.
 */
export function DenseLedgerTable<T>({ caption, columns, rows, rowKey, rowClassName, expandedKey, renderExpanded, emptyText, responsive = false, compact = false, onRowClick, footer, minWidth }: {
  /** Provide a keyboard-accessible button in the identifier cell when using row clicks. */
  onRowClick?: (row: T) => void
  responsive?: boolean; compact?: boolean; caption: string; columns: LedgerColumn<T>[]; rows: T[]; rowKey: (row: T) => string
  minWidth?: string
  footer?: ReactNode
  rowClassName?: (row: T) => string
  expandedKey?: string | null; renderExpanded?: (row: T) => ReactNode; emptyText?: string
}) {
  const [desktop, setDesktop] = useState(() => typeof window === 'undefined' || !window.matchMedia ? true : window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    if (!responsive || !window.matchMedia) return
    const media = window.matchMedia('(min-width: 1024px)')
    const update = () => setDesktop(media.matches)
    update(); media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [responsive])
  const openRow = (event: MouseEvent, row: T) => {
    if ((event.target as HTMLElement).closest('button, a, input, select, textarea, summary, [role="switch"]')) return
    onRowClick?.(row)
  }
  const expandedRow = responsive ? rows.find(row => rowKey(row) === expandedKey) : undefined
  const [first, ...rest] = columns
  return <>{responsive && !desktop && <div className={`grid gap-4 lg:hidden ${compact ? 'mp-ledger-mobile-compact' : ''}`} aria-label={caption}>{rows.map(row => <article key={rowKey(row)} onClick={onRowClick ? event => openRow(event, row) : undefined} className={`mp-card mp-card-padded ${onRowClick ? 'cursor-pointer hover:bg-surface-canvas' : ''} ${rowClassName?.(row) ?? ''}`}><dl className="grid grid-cols-2 gap-4">{columns.map(column => <div key={column.key} className={column.key === first?.key || column.fullWidthOnMobile ? 'col-span-2' : 'min-w-0'}><dt className="text-[13px] text-text-secondary">{column.header}</dt><dd className="mt-2 text-sm">{column.cell(row)}</dd></div>)}</dl></article>)}</div>}{(!responsive || desktop) && <div role="region" aria-label={caption} tabIndex={0} className={`${responsive ? 'hidden lg:block ' : ''}max-h-[70vh] max-w-full overflow-auto mp-card focus-visible:outline-2 focus-visible:outline-focus-ring`}>
    <table style={minWidth ? { minWidth } : undefined} className={`w-full ${responsive ? 'min-w-[960px]' : 'min-w-[1320px]'} border-separate border-spacing-0 text-left text-sm ${compact ? 'mp-ledger-compact' : ''}`}>
      <caption className="sr-only">{caption}</caption>
      <thead className="sticky top-0 z-20">
        <tr>{first && <th scope="col" className={`sticky left-0 z-30 w-40 border-b border-border-default bg-surface-canvas px-3 py-2.5 font-semibold text-text-strong sm:w-56 ${first.headerClassName ?? ''}`}>{first.header}</th>}
          {rest.map(column => <th key={column.key} scope="col" className={`border-b border-border-default bg-surface-canvas px-3 py-2.5 font-semibold text-text-strong ${column.headerClassName ?? ''}`}>{column.header}</th>)}</tr>
      </thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={columns.length} className="px-3 py-6 text-center text-text-secondary">{emptyText ?? 'No rows.'}</td></tr>}
        {rows.map(row => {
          const key = rowKey(row)
          const expanded = expandedKey === key
          return <Fragment key={key}>
            <tr onClick={onRowClick ? event => openRow(event, row) : undefined} className={`group align-top hover:bg-surface-canvas ${onRowClick ? 'cursor-pointer' : ''} ${expanded ? 'bg-brand-orange-50' : ''} ${rowClassName?.(row) ?? ''}`}>
              {first && <th scope="row" className={`sticky left-0 z-10 w-40 border-b border-border-default px-3 py-2.5 text-left font-normal sm:w-56 ${expanded ? 'bg-brand-orange-50' : 'bg-surface-primary group-hover:bg-surface-canvas'} ${first.className ?? ''}`}>{first.cell(row)}</th>}
              {rest.map(column => <td key={column.key} className={`border-b border-border-default px-3 py-2.5 ${column.className ?? ''}`}>{column.cell(row)}</td>)}
            </tr>
            {!responsive && expanded && renderExpanded && <tr><td colSpan={columns.length} className="border-b border-border-default bg-surface-canvas p-0"><div className="sticky left-0 w-[min(100%,calc(100vw-2rem))] max-w-4xl p-4">{renderExpanded(row)}</div></td></tr>}
          </Fragment>
        })}
      </tbody>
      {footer && <tfoot>{footer}</tfoot>}
    </table>
  </div>}{expandedRow && renderExpanded && <section aria-label="Selected inventory row" className="mp-card mp-card-padded">{renderExpanded(expandedRow)}</section>}</>
}

/**
 * Optimistic-concurrency conflict. The editor's input is kept; the current saved values are shown so the
 * person can reapply their change on top of them instead of silently overwriting another editor.
 */
export function ConflictBanner({ title = 'This row changed while you were editing', children, onUseCurrent, useCurrentLabel = 'Use current values' }: {
  title?: string; children: ReactNode; onUseCurrent: () => void; useCurrentLabel?: string
}) {
  return <div role="alert" className="grid gap-3 rounded-surface border border-status-warning-border bg-status-warning-surface p-3 text-sm text-status-warning-text">
    <p className="flex items-start gap-2 font-semibold"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{title}</p>
    <div className="min-w-0">{children}</div>
    <Button variant="secondary" className="justify-self-start" onClick={onUseCurrent}>{useCurrentLabel}</Button>
  </div>
}

const manila = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })

export type DateLike = string | Date | null | undefined

const toDate = (value: DateLike): Date | null => { if (!value) return null; const date = value instanceof Date ? value : new Date(value); return Number.isNaN(date.getTime()) ? null : date }

export function formatManilaDateTime(value: DateLike): string {
  const date = toDate(value)
  return date ? `${manila.format(date)} (Asia/Manila)` : '—'
}

const confirmationLabels: Record<string, string> = { CONFIRMED: 'Confirmed', REMINDER: 'Confirm soon', FINAL_REMINDER: 'Final reminder', OVERDUE: 'Not confirmed', NOT_CONFIRMED: 'No count yet' }

/** Displays the server's Day 15 confirmation deadline, separately from its reminder dates. */
export function StockConfirmationStatus({ confirmation }: { confirmation: { state: string; confirmedAt: DateLike; hideAt: DateLike } }) {
  const confirmedAt = toDate(confirmation.confirmedAt)
  const dueAt = toDate(confirmation.hideAt)
  return <div className="mp-inventory-confirmation" data-state={confirmation.state}>
    <span>{confirmation.state === 'CONFIRMED' ? <CheckCircle2 size={14} aria-hidden="true" /> : <Clock size={14} aria-hidden="true" />}{confirmationLabels[confirmation.state] ?? confirmation.state}</span>
    {confirmedAt && <span>Last confirmed: <time dateTime={confirmedAt.toISOString()}>{formatManilaDateTime(confirmedAt)}</time></span>}
    <span>{dueAt ? <>{confirmation.state === 'OVERDUE' ? 'Confirmation overdue since:' : 'Next confirmation due:'} <time dateTime={dueAt.toISOString()}>{formatManilaDateTime(dueAt)}</time></> : 'Confirm stock to set a due date.'}</span>
  </div>
}

export function countdownText(target: DateLike, now: number): string {
  const date = toDate(target)
  if (!date) return ''
  const remaining = date.getTime() - now
  if (remaining <= 0) return 'Due now'
  const hours = Math.floor(remaining / 3_600_000)
  const days = Math.floor(hours / 24)
  return days > 0 ? `${days} day${days === 1 ? '' : 's'} ${hours % 24} h left` : `${Math.max(1, hours)} h left`
}

/** Re-renders once a minute so countdowns stay current; stops on unmount. */
export function useMinuteClock(initial?: number): number {
  const [now, setNow] = useState(() => initial ?? Date.now())
  useEffect(() => {
    if (initial !== undefined) return
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [initial])
  return now
}

export type StaleStockItem = { id: string; name: string; state: string; hideAt: DateLike; hidden: boolean }

/**
 * Persistent stale-stock band. Each listing shows its countdown with the exact Asia/Manila date and time.
 * Hidden listings say so plainly; hiding is never described as a store suspension.
 */
export function StaleStockBand({ count, items, now, renderAction }: { count: number; items: StaleStockItem[]; now?: number; renderAction?: (item: StaleStockItem) => ReactNode }) {
  const clock = useMinuteClock(now)
  if (count === 0) return null
  const hidden = items.some(item => item.hidden)
  return <section aria-labelledby="stale-stock-heading" className={`rounded-surface border-l-4 border border-border-default p-4 ${hidden ? 'border-l-status-error bg-status-error-surface' : 'border-l-status-warning bg-status-warning-surface'}`}>
    <h2 id="stale-stock-heading" className="flex items-center gap-2 font-semibold text-text-strong"><Clock size={18} aria-hidden="true" />{count} listing{count === 1 ? '' : 's'} need a stock confirmation</h2>
    <p className="mt-1 text-sm text-text-strong">Confirm counts at least every 15 days. Reminders arrive on Day 7 and Day 12; on Day 15 the listing is temporarily hidden from Buyers until its stock is confirmed. Your store is not suspended.</p>
    <ul className="mt-3 grid gap-2">{items.map(item => <li key={item.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border-default/60 pt-2 text-sm">
      <span className="min-w-0 break-words font-semibold">{item.name}</span>
      <span className="flex min-w-0 flex-wrap items-center gap-2">
        {item.hidden
          ? <span className="inline-flex items-center gap-1 font-semibold text-status-error"><EyeOff size={14} aria-hidden="true" />Hidden from Buyers</span>
          : <span className="font-semibold tabular-nums">{countdownText(item.hideAt, clock)}</span>}
        <span className="text-text-secondary">{item.hidden ? 'Since' : 'Hides'} <time dateTime={toDate(item.hideAt)?.toISOString()}>{formatManilaDateTime(item.hideAt)}</time></span>
        {renderAction?.(item)}
      </span>
    </li>)}</ul>
    {count > items.length && <p className="mt-2 text-sm text-text-secondary">And {count - items.length} more. Filter the ledger by “Confirmation due” to see them.</p>}
  </section>
}
