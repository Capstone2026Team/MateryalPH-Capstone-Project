import { useId, type ReactNode } from 'react'
import { CircleCheck } from 'lucide-react'
import { ProgressBar, StatusBadge } from './portal-shell'

export type ChecklistRequirement = { key: string; label: string; level: string; status: string; progressStatus?: string; reason?: string | null }
export type ChecklistItem<T extends ChecklistRequirement = ChecklistRequirement> = ChecklistRequirement & { requirements: T[] }

const definitions = [
  { key: 'business_information_group', label: 'Business information', keys: ['business_type', 'business_information', 'legal_identity', 'tax_profile', 'authority_to_act'] },
  { key: 'legal_identity_id', label: 'Government ID — Registered legal identity', keys: ['identity_evidence', 'identity_back_evidence'] },
  { key: 'representative_id', label: 'Government ID — Authorized Representative', keys: ['representative_identity', 'representative_identity_back'] },
  { key: 'bir_cor', label: 'BIR Certificate of Registration (BIR Form 2303)', keys: ['bir_cor'] },
  { key: 'business_registration', label: 'Business registration', keys: ['business_registration'] },
  { key: 'lgu_permit', label: 'LGU permit evidence', keys: ['lgu_permit'] },
  { key: 'registered_business_address', label: 'Registered business address', keys: ['registered_business_address'] },
  { key: 'supplier_classification', label: 'Supplier type / classification', keys: ['supplier_classification'] },
  { key: 'commission_terms', label: 'Commission terms', keys: ['commission_terms'] },
  { key: 'privacy_acknowledgement', label: 'Privacy acknowledgement', keys: ['privacy_acknowledgement'] },
]

export function businessRegistrationLabel(businessType: string): string {
  if (businessType === 'SOLE_PROPRIETORSHIP') return 'DTI Registration'
  if (businessType === 'COOPERATIVE') return 'CDA Registration'
  if (['PARTNERSHIP', 'CORPORATION', 'ONE_PERSON_CORPORATION'].includes(businessType)) return 'SEC Registration'
  return 'Business Registration'
}

export const businessPermitLabel = "Business Permit (Mayor's Permit)"

export function checklistStatus(items: ChecklistRequirement[]): string {
  const active = items.filter(item => item.status !== 'NOT_APPLICABLE')
  if (!active.length) return 'NOT_APPLICABLE'
  for (const status of ['REJECTED', 'CHANGES_REQUIRED', 'EXPIRED', 'IN_PROGRESS', 'PENDING_VERIFICATION']) {
    if (active.some(item => item.status === status)) return status
  }
  return active.every(item => ['APPROVED', 'COMPLETED'].includes(item.status)) ? 'COMPLETED' : active.every(item => item.status === 'NOT_STARTED') ? 'NOT_STARTED' : 'IN_PROGRESS'
}

export const checklistCompletionStatus = (item: ChecklistRequirement) => item.progressStatus ?? item.status
export function checklistDisplayLabel(item: ChecklistRequirement): string {
  if (item.progressStatus === 'COMPLETED' && !['APPROVED', 'COMPLETED', 'SUBMITTED', 'PENDING_VERIFICATION'].includes(item.status)) return ['CHANGES_REQUIRED', 'REJECTED', 'EXPIRED'].includes(item.status) ? 'Ready to resubmit' : 'Ready to submit'
  if (item.progressStatus && ['NOT_STARTED', 'IN_PROGRESS', 'NOT_APPLICABLE', 'APPROVED', 'COMPLETED'].includes(item.status) && item.progressStatus !== 'COMPLETED') return checklistLabel(item.progressStatus)
  return checklistLabel(item.status)
}

