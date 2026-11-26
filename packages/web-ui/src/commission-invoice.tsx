import type { ReactNode } from 'react'
import type { FeeStatementDetail } from '@materyalph/api-client-ts'
import { CircleCheck } from 'lucide-react'
import { DemoLabel } from './finance-patterns'
import { formatPesoCentavos } from './order-patterns'
import { StatusBadge } from './portal-shell'
import './commission-invoice.css'

type InvoiceStatement = Pick<FeeStatementDetail, 'reference' | 'state' | 'overdue' | 'periodStart' | 'periodEnd' | 'chargesCentavos' | 'creditsCentavos' | 'paidCentavos' | 'outstandingCentavos' | 'sampleNotice'> & { issuedOn: string | null; dueOn: string | null; taxBreakdown?: FeeStatementDetail['taxBreakdown'] | null }

function InvoiceDate({ day }: { day: string }) {
  return <time dateTime={day}>{new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${day}T00:00:00+08:00`))}</time>
}

/** Invoice presentation of the recorded commission bill; settlement stays server-controlled. */
export function CommissionInvoice({ statement, audience = 'vendor', vendorName, paymentAction, children, history }: { statement: InvoiceStatement; audience?: 'vendor' | 'admin'; vendorName?: string; paymentAction?: ReactNode; children: ReactNode; history?: ReactNode }) {
  const paid = statement.state === 'PAID'
  const voided = statement.state === 'VOIDED'
  const draft = statement.state === 'DRAFT'
  const admin = audience === 'admin'
  const tax = statement.taxBreakdown
  const Heading = admin ? 'h3' : 'h1'
  const status = paid ? 'Paid' : voided ? 'Voided' : draft ? 'Preparing' : statement.overdue ? 'Overdue' : statement.state === 'PARTIALLY_PAID' ? 'Partly paid' : 'Unpaid'
  return <article className="mp-commission-invoice mp-card" aria-label="Commission invoice" data-paid={paid}>
    <header className="mp-invoice-heading">
      <div>
        <p className="mp-invoice-brand">MateryalPH</p>
        <p className="mp-invoice-caption">Vendor commission billing</p>
      </div>
      <div className="mp-invoice-title">
        <Heading>Commission invoice</Heading>
        <StatusBadge label={status} tone={paid ? 'success' : voided || draft ? 'neutral' : statement.overdue ? 'error' : 'warning'} icon={paid ? <CircleCheck size={16} aria-hidden="true" /> : undefined} />
      </div>
    </header>
    <div className="mp-invoice-details">
      <dl className="mp-invoice-reference">
        {vendorName && <div><dt>Billed to</dt><dd>{vendorName}</dd></div>}
        <div><dt>Statement reference</dt><dd>{statement.reference}</dd></div>
      </dl>
      <dl className="mp-invoice-dates">
        <div><dt>Billing period</dt><dd><InvoiceDate day={statement.periodStart} /> – <InvoiceDate day={statement.periodEnd} /></dd></div>
        <div><dt>Issued</dt><dd>{statement.issuedOn ? <InvoiceDate day={statement.issuedOn} /> : 'Not issued'}</dd></div>
        <div><dt>Due date</dt><dd>{draft ? 'Set on issuance' : statement.dueOn ? <InvoiceDate day={statement.dueOn} /> : 'Not available'}</dd>{!draft && statement.dueOn && <dd className="mp-invoice-caption">End of day, Asia/Manila</dd>}</div>
      </dl>
      <div className="mp-invoice-disclosure"><DemoLabel>{statement.sampleNotice}</DemoLabel></div>
    </div>
    <div className="mp-invoice-lines">{children}</div>
    <footer className="mp-invoice-footer">
      <dl className="mp-invoice-totals" aria-label="Invoice totals">
        <div><dt>{admin ? 'Commission before credits' : 'Commission charged'}</dt><dd>{formatPesoCentavos(statement.chargesCentavos)}</dd></div>
        <div><dt>{admin ? 'Credits applied' : 'Fee reductions'}</dt><dd>{formatPesoCentavos(statement.creditsCentavos ? -statement.creditsCentavos : 0)}</dd></div>
        <div><dt>Commission excluding VAT</dt><dd>{tax ? formatPesoCentavos(tax.commissionExclusiveCentavos) : 'Not available'}</dd></div>
        <div><dt>VAT on commission (12%)</dt><dd>{tax ? formatPesoCentavos(tax.vatCentavos) : 'Not available'}</dd></div>
        <div className="mp-invoice-subtotal"><dt>{admin ? 'Commission after credits' : 'Total commission'}</dt><dd>{formatPesoCentavos(Math.max(0, statement.chargesCentavos - statement.creditsCentavos))}</dd></div>
        <div><dt>{admin ? 'Paid before refunds' : 'Payments received'}</dt><dd>{formatPesoCentavos(statement.paidCentavos ? -statement.paidCentavos : 0)}</dd></div>
        <div className="mp-invoice-amount-due"><dt>Amount due</dt><dd>{formatPesoCentavos(statement.outstandingCentavos)}</dd></div>
      </dl>
      <div className="mp-invoice-payment">
        {paid ? <>
          <p className="mp-invoice-paid"><CircleCheck size={24} aria-hidden="true" />Paid in full</p>
          <p>Statement settled. No payment is due.</p>
        </> : <>
          {admin ? <h4>Payment status</h4> : <h2>Payment</h2>}
          <p>{voided ? 'This statement was voided. No payment is due.' : draft ? 'This statement is being prepared. No payment is currently due.' : admin && statement.outstandingCentavos > 0 ? 'Awaiting Vendor payment.' : paymentAction ? 'Pay through Xendit TEST checkout. No real charge.' : 'No payment is currently due.'}</p>
          {!admin && paymentAction}
        </>}
        <p>{tax ? '12% VAT is included where applicable. The breakdown reflects recorded fees after reductions; zero VAT means no VAT amount was recorded.' : 'The recorded VAT breakdown is unavailable for this statement.'}</p>
      </div>
    </footer>
    {history && <div className="mp-invoice-history">{history}</div>}
  </article>
}
