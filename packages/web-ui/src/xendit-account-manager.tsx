import { useEffect, useId, useRef, useState } from 'react'
import { ExternalLink, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Button, buttonClassName } from './button'
import { Field } from './field'
import { FormDialog } from './form-dialog'
import { StatusMessage } from './status-message'
import { formatManilaDateTime, type DateLike } from './stock-ledger'
import { XenditConnectionGraphic } from './xendit-brand'

const dashboardLogin = 'https://dashboard.xendit.co/login'
const accountLinkingGuide = 'https://help.xendit.co/hc/en-us/articles/4407441803417-When-you-need-to-migrate-normal-account-to-be-sub-account'

export type XenditAccountProfile = {
  status: string; accountId: string | null; businessName: string | null; email: string | null
  type: string | null; country: string | null; providerStatus: string | null
  createdAt: DateLike; connectedAt: DateLike; verifiedAt: DateLike
}

export function XenditDashboardLink() {
  return <a className={buttonClassName('secondary')} href={dashboardLogin} target="_blank" rel="noopener noreferrer">Open Xendit dashboard<ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
}

function XenditAccountId({ accountId }: { accountId: string }) {
  const [visible, setVisible] = useState(false)
  const valueId = useId()
  const label = `${visible ? 'Hide' : 'Show'} account ID`
  return <span className="mp-xendit-account-id"><span id={valueId} aria-live="polite">{visible ? accountId : `••••••${accountId.slice(-6)}`}</span>
    <Button variant="quiet" className="mp-xendit-account-id-toggle" aria-label={label} title={label} aria-controls={valueId} aria-pressed={visible} onClick={() => setVisible(current => !current)}>{visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}</Button>
  </span>
}

/** The same verified account information is used in the wallet and the change-account review. */
export function XenditAccountDetails({ account, expanded = false, connectionState }: { account: XenditAccountProfile; expanded?: boolean; connectionState?: 'connected' | 'disconnected' }) {
  const rows = [
    ['Business email', account.email ?? 'Not provided by Xendit'],
    ['Account ID', account.accountId ? expanded ? account.accountId : `••••••${account.accountId.slice(-6)}` : 'Not connected'],
    ['Account type', account.type === 'OWNED' ? 'Platform-owned' : account.type === 'MANAGED' ? 'Managed business account' : 'Unavailable'],
    ['Environment', 'TEST · PHP'],
    ...(expanded ? [['Country', account.country === 'PH' ? 'Philippines' : 'Not provided by Xendit'], ['Provider status', account.providerStatus ?? 'Unavailable'],
      ['Created', account.createdAt ? formatManilaDateTime(account.createdAt) : 'Not provided by Xendit'],
      ['Connected', account.connectedAt ? formatManilaDateTime(account.connectedAt) : 'Not connected yet'],
      ['Last verified', account.verifiedAt ? formatManilaDateTime(account.verifiedAt) : 'Not verified']] : []),
  ]
  return <div className="mp-xendit-account-details" data-compact={!expanded}>
    <div className="mp-xendit-account-heading"><div><p className="mp-finance-caption">Account name</p><h4>{account.businessName ?? (account.status === 'NOT_CONNECTED' ? 'No account connected' : 'Account details unavailable')}</h4></div>{connectionState && <XenditConnectionGraphic state={connectionState} />}</div>
    {account.status === 'UNAVAILABLE' && <p role="status" className="mp-finance-caption">Xendit could not return the account details. Refresh to try again. Your saved connection is unchanged.</p>}
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{label === 'Account ID' && !expanded && account.accountId ? <XenditAccountId key={account.accountId} accountId={account.accountId} /> : value}</dd></div>)}</dl>
  </div>
}