export function verificationChecklist<T extends ChecklistRequirement>(requirements: T[], options: { separateAuthority?: boolean } = {}): ChecklistItem<T>[] {
  requirements = requirements.filter(item => item.key !== 'tax_relief_evidence')
  const adminGroups = [
    { ...definitions[0]!, keys: [...definitions[0]!.keys.filter(key => key !== 'authority_to_act'), 'registered_business_address', 'supplier_classification', 'privacy_acknowledgement'] },
    ...definitions.slice(1, 3),
    { key: 'authority_to_act', label: 'Authority to Act', keys: ['authority_to_act'] },
    ...definitions.slice(3, 6),
  ]
  const groups = options.separateAuthority ? [
    ...adminGroups,
    ...requirements.filter(item => item.level !== 'OPTIONAL' && !adminGroups.some(group => group.keys.includes(item.key)))
      .map(item => ({ key: item.key, label: item.label, keys: [item.key] })),
  ] : definitions
  return groups.flatMap(group => {
    const items = requirements.filter(item => (group.keys.includes(item.key) || (!options.separateAuthority && group.key === 'business_information_group' && item.level !== 'OPTIONAL' && !groups.some(definition => definition.keys.includes(item.key)))) && checklistCompletionStatus(item) !== 'NOT_APPLICABLE')
    items.sort((a, b) => (group.keys.indexOf(a.key) < 0 ? group.keys.length : group.keys.indexOf(a.key)) - (group.keys.indexOf(b.key) < 0 ? group.keys.length : group.keys.indexOf(b.key)))
    if (!items.length) return []
    const reasons = items.flatMap(item => checklistReason(item) ? [`${item.label}: ${checklistReason(item)}`] : [])
    return [{ reason: reasons.join(' '), key: group.key, label: group.label, level: items.some(item => item.level === 'REQUIRED') ? 'REQUIRED' : 'CONDITIONALLY_REQUIRED', status: checklistStatus(items), ...(items.some(item => item.progressStatus) ? { progressStatus: checklistStatus(items.map(item => ({ ...item, status: checklistCompletionStatus(item) }))) } : {}), requirements: items }]
  })
}

export const checklistLabel = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/^./, character => character.toUpperCase())
export function checklistReason(item: ChecklistRequirement): string | null {
  const reason = item.reason?.trim()
  if (!reason || /^(none|null|n\/?a)$/i.test(reason) || /^Approval is required for /.test(reason)) return null
  return reason
}

function checklistTone(label: string): 'neutral' | 'success' | 'info' | 'warning' | 'error' {
  if (['Approved', 'Completed'].includes(label)) return 'success'
  if (['Ready to submit', 'In progress', 'Submitted', 'Pending verification'].includes(label)) return 'info'
  if (['Changes required', 'Ready to resubmit'].includes(label)) return 'warning'
  if (['Rejected', 'Expired'].includes(label)) return 'error'
  return 'neutral'
}

