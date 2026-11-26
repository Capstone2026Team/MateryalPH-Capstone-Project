import { Landmark, RefreshCw } from 'lucide-react'
import {
  Button, FinanceDetails, StatusBadge, XenditAccountCard, XenditConnectionGraphic, XenditDashboardLink, formatManilaDateTime,
} from '@materyalph/web-ui'
import { getXenditWallet } from '../lib/finance-api'
import { useLoad } from '../lib/operations-hooks'
import { ErrorState, LoadingState } from './PhaseThreeAdminPages'
import { FinanceOverviewChannels } from './FinanceOperationsPanels'

export function PlatformXenditPanel() {
  const wallet = useLoad(getXenditWallet, [])
  const data = wallet.data
  const available = data?.balanceStatus === 'AVAILABLE'
  const notConfigured = data?.balanceErrorCode === 'XENDIT_BALANCE_NOT_CONFIGURED'
  const accessRequired = data?.balanceErrorCode === 'XENDIT_BALANCE_ACCESS_REQUIRED'
  return <div className="grid min-w-0 gap-4">
    <XenditAccountCard title="Xendit Wallet" context="Platform account · TEST" amountLabel="Xendit balance"
      amount={available ? data.balanceCentavos : null} unavailable={Boolean(data && !available)}
      amountContext={available ? `Updated ${formatManilaDateTime(data.balanceCheckedAt)}` : 'PHP · Xendit TEST account'}
      explanation="Includes all activity in this Xendit account. Payments recorded in MateryalPH and provider fees can make these amounts differ."
      accountTitle="Xendit connection" status={<StatusBadge label={wallet.loading ? 'Checking connection' : available ? 'Connected — TEST' : notConfigured ? 'Not connected' : 'Check connection'} tone={available ? 'success' : 'warning'} />}
      account={<div className="mp-xendit-account-details" data-compact="true">
        <div className="mp-xendit-account-heading"><div><p className="mp-finance-caption">Account name</p><h4>MateryalPH platform</h4></div><XenditConnectionGraphic state={available ? 'connected' : notConfigured ? 'disconnected' : 'pending'} accountLabel="Platform" accountIcon={<Landmark size={23} aria-hidden="true" />} /></div>
        <FinanceDetails items={[[ 'Provider', 'Xendit' ], [ 'Account type', 'Platform account' ], [ 'Receives', 'Vendor commission payments' ], [ 'Environment', 'TEST · PHP' ]]} />
      </div>}
      actions={<XenditDashboardLink />}
      toolbar={<Button variant="outline" disabled={wallet.loading} onClick={wallet.retry}><RefreshCw size={16} aria-hidden="true" />{wallet.loading ? 'Refreshing balance…' : 'Refresh balance'}</Button>}>
      {wallet.error ? <ErrorState message={wallet.error} onRetry={wallet.retry} /> : !data ? <LoadingState /> : !available && <div className="mp-xendit-balance-notice" role="status"><div>
        <strong>{notConfigured ? 'Xendit connection is not configured' : accessRequired ? 'Balance access needs attention' : 'Xendit balance is unavailable'}</strong>
        <p>{notConfigured ? 'The platform Xendit TEST account needs to be configured before its balance can be displayed.' : accessRequired ? 'Xendit has not granted access to the platform balance. Review the account permissions in Xendit.' : 'The current balance could not be verified with Xendit. Refresh to try again.'}</p>
      </div></div>}
    </XenditAccountCard>
    <FinanceOverviewChannels compact />
  </div>
}