/** Review is read-only; only explicit confirmation after identity verification saves an eligible account. */
export function XenditAccountManager({ currentAccount, verifyAccount, saveAccount, authorizeChange, explainError, onClose, onChanged }: {
  currentAccount: XenditAccountProfile
  verifyAccount: (accountId: string) => Promise<{ account: XenditAccountProfile; lockVersion: number }>
  saveAccount: (accountId: string, version: number) => Promise<void>
  authorizeChange: () => Promise<boolean>
  explainError: (error: unknown) => Promise<string>
  onClose: () => void; onChanged: () => void
}) {
  const [accountId, setAccountId] = useState('')
  const [preview, setPreview] = useState<{ account: XenditAccountProfile; lockVersion: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const locked = useRef(false)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (preview) reviewHeading.current?.focus() }, [preview])
  async function check() {
    if (locked.current || !/^[A-Za-z0-9_-]{3,128}$/.test(accountId.trim())) return
    locked.current = true; setBusy(true); setError(null)
    try { setPreview(await verifyAccount(accountId.trim())) }
    catch (cause) { setError(await explainError(cause)) }
    finally { locked.current = false; setBusy(false) }
  }
  async function confirm() {
    if (locked.current || !preview?.account.accountId) return
    locked.current = true; setBusy(true); setError(null)
    try {
      if (!await authorizeChange()) return
      await saveAccount(preview.account.accountId, preview.lockVersion)
      onChanged()
    } catch (cause) { setError(await explainError(cause)) }
    finally { locked.current = false; setBusy(false) }
  }
  return <FormDialog open title="Manage Xendit account" description="View the connected account or connect your own Xendit business account." size="compact" busy={busy} onClose={onClose} initialFocus="title" tutorialHelp={false}
    footer={<div className="flex flex-wrap justify-end gap-3"><Button variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button>{preview ? <Button disabled={busy} onClick={() => void confirm()}>{busy ? 'Saving…' : 'Confirm account change'}</Button> : <Button form="xendit-account-verify" type="submit" disabled={busy || !/^[A-Za-z0-9_-]{3,128}$/.test(accountId.trim())}>{busy ? 'Verifying…' : 'Verify account'}</Button>}</div>}>
    <div className="grid min-w-0 gap-5">
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      {preview ? <>
        <div className="mp-xendit-account-review"><h3 ref={reviewHeading} tabIndex={-1}><ShieldCheck size={18} aria-hidden="true" />Account verified by Xendit</h3><XenditAccountDetails account={preview.account} expanded /></div>
        <StatusMessage>This changes the account used for new payment attempts. Existing payments and refunds stay with their original Xendit account. Balances are not transferred.</StatusMessage>
        <Button variant="quiet" disabled={busy} onClick={() => { setPreview(null); setError(null) }}>Choose another account</Button>
      </> : <>
        <XenditAccountDetails account={currentAccount} expanded />
        <section className="mp-xendit-account-change" aria-label="Connect your own Xendit account">
          <h3>Connect your own Xendit account</h3>
          <ol><li>Sign in to your Xendit business account.</li><li>Ask Xendit to link your existing account to MateryalPH. Xendit handles this migration and its consent requirements.</li><li>Once linked, enter its account ID below and verify the account.</li></ol>
          <p>Use your verified MateryalPH Owner or store email. Only a ready Philippine account linked to this platform in TEST mode can be connected here.</p>
          <a href={accountLinkingGuide} target="_blank" rel="noopener noreferrer">Read Xendit’s account-linking requirements<ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
          <p>Xendit’s migration is irreversible and grants the platform access to that account’s payments and transactions. Review the requirements before requesting it.</p>
          <form id="xendit-account-verify" onSubmit={event => { event.preventDefault(); void check() }}>
            <Field label="New Xendit account ID" hint="Find this in your Xendit account details. Your current connection stays active until you confirm a verified replacement."
              value={accountId} onChange={event => { setAccountId(event.target.value); setError(null) }} disabled={busy} required minLength={3} maxLength={128} pattern="[A-Za-z0-9_-]{3,128}" autoComplete="off" spellCheck={false} />
          </form>
        </section>
      </>}
    </div>
  </FormDialog>
}