export function ChecklistPanel({ title, items, children, overview, renderSummary, renderAction, onSelect, selectionDisabled = false, compact = false, embedded = false, selectedKey }: {
  title: string; items: ChecklistItem[]; children?: ReactNode
  overview?: { icon: ReactNode; status: ReactNode; complete: number; action: ReactNode }
  compact?: boolean
  embedded?: boolean
  selectedKey?: string | undefined
  renderSummary?: (item: ChecklistItem) => string | undefined
  renderAction?: (item: ChecklistItem) => ReactNode
  onSelect?: (item: ChecklistItem) => void
  selectionDisabled?: boolean
}) {
  const statusPrefix = useId()
  if (onSelect) return <section aria-label={title} className="mp-card min-w-0 p-4">
    <h2 className="text-base font-semibold">{title}</h2>
    {items.length ? <ul className="mt-3 grid auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-1">
      {items.map(item => <li key={item.key} className="min-w-0">
        <button type="button" disabled={selectionDisabled} aria-current={selectedKey === item.key ? 'true' : undefined} aria-label={`Review ${item.label}`}
          aria-describedby={`${statusPrefix}-${item.key}`}
          className="grid h-full min-h-11 w-full min-w-0 content-center gap-1 rounded-control border border-transparent px-3 py-2 text-left hover:bg-surface-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring aria-[current=true]:border-text-action aria-[current=true]:bg-surface-canvas"
          onClick={() => onSelect(item)}>
          <span className="flex min-w-0 items-start gap-2 font-semibold text-text-strong">
            {item.status === 'APPROVED' && <CircleCheck size={16} className="mt-0.5 shrink-0 text-success-strong" aria-hidden="true" />}
            <span className="min-w-0 break-words">{item.label}</span>
          </span>
          <span id={`${statusPrefix}-${item.key}`} className="text-xs text-text-secondary">{checklistDisplayLabel(item)}</span>
        </button>
      </li>)}
    </ul> : <p className="mt-3 text-sm text-text-secondary">No applicable requirements are available.</p>}
  </section>

  const listClass = overview ? 'divide-y divide-border-default px-4 pb-2 sm:px-5' : compact ? 'mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5' : 'mt-4 divide-y divide-border-default'
  const panelClass = overview ? 'mp-card' : embedded ? '' : `mp-card ${compact ? 'p-4' : 'p-5 sm:p-6'}`

  return <section aria-label={title} className={`min-w-0 ${panelClass}`}>
    {overview ? <div className="space-y-4 border-b border-border-default p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-control bg-brand-orange-50 text-text-action" aria-hidden="true">{overview.icon}</span>
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg font-semibold text-text-strong">{title}</h2>
          {overview.status}
        </div>
      </div>
      {items.length > 0 && <ProgressBar
        value={overview.complete / items.length * 100}
        name={`${title} checklist progress`}
        label={`${overview.complete} of ${items.length} checklist items complete.`}
      />}
      {overview.action}
    </div> : <h3 className="text-lg font-semibold">{title}</h3>}
    {children}
    {items.length ? <ul className={`${listClass} ${embedded ? 'border-y border-border-default' : ''}`}>
      {items.map(item => {
        const status = checklistDisplayLabel(item)
        const summary = renderSummary?.(item)
        const reason = checklistReason(item)
        const idItem = item.key === 'legal_identity_id' || item.key === 'representative_id'
        const action = renderAction?.(item)
        return <li key={item.key} className={compact ? `min-w-0 rounded-control border p-3 ${selectedKey === item.key ? 'border-text-action bg-brand-orange-50' : 'border-border-default'}` : overview || embedded ? 'min-w-0 py-2.5' : 'min-w-0 py-4'}>
          <div className={overview ? 'flex flex-wrap items-center justify-between gap-x-3 gap-y-2' : embedded ? 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 sm:grid-cols-[minmax(0,1fr)_9.5rem_5.5rem] sm:gap-x-3' : 'flex flex-wrap items-start justify-between gap-3'}>
            <div className={`min-w-0 break-words ${overview ? 'flex-1 basis-32' : embedded ? 'col-span-2 sm:col-span-1' : `flex-1 ${compact ? 'text-sm' : 'basis-52'}`}`}>
              <p className="font-semibold">{item.label}</p>
              {summary && <p className="mt-1 text-sm text-text-secondary">{summary}</p>}
              {compact && <p className="mt-1 text-xs text-text-secondary">{status}</p>}
              {!compact && !embedded && idItem && <p className="mt-1 text-sm text-text-secondary">{item.requirements.some(requirement => requirement.key.includes('back')) ? 'Front and back of the same ID' : 'Front / identity page'}</p>}
              {reason && <p className="mt-1 text-sm text-text-secondary">{reason}</p>}
            </div>
            {embedded ? <>
              <div className="col-start-1 row-start-2 sm:col-start-2 sm:row-start-1"><StatusBadge label={status} /></div>
              {action && <div className="col-start-2 row-start-2 justify-self-end sm:col-start-3 sm:row-start-1">{action}</div>}
            </> : <div className="flex flex-wrap items-center gap-2">{!compact && <StatusBadge label={status} tone={overview ? checklistTone(status) : 'neutral'} />}{action}</div>}
          </div>
        </li>
      })}
    </ul> : <p className={`text-sm text-text-secondary ${overview ? 'p-4 sm:p-5' : 'mt-3'}`}>No applicable requirements are available. Refresh to check your progress.</p>}
  </section>
}


export function checklistProgress(section: { key: string; steps: ChecklistRequirement[] }) {
  const items = section.key === 'STORE_VERIFICATION' ? verificationChecklist(section.steps) : section.steps.filter(item => item.level !== 'OPTIONAL' && checklistCompletionStatus(item) !== 'NOT_APPLICABLE')
  return { total: items.length, complete: items.filter(item => ['APPROVED', 'COMPLETED'].includes(checklistCompletionStatus(item))).length }
}
