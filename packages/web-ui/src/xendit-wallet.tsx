import { useId, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { formatPesoCentavos } from './order-patterns'
import { XenditLogo } from './xendit-brand'

/** Shared provider account layout; callers supply the meaning and source of the amount. */
export function XenditAccountCard({ title, context, amountLabel, amount, amountContext, explanation, accountTitle, status, account, actions, toolbar, accountNote, unavailable = false, children, regionLabel = title }: {
  title: string
  context: string
  amountLabel: ReactNode
  amount: number | null
  amountContext: string
  explanation: ReactNode
  accountTitle: string
  status: ReactNode
  account: ReactNode
  actions: ReactNode
  toolbar: ReactNode
  accountNote?: ReactNode
  unavailable?: boolean
  children?: ReactNode
  regionLabel?: string
}) {
  return <section className="mp-xendit-wallet mp-card" aria-label={regionLabel}>
    <div className="mp-xendit-wallet-balance">
      <header><XenditLogo /><div><h2>{title}</h2><p>{context}</p></div></header>
      <div className="mp-xendit-wallet-figure"><dl><dt>{amountLabel}</dt><dd data-unavailable={unavailable}>{unavailable ? 'Unavailable' : formatPesoCentavos(amount)}</dd></dl><p className="mp-finance-caption">{amountContext}</p></div>
      <p className="mp-xendit-wallet-explanation">{explanation}</p>
      {children}
      <div className="mp-xendit-wallet-refresh">{toolbar}</div>
    </div>
    <div className="mp-xendit-wallet-account"><header><h3>{accountTitle}</h3>{status}</header><div className="mp-xendit-wallet-account-reference">{account}</div>{accountNote && <p className="mp-finance-caption">{accountNote}</p>}<div className="mp-xendit-wallet-actions">{actions}</div><p className="mp-finance-caption">DEMO — No real funds or BIR filing.</p></div>
  </section>
}

/** A provider-sourced balance, kept separate from monthly payment activity. */
export function XenditWalletCard({ balance, status, checkedAt, account, actions, refreshAction, connected, unavailable = false, children }: {
  balance: number | null
  status: ReactNode
  checkedAt: string
  account: ReactNode
  actions: ReactNode
  refreshAction: ReactNode
  connected: boolean
  unavailable?: boolean
  children?: ReactNode
}) {
  return <XenditAccountCard title="Xendit Wallet" context="Vendor account · TEST" amountLabel="Xendit balance" amount={balance} amountContext={checkedAt}
    explanation="Includes all activity in this Xendit account. Payments recorded in MateryalPH and provider fees can make these amounts differ."
    accountTitle="Xendit connection" status={status} account={account} actions={actions} toolbar={refreshAction} unavailable={unavailable}
    accountNote={!connected && 'Connect the Xendit account for this store in Store Setup.'}>{children}</XenditAccountCard>
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export type MonthlyCollectionMonth = {
  month: string
  amountCentavos: number
  empty: boolean
  details: readonly { label: string; amountCentavos: number }[]
  footer?: string
}

type MonthlyCollectionCardsProps = {
  title: string
  note: string
  monthListLabel: string
  months: readonly MonthlyCollectionMonth[] | null
  year: number | null
  annualTotal: number | null
  controls: ReactNode
  selectedMonth: string | null
  currentMonth: string
  onSelectMonth: (month: string) => void
  annualAction: ReactNode
  children?: ReactNode
}

/** One month selector for Vendor collections and platform commission collections. */
export function MonthlyCollectionCards({ title, note, monthListLabel, months, year, annualTotal, controls, selectedMonth, currentMonth, onSelectMonth, annualAction, children }: MonthlyCollectionCardsProps) {
  const id = useId()
  return <section className="mp-xendit-monthly mp-card" aria-label={title}>
    <header className="mp-xendit-monthly-heading"><div><h2>{title}</h2><p>Choose a month for your finance reports.</p></div>{controls}</header>
    <div className="mp-xendit-monthly-total"><div><span>{year ? `${year} total collections` : 'Annual collections'}</span><strong>{formatPesoCentavos(annualTotal)}</strong></div>{annualAction}</div>
    {children}
    {months && <ul className="mp-xendit-months" aria-label={monthListLabel}>
      {months.map(month => <li key={month.month} data-empty={month.empty}>
        <button type="button" className="mp-xendit-month-select" aria-label={`${monthNames[Number(month.month.slice(5, 7)) - 1]} ${year}`} aria-describedby={`${id}-${month.month}-amount ${id}-${month.month}-split${month.footer ? ` ${id}-${month.month}-count` : ''}`} aria-pressed={selectedMonth === month.month} aria-current={currentMonth === month.month ? 'date' : undefined} onClick={() => onSelectMonth(month.month)}>
        <span className="mp-xendit-month-heading"><span>{monthNames[Number(month.month.slice(5, 7)) - 1]}</span>{selectedMonth === month.month && <Check size={14} aria-hidden="true" />}</span>
        <span id={`${id}-${month.month}-amount`} className="mp-xendit-month-amount">{formatPesoCentavos(month.amountCentavos)}</span>
        <span id={`${id}-${month.month}-split`} className="mp-monthly-payment-split">{month.details.map(detail => <span key={detail.label}><span>{detail.label}</span><span>{formatPesoCentavos(detail.amountCentavos)}</span></span>)}</span>
        <span className="mp-xendit-month-footer">{month.footer && <span id={`${id}-${month.month}-count`} className="mp-finance-caption">{month.footer}</span>}{(currentMonth === month.month || selectedMonth === month.month) && <span className="mp-xendit-month-state">{currentMonth === month.month && <span className="mp-xendit-current-month">Current</span>}{selectedMonth === month.month && <span className="mp-xendit-selected-month">Selected</span>}</span>}</span>
        </button>
      </li>)}
    </ul>}
    <p className="mp-xendit-monthly-note">{note}</p>
  </section>
}

/** Vendor collection labels and payment counts stay separate from platform commission records. */
export function MonthlyEarningsCards({ months, annualEarnings, ...props }: Omit<MonthlyCollectionCardsProps, 'title' | 'note' | 'monthListLabel' | 'months' | 'annualTotal'> & {
  months: readonly { month: string; earningsCentavos: number; onlineCollectionsCentavos: number; physicalCollectionsCentavos: number; paymentCount: number }[] | null
  annualEarnings: number | null
}) {
  return <MonthlyCollectionCards {...props} title="Monthly earnings" monthListLabel={`Earnings for all months of ${props.year}`} annualTotal={annualEarnings}
    note="Online payments after completed refunds, plus recorded COD and In-Store receipts. Excludes Buyer processing fees. Commission is billed separately."
    months={months?.map(month => ({ month: month.month, amountCentavos: month.earningsCentavos, empty: month.paymentCount === 0,
      details: [{ label: 'Online', amountCentavos: month.onlineCollectionsCentavos }, { label: 'Physical', amountCentavos: month.physicalCollectionsCentavos }],
      footer: month.paymentCount === 0 ? 'No payments' : `${month.paymentCount.toLocaleString('en-PH')} ${month.paymentCount === 1 ? 'payment' : 'payments'}`,
    })) ?? null} />
}
