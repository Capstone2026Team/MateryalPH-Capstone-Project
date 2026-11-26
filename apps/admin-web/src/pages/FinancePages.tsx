import { Navigate, useSearchParams } from 'react-router-dom'
import { FilterTabs, PageHeader } from '@materyalph/web-ui'
import { AdminShell } from './PhaseThreeAdminPages'
import { CommissionManagementWorkspace } from './CommissionManagementWorkspace'
import { PlatformXenditPanel } from './CommissionFinancePanels'

const PRIMARY_VIEWS = [{ value: 'statements', label: 'Commission management' }, { value: 'xendit', label: 'Xendit Wallet' }]

export function AdminFinancePage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('view') ?? 'statements'
  const view = requested === 'payments' ? 'transactions' : requested === 'channels' ? 'xendit' : requested
  const primary = view === 'xendit' ? 'xendit' : 'statements'

  if (['tax-remittance', 'tax', 'adjustments', 'queue', 'remittances', 'withholding'].includes(requested)) {
    return <Navigate to="/finance" replace />
  }

  if (primary === 'statements') return <AdminShell activeHref="/finance"><CommissionManagementWorkspace overdue={view === 'overdue'} initialPayments={view === 'transactions'} onOverdueChange={value => setParams({ view: value ? 'overdue' : 'statements' })} navigation={<FilterTabs label="Finance view" chips={PRIMARY_VIEWS} value={primary} appearance="tabs" onChange={value => setParams({ view: value })} />} /></AdminShell>

  return <AdminShell activeHref="/finance"><div className="grid min-w-0 gap-4">
    <PageHeader compact eyebrow="Finance" title="Xendit Wallet" description="Your connected Xendit account balance and payment channels." />
    <FilterTabs label="Finance view" chips={PRIMARY_VIEWS} value={primary} appearance="tabs" onChange={value => setParams({ view: value })} />
    <div key={view} className="grid min-w-0 gap-6">
      <PlatformXenditPanel />
    </div>
  </div></AdminShell>
}
