import { ALL_DATES, CopyableText, BackNavigation, DateFilter, dateRangePatch, FilterPanel, FilterTabs, Pagination, QueueSectionLinks, QueueSurface, useQueueStatusCounts, ResponsiveRecordList, ChecklistPanel, verificationChecklist, businessRegistrationLabel, businessPermitLabel, LocationPinMap, PrivateEvidenceGallery, PageHeader as SharedPageHeader, PortalPagePatterns, TextArea, type RecordColumn } from '@materyalph/web-ui'
import { parseDate, type AdminVendorVerificationQueueItem } from '@materyalph/api-client-ts'
import { AsyncLoading, RequestErrorState } from '@materyalph/web-ui'
import {
  Activity,
  ChartNoAxesCombined,
  CreditCard,
  History,
  LayoutDashboard,
  Scale,
  Settings,
  ShieldCheck,
  Store,
  Users,
  BadgeCheck,
  Check,
  ClipboardCheck,
  ContactRound,
  FileText,
  Lock,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'
import { type FormEvent, type ReactNode, type RefObject, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'

import { Button, Field, PortalShell, StatusBadge, StatusMessage, type PortalNavSection } from '@materyalph/web-ui'
import { AdminNavigationCounts } from '../lib/admin-navigation-counts'
import {
  decideVendorVerificationRequirement,
  getAdminVendorEvidenceUrl,
  getVendorVerificationCase,
  listVendorVerificationQueue,
  readableVerificationError,
  restrictVendorActivation,
  restoreVendorActivation,
  type VerificationDetail,
} from '../lib/vendor-verification-api'

import { formatDate, numberValue, record, records, statusLabel, statusTone, stringValue, type JsonRecord } from '../lib/admin-format'
import { useAdminQueue, useQueueParams } from '../lib/use-admin-queue'
import { reviewForVersion, verificationReviewPrefill } from '../lib/verification-review-prefill'
import './VendorVerificationCase.css'

const adminModuleIcons: Record<string, typeof FileText> = { 'vendor-verification': Store,'marketplace-analytics': ChartNoAxesCombined, 'buyer-management': Users, 'product-compliance': ShieldCheck, disputes: Scale, enforcement: ShieldAlert, moderation: ClipboardCheck, transactions: CreditCard, settings: Settings, integrations: Activity }
const adminModuleHrefs: Record<string, string> = { 'vendor-verification': '/vendor-verification','marketplace-analytics': '/analytics', 'buyer-management': '/buyer-management', 'product-compliance': '/product-compliance', disputes: '/disputes', enforcement: '/enforcement', moderation: '/reviews', transactions: '/finance', settings: '/settings', support: '/support', integrations: '/integrations' }
const adminNavigation: PortalNavSection[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} aria-hidden="true" /> }] },
  { label: 'User Management', items: [
    { label: 'Vendor Users', href: '/vendor-users', icon: <ContactRound size={18} aria-hidden="true" /> },
    { label: 'Buyer Users', href: '/buyer-users', icon: <ContactRound size={18} aria-hidden="true" /> },
  ] },
  ...[['Marketplace', [['Marketplace Analytics', 'marketplace-analytics']]], ['Compliance & quality', [['Vendor Verification', 'vendor-verification'],['Product Compliance Queue', 'product-compliance'], ['Disputes & Appeals', 'disputes'], ['Enforcement', 'enforcement'], ['Review Moderation', 'moderation'], ['Support Requests', 'support']]], ['Platform', [['Platform Finance', 'transactions'], ['Platform Settings', 'settings'], ['Platform Monitoring', 'integrations']]]].map(([label, entries]) => ({ label: label as string, items: (entries as string[][]).map(([label = '', key = '']) => ({ label, href: adminModuleHrefs[key] ?? `/preview/${key}`, icon: (() => { const Icon = adminModuleIcons[key] ?? FileText; return <Icon size={18} aria-hidden="true" /> })() })) })),
  { label: 'Tracking', items: [{ label: 'Audit Log', href: '/audit', icon: <History size={16} aria-hidden="true" /> }] },
]

function adminDate(): string {
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'full', timeZone: 'Asia/Manila' }).format(new Date())
}

export function LoadingState() {
  return <AsyncLoading label="Loading workspace…" framed />
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <RequestErrorState message={message} onRetry={onRetry} />
}

export function AdminShell({ activeHref, children, headerNotice }: { activeHref: string; children: ReactNode; headerNotice?: ReactNode }) {
  const navigate = useNavigate()
  const basePath = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'
  const counts = useContext(AdminNavigationCounts)
  const sections = adminNavigation.map(section => ({ ...section, items: section.items.map(item => ({ ...item, updateCount: counts?.[item.href] ?? 0, updateCountLabel: 'pending item' })) }))
  return <PortalShell headerNotice={headerNotice} apiBasePath={basePath} onNavigate={navigate} notificationUnreadCount={counts?.['/notifications'] ?? 0} headerActions={<Link className="inline-flex min-h-11 items-center text-sm font-semibold" to="/workspace">Account settings</Link>} homeHref="/dashboard" portalLabel="ADMIN PORTAL" pageTitle={activeHref === '/dashboard' ? 'Dashboard' : activeHref === '/notifications' ? 'Notifications' : activeHref === '/workspace' ? 'Settings' : activeHref === '/audit' ? 'Audit tracking' : adminNavigation.flatMap(section => section.items).find(item => item.href === activeHref)?.label ?? 'Vendor Verification'} dateLabel={adminDate()} sections={sections} activeHref={activeHref} accountLabel="Admin review team" accountStatus="Audited access"><PortalPagePatterns.Provider value><div className="admin-page text-sm">{children}</div></PortalPagePatterns.Provider></PortalShell>
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: ReactNode; compact?: boolean }) {
  return <SharedPageHeader eyebrow={eyebrow} title={title} description={description} actions={actions} />
}

const verificationTabs = ['PENDING_VERIFICATION', 'CHANGES_REQUIRED', 'REJECTED', 'APPROVED', 'EXPIRED']
const blankVerificationFilters = { regionCode: '', submittedFrom: '', submittedTo: '', sort: 'submitted_desc', setupStatus: '', activation: '', discoverability: '', blocker: '', ageDays: '', expiryDays: '' }

/** A day-count filter that applies on blur or Enter, so typing a number does not reload the queue on every keystroke. */
function DaysFilter({ label, value, onCommit }: { label: string; value: string; onCommit: (value: string) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])
  const commit = () => { const next = draft.trim(); if (next !== value) onCommit(next) }
  return <input type="number" min={1} max={365} inputMode="numeric" aria-label={label} placeholder="Any" className="min-h-11 w-full rounded-control border border-border-default bg-surface-primary px-3 text-sm text-text-strong" value={draft} onChange={event => setDraft(event.target.value)} onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') commit() }} />
}

export function AdminVendorVerificationQueuePage() {
  const { params, page, range, change: patchParams, setPage, context } = useQueueParams(ALL_DATES)
  const filters = { ...blankVerificationFilters, status: verificationTabs.includes(params.get('status') ?? '') ? params.get('status')! : 'PENDING_VERIFICATION',
    submittedFrom: range.from, submittedTo: range.to, regionCode: params.get('region') ?? '', sort: params.get('sort') ?? 'submitted_desc', setupStatus: params.get('setup') ?? '', activation: params.get('activation') ?? '', discoverability: params.get('discovery') ?? '', blocker: params.get('blocker') ?? '', ageDays: params.get('age') ?? '', expiryDays: params.get('expiry') ?? '' }
  const change = (patch: Partial<typeof filters>) => {
    const names: Record<string, string> = { submittedFrom: 'from', submittedTo: 'to', regionCode: 'region', setupStatus: 'setup', discoverability: 'discovery', ageDays: 'age', expiryDays: 'expiry' }
    patchParams(Object.fromEntries(Object.entries(patch).map(([key, value]) => [names[key] ?? key, value])))
  }
  const queue = useAdminQueue(`verification:${JSON.stringify(filters)}:${page}`, () => listVendorVerificationQueue({
    status: filters.status, ...(filters.regionCode ? { regionCode: filters.regionCode } : {}), ...(range.from ? { submittedFrom: parseDate(range.from) } : {}), ...(range.to ? { submittedTo: parseDate(range.to) } : {}),
    ...(filters.setupStatus ? { setupStatus: filters.setupStatus as never } : {}), ...(filters.activation ? { activation: filters.activation as never } : {}), ...(filters.discoverability ? { discoverability: filters.discoverability as never } : {}),
    ...(filters.blocker ? { blocker: filters.blocker as never } : {}), ...(filters.ageDays ? { ageDays: Number(filters.ageDays) } : {}), ...(filters.expiryDays ? { expiryDays: Number(filters.expiryDays) } : {}), sort: filters.sort as never, page,
  }))
  const items = queue.data?.items ?? []
  const meta = queue.data?.meta ?? {}
  const counts = useQueueStatusCounts(meta.status_counts, Boolean(queue.error))
  const total = typeof meta.total === 'number' ? meta.total : null
  const clearSubmissionDates = () => patchParams(dateRangePatch(ALL_DATES))
  const reset = () => patchParams({ region: '', sort: '', setup: '', activation: '', discovery: '', blocker: '', age: '', expiry: '', ...dateRangePatch(ALL_DATES) })
  const href = (id: string) => `/vendor-verification/${id}${context}`
  const identity = (item: AdminVendorVerificationQueueItem) => <div className="grid gap-1"><Link className="inline-flex min-h-11 items-center font-semibold text-text-action hover:underline" to={href(item.id)}>{item.storeName}</Link><p className="text-xs text-text-secondary">{item.registeredName ?? 'Registered name pending'}</p><p className="text-xs text-text-secondary">{[item.regionName, item.province, item.cityMunicipality].filter(Boolean).join(' · ') || 'Address not recorded'}</p></div>
  const columns: RecordColumn<AdminVendorVerificationQueueItem>[] = [
    { key: 'store', header: 'Store · location', cell: identity },
    { key: 'verification', header: 'Verification', cell: item => <div className="grid justify-items-start gap-2"><StatusBadge label={statusLabel(item.verificationStatus)} tone={statusTone(item.verificationStatus)} /><ProgressText progress={item.progress} /></div> },
    { key: 'setup', header: 'Setup', cell: item => statusLabel(item.setupStatus ?? 'NOT_STARTED') },
    { key: 'provider', header: 'Provider (TEST)', cell: item => statusLabel(item.providerStatus ?? 'NOT_CONNECTED') },
    { key: 'activation', header: 'Activation', cell: item => <><StatusBadge label={statusLabel(item.activationStatus ?? 'NOT_READY')} tone={statusTone(item.activationStatus ?? 'NOT_READY')} />{item.holdCode && <p className="mt-1 text-xs text-text-secondary">Hold: {statusLabel(item.holdCode)}</p>}</> },
    { key: 'discovery', header: 'Discovery', cell: item => statusLabel(item.discoverabilityStatus ?? 'NOT_DISCOVERABLE') },
    { key: 'pending', header: 'Pending requirements', cell: item => <><p className="font-semibold tabular-nums">{item.pendingRequirements ?? 0} requirement(s)</p><p className="mt-1 text-xs text-text-secondary">{item.oldestPendingAt ? `Oldest ${formatDate(item.oldestPendingAt)}` : `Submitted ${formatDate(item.submittedAt)}`}</p></> },
    { key: 'action', header: 'Action', cell: item => <Link className="inline-flex min-h-11 items-center font-semibold text-text-action" to={href(item.id)}>Review</Link> },
  ]
  const filterSelect = 'min-h-11 rounded-control border border-border-default bg-surface-primary px-3 font-normal'
  return <AdminShell activeHref="/vendor-verification"><div className="mp-queue-workspace">
    <PageHeader eyebrow="Compliance & quality" title="Vendor Verification" description="Review business requirements and evidence. Verification, setup and activation retain their separate checks." actions={<Button variant="secondary" disabled={queue.loading} onClick={() => void queue.retry()}><RefreshCw size={16} aria-hidden="true" />{queue.loading && queue.data ? 'Refreshing…' : 'Refresh queue'}</Button>} />

    <FilterTabs appearance="chips" label="Review status" value={filters.status} onChange={status => change({ status })} chips={verificationTabs.map(value => ({ value, label: statusLabel(value), ...(typeof counts[value] === 'number' ? { count: counts[value] as number } : {}) }))} />
    <FilterPanel compact label="Verification filters" footer={<div className="mp-filter-date"><span>Submission dates</span><DateFilter title="Submission dates" value={range} persistSelection={false} onChange={value => patchParams(dateRangePatch(value))} /></div>} actions={<Button variant="quiet" onClick={reset}>Reset filters</Button>}>
      <label>Setup<select className={filterSelect} value={filters.setupStatus} onChange={event => change({ setupStatus: event.target.value })}><option value="">Any setup state</option>{['NOT_STARTED', 'IN_PROGRESS', 'CHANGES_REQUIRED', 'COMPLETED'].map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
      <label>Activation<select className={filterSelect} value={filters.activation} onChange={event => change({ activation: event.target.value })}><option value="">Any activation state</option>{['NOT_ACTIVE', 'NOT_READY', 'READY', 'ACTIVE', 'RESTRICTED', 'SUSPENDED'].map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
      <label>Discovery<select className={filterSelect} value={filters.discoverability} onChange={event => change({ discoverability: event.target.value })}><option value="">Any discovery state</option><option value="DISCOVERABLE">Discoverable</option><option value="NOT_DISCOVERABLE">Not discoverable</option></select></label>
      <label>Activation blocker<select className={filterSelect} value={filters.blocker} onChange={event => change({ blocker: event.target.value })}><option value="">Any blocker</option>{[['MEDIA', 'Store media'], ['HOURS', 'Store hours'], ['DELIVERY', 'Delivery setup'], ['AUTHORITY', 'Authority to act'], ['TERMS', 'Agreements'], ['PROVIDER', 'Provider readiness (TEST)']].map(([value = '', text]) => <option key={value} value={value}>{text}</option>)}</select></label>
      <label>Waiting at least (days)<DaysFilter label="Waiting at least (days)" value={filters.ageDays} onCommit={ageDays => change({ ageDays })} /></label>
      <label>Document expires within (days)<DaysFilter label="Document expires within (days)" value={filters.expiryDays} onCommit={expiryDays => change({ expiryDays })} /></label>
      <label>Sort by<select className={filterSelect} value={filters.sort} onChange={event => change({ sort: event.target.value })}><option value="submitted_desc">Newest submission first</option><option value="submitted_asc">Oldest submission first</option><option value="oldest_pending">Oldest pending requirement first</option></select></label>
    </FilterPanel>
    <QueueSurface title={statusLabel(filters.status)} description="Verification, setup, TEST provider readiness, activation and discovery are separate states." count={total} shown={items.length} loaded={Boolean(queue.data)} busy={queue.loading} error={queue.error && <ErrorState message={queue.error} onRetry={queue.retry} />} emptyTitle={page > 1 ? 'No cases on this page.' : 'No cases match this view.'} emptyDescription="No Vendor cases match the selected status and filters. Choose another status or adjust the submission dates." emptyAction={page > 1 ? <Button variant="secondary" onClick={() => setPage(1)}>Return to first page</Button> : (range.from || range.to) ? <Button variant="secondary" onClick={clearSubmissionDates}>Clear submission dates</Button> : undefined}
      footer={queue.data && (page > 1 || numberValue(meta.last_page, 1) > 1) && <Pagination page={page} lastPage={numberValue(meta.last_page, 1)} total={total ?? 0} busy={queue.loading} onChange={setPage} />}>
      <ResponsiveRecordList compact tableClassName="mp-queue-record-table" caption="Vendor verification cases" rows={items} columns={columns} rowKey={item => item.id} cardTitle={identity} />
    </QueueSurface>
  </div></AdminShell>
}

function ProgressText({ progress }: { progress: { [key: string]: unknown } }) {
  const complete = numberValue(progress.complete)
  const total = numberValue(progress.total)
  return <div><p className="font-semibold">{complete}/{total} required</p><div className="mt-2 h-2 w-32 overflow-hidden rounded-pill bg-brand-orange-100"><div className="h-full bg-brand-orange-600" style={{ width: `${total > 0 ? (complete / total) * 100 : 0}%` }} /></div></div>
}

export function AdminVendorVerificationDetailPage() {
  const { organizationId = '' } = useParams()
  return <VendorVerificationCase key={organizationId} organizationId={organizationId} />
}

function VendorVerificationCase({ organizationId }: { organizationId: string }) {
  const [params] = useSearchParams()
  const back = `/vendor-verification${params.size ? `?${params.toString()}` : ''}`
  const navigate = useNavigate()
  const [detail, setDetail] = useState<VerificationDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedKey, setSelectedKey] = useState('')
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const focusReview = useRef(false)
  const [decision, setDecision] = useState('APPROVED')
  const [reason, setReason] = useState('')
  const [documentNumberDraft, setDocumentNumber] = useState<string>()
  const [issueDateDraft, setIssueDate] = useState<string>()
  const [expirationKindDraft, setExpirationKind] = useState<string>()
  const [expirationDateDraft, setExpirationDate] = useState<string>()
  const [evidenceSourceDraft, setEvidenceSource] = useState<string>()
  const [authorityEvidence, setAuthorityEvidence] = useState('')
  const [authorityScopes, setAuthorityScopes] = useState<string[]>([])
  const [verifiedVatCategory, setVerifiedVatCategory] = useState('')
  const [remarks, setRemarks] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [restrictionMessage, setRestrictionMessage] = useState<typeof message>(null)
  const [restrictionReason, setRestrictionReason] = useState('')

  const load = useCallback(async () => {
    if (!organizationId) return
    setLoading(true); setError(null)
    try { const result = await getVendorVerificationCase(organizationId); setDetail(result) } catch (cause) { setError(await readableVerificationError(cause)) } finally { setLoading(false) }
  }, [organizationId])

  useEffect(() => { void load() }, [load])
  const steps = detail ? records(record(detail.sections).STORE_VERIFICATION).filter(step => step.status !== 'NOT_APPLICABLE' && step.level !== 'OPTIONAL' && step.key !== 'commission_terms') : []
  const documents = detail ? records(detail.documents) : []
  const reviews = detail ? records(detail.reviews) : []
  const authorityReviews = detail ? records(detail.authority_reviews ?? detail.authorityReviews) : []
  const organization = record(detail?.organization)
  const businessType = stringValue(organization.business_type ?? organization.businessType)
  const checklist = verificationChecklist(steps.map(step => ({ key: stringValue(step.key), label: stringValue(step.label, stringValue(step.key)), level: stringValue(step.level), status: stringValue(step.status), reason: stringValue(step.reason) })), { separateAuthority: true })
    .map(item => ({
      ...item,
      label: item.key === 'business_registration' ? businessRegistrationLabel(businessType) : item.key === 'lgu_permit' ? businessPermitLabel : item.label,
      status: item.requirements.every(requirement => requirement.status === 'APPROVED') ? 'APPROVED' : item.status,
    }))
  const pendingPrerequisites = checklist.filter(item => item.key !== 'business_information_group' && item.status !== 'APPROVED')
  // Open on the first requirement that can be decided now; Business information comes last.
  const selectedItem = checklist.find(item => item.key === selectedKey) ?? pendingPrerequisites[0] ?? checklist[0]
  const selectedSteps = selectedItem?.requirements.map(requirement => steps.find(step => stringValue(step.key) === requirement.key)).filter((step): step is JsonRecord => Boolean(step)) ?? []
  const selectedStep = selectedSteps[0]
  const selectedDocuments = selectedSteps.flatMap(step => documents.filter(document => (document.requirement_key ?? document.requirementKey) === step.key))
  const prefill = verificationReviewPrefill(selectedDocuments[0], reviews)
  const documentNumber = documentNumberDraft ?? prefill.documentNumber
  const evidenceSource = evidenceSourceDraft ?? prefill.evidenceSource
  const issueDate = issueDateDraft ?? prefill.issueDate
  const expiration = prefill.expiration(issueDate)
  const expirationKind = expirationKindDraft ?? expiration.kind
  const expirationDate = expirationDateDraft ?? expiration.date
  const representative = record(detail?.representative)
  const registrationReference = authorityEvidence || stringValue(representative.authority_evidence_version_id ?? representative.authorityEvidenceVersionId)
  if (selectedItem?.key === 'authority_to_act' && registrationReference) {
    const registration = documents.find(document =>
      (document.requirement_key ?? document.requirementKey) === 'business_registration' &&
      (document.version_id ?? document.versionId) === registrationReference)
    if (registration) selectedDocuments.push(registration)
  }
  const readiness = record(detail?.readiness)

  const activeKey = selectedItem?.key
  useEffect(() => {
    if (activeKey && activeKey !== selectedKey) setSelectedKey(activeKey)
    if (focusReview.current) {
      focusReview.current = false
      reviewHeading.current?.focus()
    }
  }, [activeKey, selectedKey])

  function selectRequirement(item: ReviewItem) {
    if (item.key === activeKey) {
      reviewHeading.current?.focus()
      return
    }
    focusReview.current = true
    setSelectedKey(item.key)
    setMessage(null)
    setDecision('APPROVED')
    setReason('')
    setDocumentNumber(undefined)
    setIssueDate(undefined)
    setExpirationKind(undefined)
    setExpirationDate(undefined)
    setEvidenceSource(undefined)
    setVerifiedVatCategory('')
    setAuthorityEvidence('')
    setAuthorityScopes([])
    setRemarks('')
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || loading) return
    if (!selectedItem || !selectedStep) { setMessage({ tone: 'error', text: 'Select a verification requirement first.' }); return }
    if (decision !== 'APPROVED' && reason.trim().length < 3) { setMessage({ tone: 'error', text: 'A reason is required for Changes Required or Reject.' }); return }
    setBusy(true); setMessage(null)
    try {
      const grouped = selectedItem.key !== stringValue(selectedStep.key)
      const requirementVersions = Object.fromEntries(selectedSteps.map(step => [stringValue(step.key), numberValue(step.lockVersion, numberValue(step.lock_version, 1))]))
      const updated = await decideVendorVerificationRequirement(organizationId, selectedItem.key, { decision: decision as import('@materyalph/api-client-ts').AdminVendorVerificationDecision['decision'], ...(grouped ? { requirementVersions } : { lockVersion: numberValue(selectedStep.lockVersion, numberValue(selectedStep.lock_version, 1)) }), reason: reason.trim() || null, verifiedDocumentNumber: documentNumber.trim() || null, verifiedIssueDate: issueDate ? parseDate(issueDate) : null, expirationKind: expirationKind as NonNullable<import('@materyalph/api-client-ts').AdminVendorVerificationDecision['expirationKind']>, verifiedExpirationDate: expirationKind === 'DATE' && expirationDate ? parseDate(expirationDate) : null, evidenceSource: evidenceSource.trim() || null, verifiedVatCategory: selectedItem.key === 'bir_cor' && verifiedVatCategory ? verifiedVatCategory as NonNullable<import('@materyalph/api-client-ts').AdminVendorVerificationDecision['verifiedVatCategory']> : null, remarks: remarks.trim() || null, ...(selectedItem.key === 'authority_to_act' ? { authorityEvidenceVersionId: authorityEvidence || null, authorityScopes: authorityScopes as NonNullable<import('@materyalph/api-client-ts').AdminVendorVerificationDecision['authorityScopes']> } : {}) }); setDetail(updated); setMessage({ tone: 'success', text: `${statusLabel(decision)} recorded for ${selectedItem.label}.` }); setReason('') } catch (cause) { setMessage({ tone: 'error', text: await readableVerificationError(cause) }) } finally { setBusy(false) }
  }

  async function changeRestriction(action: 'restrict' | 'restore') {
    if (busy || loading) return
    if (restrictionReason.trim().length < 3) { setRestrictionMessage({ tone: 'error', text: 'Enter a reason before changing activation restriction.' }); return }
    setBusy(true); setRestrictionMessage(null)
    try { if (action === 'restrict') await restrictVendorActivation(organizationId, restrictionReason.trim()); else await restoreVendorActivation(organizationId, restrictionReason.trim()); await load(); setRestrictionMessage({ tone: 'success', text: action === 'restrict' ? 'Activation restriction recorded.' : 'Activation restoration recorded.' }) } catch (cause) { setRestrictionMessage({ tone: 'error', text: await readableVerificationError(cause) }) } finally { setBusy(false) }
  }

  if (loading && !detail) return <AdminShell activeHref="/vendor-verification"><LoadingState /></AdminShell>
  if (error) return <AdminShell activeHref="/vendor-verification"><ErrorState message={error} onRetry={() => void load()} /></AdminShell>
  if (!detail) return null

  const verificationStatus = stringValue(organization.verification_status ?? organization.verificationStatus ?? organization.store_verification_status, 'PENDING_VERIFICATION')
  const activationStatus = stringValue(organization.activation_status ?? organization.activationStatus ?? organization.store_activation_status, 'NOT_READY')
  const authorityDocuments = documents.filter(doc => ['business_registration', 'authority_to_act'].includes(stringValue(doc.requirement_key ?? doc.requirementKey)))

  return <AdminShell activeHref="/vendor-verification">
    <div className="phase3-page mp-queue-workspace vendor-verification-case" aria-busy={loading}>
      <PageHeader eyebrow="Admin review case" title={stringValue(organization.store_name ?? organization.storeName, 'Vendor verification')}
        description="Compare submitted business details with the supporting documents and record a decision for each requirement."
        actions={<BackNavigation><button type="button" onClick={() => navigate(back)}>Back to queue</button></BackNavigation>} />
      <QueueSectionLinks links={[
        { href: '#verification-requirements', label: 'Requirements' },
        { href: '#review-information-title', label: 'Submitted information' },
        { href: '#decision-title', label: 'Requirement decision' },
        { href: '#restriction-title', label: 'Activation restriction' },
        { href: '#review-history-title', label: 'Decision history' },
      ]} />
      <section className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-b border-border-default pb-4" aria-label="Verification and activation status">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge label={`Verification: ${statusLabel(verificationStatus)}`} tone={statusTone(verificationStatus)} />
          <StatusBadge label={`Activation: ${statusLabel(activationStatus)}`} tone={statusTone(activationStatus)} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">{booleanValue(readiness.ready) ? 'Ready for Vendor activation' : 'Activation requirements outstanding'}</p>
          {records(readiness.blockers).slice(0, 4).map(blocker => <p className="mt-1 break-words text-xs text-text-secondary" key={`${stringValue(blocker.key)}-${stringValue(blocker.reason)}`}>{stringValue(blocker.reason, statusLabel(stringValue(blocker.key)))}</p>)}
        </div>
      </section>

      <div className="vendor-verification-layout">
        <div id="verification-requirements" className="vendor-verification-requirements min-w-0" tabIndex={-1}>
          <ChecklistPanel title="Verification requirements" items={checklist} selectedKey={activeKey} onSelect={selectRequirement} selectionDisabled={busy || loading} />
        </div>
        <ReviewInformation headingRef={reviewHeading} selectedItem={selectedItem} selectedDocuments={selectedDocuments} detail={detail} />
        <div className="mp-queue-detail-stack">
          <DecisionPanel
            authorityFields={activeKey === 'authority_to_act' ? <fieldset className="grid min-w-0 gap-3">
              <legend className="mb-2 font-semibold">Authority to Act evidence and scope</legend>
              <label className="grid min-w-0 gap-2 text-sm font-semibold">
                Evidence version
                <select className={decisionSelectClass} value={authorityEvidence} onChange={event => setAuthorityEvidence(event.target.value)}>
                  <option value="">Select reviewed evidence</option>
                  {authorityDocuments.map(doc => {
                    const versionId = stringValue(doc.version_id ?? doc.versionId)
                    const label = (doc.requirement_key ?? doc.requirementKey) === 'business_registration' ? businessRegistrationLabel(businessType) : 'Authority to Act'
                    return versionId && <option key={versionId} value={versionId}>{label} · Version {numberValue(doc.version)}</option>
                  })}
                </select>
              </label>
              <p className="text-sm text-text-secondary">Confirm the named representative, organization, capacity, signatures, and dates. Approve only the scopes supported by this evidence.</p>
              {([['TAX_DECLARATIONS', 'Tax declarations'], ['COMMISSION_AGREEMENT', 'Commission Agreement'], ['PAYMENT_CONFIGURATION', 'Payment configuration']] as const).map(([scope, label]) => <label key={scope} className="flex min-h-11 items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5 shrink-0 accent-action-primary" checked={authorityScopes.includes(scope)} onChange={event => setAuthorityScopes(event.target.checked ? [...authorityScopes, scope] : authorityScopes.filter(item => item !== scope))} />{label}
              </label>)}
            </fieldset> : undefined}
            selectedItem={selectedItem} pendingPrerequisites={pendingPrerequisites} message={message}
            decision={decision} setDecision={setDecision} reason={reason} setReason={setReason}
            documentNumber={documentNumber} setDocumentNumber={setDocumentNumber} issueDate={issueDate} setIssueDate={setIssueDate}
            expirationKind={expirationKind} setExpirationKind={setExpirationKind} expirationDate={expirationDate} setExpirationDate={setExpirationDate}
            expirationHint={expiration.hint}
            evidenceSource={evidenceSource} setEvidenceSource={setEvidenceSource} verifiedVatCategory={verifiedVatCategory} setVerifiedVatCategory={setVerifiedVatCategory}
            remarks={remarks} setRemarks={setRemarks} busy={busy || loading} onSubmit={submitDecision}
          />
          <RestrictionPanel activationStatus={activationStatus} reason={restrictionReason} setReason={setRestrictionReason} busy={busy || loading}
            message={restrictionMessage} onRestrict={() => void changeRestriction('restrict')} onRestore={() => void changeRestriction('restore')} />
        </div>
      </div>
      <ReviewHistory reviews={reviews} />
      {authorityReviews.length > 0 && <section className="border-t border-border-default pt-6">
        <h2 className="text-xl font-semibold">Authority decision history</h2>
        <div className="mt-4 grid gap-3">{authorityReviews.map(review => <p className="text-sm" key={stringValue(review.id)}>
          Representative version {numberValue(review.version)} · {statusLabel(stringValue(review.decision))} · Scopes: {stringValue(review.scope, 'None')} · {stringValue(review.reason)} · {formatDate(review.reviewed_at ?? review.reviewedAt)}
        </p>)}</div>
      </section>}
    </div>
  </AdminShell>
}

function booleanValue(value: unknown): boolean {
  return value === true
}

function DetailDatum({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><dt className="text-xs leading-5 text-text-secondary">{label}</dt><dd className="mt-0.5 break-words text-sm font-medium leading-5 text-text-strong">{value}</dd></div>
}



type ReviewItem = ReturnType<typeof verificationChecklist>[number]

type DecisionPanelProps = {
  authorityFields?: ReactNode
  selectedItem: ReviewItem | undefined
  /** Other requirements still awaiting approval; Business information is the final acceptance after them. */
  pendingPrerequisites: ReviewItem[]
  message: { tone: 'success' | 'error'; text: string } | null
  decision: string
  setDecision: (value: string) => void
  reason: string
  setReason: (value: string) => void
  documentNumber: string
  setDocumentNumber: (value: string) => void
  issueDate: string
  setIssueDate: (value: string) => void
  expirationKind: string
  setExpirationKind: (value: string) => void
  expirationDate: string
  setExpirationDate: (value: string) => void
  expirationHint: string
  evidenceSource: string
  setEvidenceSource: (value: string) => void
  verifiedVatCategory: string
  setVerifiedVatCategory: (value: string) => void
  remarks: string
  setRemarks: (value: string) => void
  busy: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function ExtractedDocumentNumber({ document }: { document: JsonRecord }) {
  const value = stringValue(document.ocr_document_number, stringValue(document.ocrDocumentNumber))
  if (!value) return null
  const type = stringValue(document.document_type ?? document.documentType)
  const key = stringValue(document.requirement_key ?? document.requirementKey)
  const label = type === 'DTI_BUSINESS_NAME_REGISTRATION' ? 'Business Name No.'
    : type === 'SEC_REGISTRATION' ? 'SEC Company Reg. No.'
      : key === 'lgu_permit' ? 'Permit No.' : 'Registration No.'
  return <div className="mt-2 rounded-control border border-border-default p-3">
    <p className="text-sm text-text-secondary">{label} from scan</p>
    <CopyableText value={value} copyLabel={`Copy ${label}`} />
  </div>
}

function ExtractedEvidenceFields({ document }: { document: JsonRecord }) {
  const fields = record(document.ocr_fields ?? document.ocrFields)
  const labels = { surname: 'Surname', first_name: 'First name', middle_name: 'Middle name', suffix: 'Suffix', id_number_last4: 'ID number ending', tin_last4: 'TIN ending', vat_category: 'VAT registration', registered_name: 'Registered name', bir_cor_reference: 'BIR certificate reference', issue_date: 'Issue date', expiration_date: 'Expiration date' }
  const values: [string, string][] = Object.entries(labels).flatMap(([key, label]) => {
    const value = stringValue(fields[key] ?? fields[key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())])
    return value ? [[label, key === 'vat_category' ? statusLabel(value) : key.endsWith('_date') ? formatDate(value) : value]] : []
  })
  if (!values.length) return null
  return <section aria-label="Read from document" className="grid gap-2 rounded-control border border-border-default p-3">
    <p className="text-sm font-semibold">Read from document</p>
    <ReviewFields fields={values} />
  </section>
}

function ReviewInformation({ headingRef, selectedItem, selectedDocuments, detail }: {
  headingRef: RefObject<HTMLHeadingElement | null>
  selectedItem?: ReviewItem | undefined
  selectedDocuments: JsonRecord[]
  detail: VerificationDetail
}) {
  const organization = record(detail.organization)
  const businessType = stringValue(organization.business_type ?? organization.businessType)
  const reviews = records(detail.reviews)
  const evidenceItems = selectedDocuments.flatMap(document => {
    const fileId = stringValue(document.file_id ?? document.fileId)
    if (!fileId) return []
    const key = stringValue(document.requirement_key ?? document.requirementKey)
    const label = ['identity_back_evidence', 'representative_identity_back'].includes(key) ? 'Government ID — Back'
      : ['identity_evidence', 'representative_identity'].includes(key) ? 'Government ID — Front / identity page'
        : key === 'business_registration' ? businessRegistrationLabel(businessType)
          : selectedItem?.label ?? statusLabel(key)
    const previousReview = reviewForVersion(document, reviews)
    return [{
      id: fileId,
      label,
      loadUrl: () => getAdminVendorEvidenceUrl(fileId),
      details: <div className="space-y-3">
        <p className="text-xs text-text-secondary">Version {numberValue(document.version) || 'unavailable'} · File safety scan: {statusLabel(stringValue(document.scan_state ?? document.scanState, 'UNAVAILABLE'))}</p>
        <ExtractedDocumentNumber document={document} />
        <ExtractedEvidenceFields document={document} />
        {previousReview && <PreviousEvidenceReview review={previousReview} />}
      </div>,
    }]
  })

  return <section className="min-w-0 mp-card mp-card-padded" aria-labelledby="review-information-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="review-information-title" tabIndex={-1} ref={headingRef} className="min-w-0 break-words text-lg font-semibold">{selectedItem?.label ?? 'Submitted information'}</h2>
      {selectedItem && <StatusBadge label={statusLabel(selectedItem.status)} tone={statusTone(selectedItem.status)} />}
    </div>
    {selectedItem && <div className="mt-4 border-t border-border-default pt-4">
      <CaseInformation detail={detail} selectedKey={selectedItem.key} />
    </div>}
    {selectedItem && selectedItem.key !== 'business_information_group' && <div className="mt-5 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Submitted evidence</h3>
      <div className="mt-3">
        {evidenceItems.length ? <PrivateEvidenceGallery key={selectedItem.key} items={evidenceItems} apiBasePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} previewSize="full" />
          : <p className="text-sm text-text-secondary">No current submitted file is available for this requirement.</p>}
      </div>
    </div>}
  </section>
}

function PreviousEvidenceReview({ review }: { review: JsonRecord }) {
  const expiration = stringValue(review.expiration_kind ?? review.expirationKind)
  return <details className="rounded-control border border-border-default px-3">
    <summary className="min-h-11 cursor-pointer py-3 font-semibold">Last decision for this version · {statusLabel(stringValue(review.decision))}</summary>
    <div className="pb-3">
      <ReviewFields fields={[
        ['Document number', stringValue(review.verified_document_number ?? review.verifiedDocumentNumber)],
        ['Issue date', formatDate(review.verified_issue_date ?? review.verifiedIssueDate)],
        ['Expiration', expiration === 'DATE' ? formatDate(review.verified_expiration_date ?? review.verifiedExpirationDate) : statusLabel(expiration)],
        ['Evidence source', stringValue(review.evidence_source ?? review.evidenceSource)],
        ['Reason', stringValue(review.reason)],
        ['Reviewer remarks', stringValue(review.remarks)],
      ]} />
    </div>
  </details>
}

const decisionSelectClass = 'min-h-12 w-full min-w-0 rounded-control border border-border-default bg-surface-primary px-3 text-base font-normal text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:bg-surface-canvas disabled:opacity-60'

function DecisionPanel(props: DecisionPanelProps) {
  const { selectedItem, decision, setDecision, reason, setReason, documentNumber, setDocumentNumber, issueDate, setIssueDate, expirationKind, setExpirationKind, expirationDate, setExpirationDate, evidenceSource, setEvidenceSource, verifiedVatCategory, setVerifiedVatCategory, remarks, setRemarks, busy, message, onSubmit } = props
  const isBusiness = selectedItem?.key === 'business_information_group'
  const pendingPrerequisites = isBusiness ? props.pendingPrerequisites : []
  const locked = pendingPrerequisites.length > 0

  return <section className="vendor-verification-decision min-w-0 mp-card mp-card-padded" aria-labelledby="decision-title">
    <div className="flex items-start gap-2">
      <BadgeCheck className="mt-0.5 shrink-0 text-text-action" size={21} aria-hidden="true" />
      <h2 id="decision-title" className="text-lg font-semibold">Record decision</h2>
    </div>
    {selectedItem ? <>
      <p className="mt-2 break-words text-sm font-medium text-text-secondary">{selectedItem.label}</p>
      {selectedItem.reason && <p className="mt-2 break-words text-sm text-text-secondary">{selectedItem.reason}</p>}
      {locked && <div id="decision-locked" className="mt-4 rounded-control border border-border-default bg-surface-canvas p-3 text-sm">
        <p className="flex items-center gap-2 font-semibold"><Lock size={16} className="shrink-0" aria-hidden="true" />Final acceptance</p>
        <p className="mt-1 text-text-secondary">Business information is decided after every other requirement is approved.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-text-secondary">{pendingPrerequisites.map(item => <li key={item.key}>{item.label} — {statusLabel(item.status)}</li>)}</ul>
      </div>}
      <form className="mt-4 border-t border-border-default pt-4" onSubmit={onSubmit}>
        <fieldset className="grid min-w-0 gap-5" disabled={locked || busy} aria-describedby={locked ? 'decision-locked' : undefined}>
          {!isBusiness && <div className="min-w-0">
            <h3 className="text-base font-semibold">Verification details</h3>
            <p className="mt-1 text-sm text-text-secondary">Confirm prefilled values against the submitted evidence.</p>
            <div className="vendor-verification-fields mt-3">
              <Field label="Verified document number" name="verified_document_number" value={documentNumber} onChange={event => setDocumentNumber(event.target.value)} />
              <Field label="Evidence source" name="evidence_source" value={evidenceSource} onChange={event => setEvidenceSource(event.target.value)} />
              <Field label="Issue date" name="verified_issue_date" type="date" value={issueDate} onChange={event => setIssueDate(event.target.value)} />
              <label className="grid min-w-0 gap-2 text-sm font-semibold">
                Expiration
                <select className={decisionSelectClass} aria-describedby="expiration-review-hint" value={expirationKind} onChange={event => setExpirationKind(event.target.value)}>
                  <option value="UNVERIFIED">Not verified</option>
                  <option value="DATE">Has expiration date</option>
                  <option value="NO_EXPIRATION">No expiration</option>
                </select>
              </label>
              {expirationKind === 'DATE' && <Field label="Expiration date" name="verified_expiration_date" type="date" value={expirationDate} onChange={event => setExpirationDate(event.target.value)} />}
              <p id="expiration-review-hint" className="col-span-full text-sm text-text-secondary">{props.expirationHint}</p>
              {selectedItem.key === 'bir_cor' && <label className="col-span-full grid min-w-0 gap-2 text-sm font-semibold">
                VAT category verified by Admin
                <select className={decisionSelectClass} value={verifiedVatCategory} onChange={event => setVerifiedVatCategory(event.target.value)}>
                  <option value="">Not verified</option>
                  <option value="VAT">VAT</option>
                  <option value="NON_VAT">Non-VAT</option>
                  <option value="VAT_ZERO">VAT zero-rated</option>
                  <option value="VAT_EXEMPT">VAT exempt</option>
                </select>
              </label>}
            </div>
          </div>}
          {props.authorityFields}
          <div className="grid min-w-0 gap-3">
            <label className="grid min-w-0 gap-2 text-sm font-semibold">
              Decision
              <select className={decisionSelectClass} value={decision} onChange={event => setDecision(event.target.value)}>
                <option value="APPROVED">Approve</option>
                <option value="CHANGES_REQUIRED">Request correction</option>
                <option value="REJECTED">Reject</option>
              </select>
            </label>
            <TextArea label="Reason" placeholder={decision === 'APPROVED' ? 'Optional approval note' : 'Explain the correction or rejection.'}
              value={reason} onChange={event => setReason(event.target.value)} required={decision !== 'APPROVED'} />
            <TextArea label="Reviewer remarks" value={remarks} onChange={event => setRemarks(event.target.value)} />
          </div>
          {message && <StatusMessage tone={message.tone}>{message.text}</StatusMessage>}
          <Button type="submit" className="w-fit max-w-full whitespace-normal text-left">{busy ? 'Recording…' : 'Record requirement decision'} <Check size={16} className="shrink-0" aria-hidden="true" /></Button>
        </fieldset>
      </form>
    </> : <p className="mt-3 text-sm text-text-secondary">Select a verification requirement to record a decision.</p>}
  </section>
}

function ReviewFields({ fields }: { fields: [string, string][] }) {
  const submitted = fields.filter(([, value]) => value && value !== 'Not recorded')
  if (!submitted.length) return <p className="text-sm text-text-secondary">No submitted values are available.</p>
  return <dl className="vendor-verification-data">{submitted.map(([label, value]) => <DetailDatum key={label} label={label} value={value} />)}</dl>
}

function formattedAddress(address: JsonRecord): string {
  return stringValue(address.formatted_address ?? address.formattedAddress) ||
    [address.unit, address.street, address.barangay, address.city_municipality ?? address.cityMunicipality, address.province, address.postal_code ?? address.postalCode].map(value => stringValue(value)).filter(Boolean).join(', ')
}

function RegisteredBusinessAddress({ address }: { address: JsonRecord }) {
  const latitude = numberValue(address.latitude, NaN)
  const longitude = numberValue(address.longitude, NaN)
  const hasPin = Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
  return <section className="space-y-3 border-t border-border-default pt-4" aria-labelledby="registered-business-address-title">
    <h3 id="registered-business-address-title" className="text-base font-semibold">Registered business address</h3>
    <p className="break-words text-sm">{formattedAddress(address) || 'No registered business address was submitted.'}</p>
    {hasPin ? <>
      <LocationPinMap latitude={latitude} longitude={longitude} browserKey={import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim()}
        label="Registered business address map" className="h-64 sm:h-80"
        instructions="The pin marks the location submitted by the Vendor."
        unavailableMessage="The map is unavailable. You can still review the submitted address and coordinates." />
      <ReviewFields fields={[[ 'Latitude', String(latitude) ], [ 'Longitude', String(longitude) ]]} />
    </> : <p className="text-sm text-text-secondary">No map pin was submitted for this address.</p>}
  </section>
}

function CaseInformation({ detail, selectedKey }: { detail: VerificationDetail; selectedKey: string }) {
  const organization = record(detail.organization)
  const identity = record(detail.legal_identity ?? detail.legalIdentity)
  const representative = record(detail.representative)
  const address = record(detail.address)
  const classification = record(detail.classification)
  const tax = record(detail.tax_profile ?? detail.taxProfile)
  const privacyStep = records(record(detail.sections).STORE_VERIFICATION).find(step => step.key === 'privacy_acknowledgement')
  const fullName = [identity.first_name ?? identity.firstName, identity.middle_name ?? identity.middleName, identity.surname, identity.suffix].map(value => stringValue(value)).filter(Boolean).join(' ')
  const companyName = stringValue(identity.company_registered_name ?? identity.companyRegisteredName)
  const registeredName = stringValue(organization.registered_name ?? organization.registeredName ?? organization.legal_name ?? organization.legalName)
  const companyRegisteredName = (identity.company_required ?? identity.companyRequired) === false ? '' : companyName
  const businessType = statusLabel(stringValue(organization.business_type ?? organization.businessType))
  const customLabels = classification.custom_labels ?? classification.customLabels
  const supplierCategories = Array.isArray(customLabels) ? customLabels.filter(value => typeof value === 'string').join(', ') : ''
  const taxFields: [string, string][] = [
    ['TIN ending', stringValue(tax.tin_last4 ?? tax.tinLast4)],
    ['Declared VAT category', statusLabel(stringValue(tax.vat_category ?? tax.vatCategory))],
    ['Verified VAT category', statusLabel(stringValue(tax.vat_verified_category ?? tax.vatVerifiedCategory))],
    ['BIR COR reference', stringValue(tax.bir_cor_reference ?? tax.birCorReference)],
  ]
  const representativeFields: [string, string][] = [
    ['Representative full legal name', stringValue(representative.full_name ?? representative.fullName)],
    ['Position / title', stringValue(representative.position)],
    ['Relationship to the business', statusLabel(stringValue(representative.relationship))],
    ['Other relationship', stringValue(representative.relationship_other ?? representative.relationshipOther)],
  ]

  if (selectedKey === 'business_information_group') return <div className="space-y-4">
    <div className="space-y-3">
      <h3 className="text-base font-semibold">Business identity</h3>
      <ReviewFields fields={[
        ['Business type', businessType],
        ['Registered business / legal name', registeredName],
        ['Public store name', stringValue(organization.store_name ?? organization.storeName)],
        ['Date established', formatDate(organization.date_established ?? organization.dateEstablished)],
        ['Registered individual', fullName],
        ['Company registered name', companyRegisteredName !== registeredName ? companyRegisteredName : ''],
      ]} />
    </div>
    <RegisteredBusinessAddress address={address} />
    <div className="space-y-3 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Store contact information</h3>
      <ReviewFields fields={[
        ['Store email', stringValue(organization.store_email ?? organization.storeEmail)],
        ['Store phone', stringValue(organization.store_phone ?? organization.storePhone)],
      ]} />
    </div>
    {Boolean(representativeFields[0]?.[1]) && <div className="space-y-3 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Authorized representative</h3>
      <ReviewFields fields={representativeFields} />
    </div>}
    <div className="space-y-3 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Supplier classification</h3>
      <ReviewFields fields={[
        ['Supplier type', statusLabel(stringValue(classification.supplier_type ?? classification.supplierType))],
        ['Supplier niches', Array.isArray(classification.niches) ? classification.niches.filter(value => typeof value === 'string').join(', ') : ''],
        ['Other supplier category', supplierCategories || stringValue(classification.custom_label ?? classification.customLabel)],
      ]} />
    </div>
    <div className="space-y-3 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Tax information</h3>
      <ReviewFields fields={[
        ...taxFields,
        ['Tax entity class', statusLabel(stringValue(tax.entity_class ?? tax.entityClass))],
        ['Tax registration category', statusLabel(stringValue(tax.registration_category ?? tax.registrationCategory))],
        ['Taxpayer key ending', stringValue(tax.taxpayer_key_last4 ?? tax.taxpayerKeyLast4)],
      ]} />
    </div>
    {privacyStep && <div className="space-y-3 border-t border-border-default pt-4">
      <h3 className="text-base font-semibold">Privacy notice</h3>
      <ReviewFields fields={[[ 'Privacy acknowledgement', statusLabel(stringValue(privacyStep.status)) ]]} />
    </div>}
  </div>

  const fields: [string, string][] = selectedKey === 'legal_identity_id' ? [
    ['Full legal name', fullName],
    ['Government ID type', statusLabel(stringValue(identity.id_type ?? identity.idType))],
    ['ID number ending', stringValue(identity.id_number_last4 ?? identity.idNumberLast4)],
  ] : selectedKey === 'representative_id' ? [
    ...representativeFields,
    ['Government ID type', statusLabel(stringValue(representative.id_type ?? representative.idType))],
    ['ID number ending', stringValue(representative.id_number_last4 ?? representative.idNumberLast4)],
  ] : selectedKey === 'authority_to_act' ? [
    ...representativeFields,
    ['Representative email', stringValue(representative.email)],
    ['Representative phone', stringValue(representative.phone)],
    ['Authority evidence source', statusLabel(stringValue(representative.authority_evidence_source ?? representative.authorityEvidenceSource))],
    ['Authority document type', statusLabel(stringValue(representative.authority_document_type ?? representative.authorityDocumentType))],
    ['Authority document date', formatDate(representative.authority_document_date ?? representative.authorityDocumentDate)],
    ['Representative version', String(numberValue(representative.version) || '')],
  ] : selectedKey === 'bir_cor' ? [
    ['Registered business name', registeredName],
    ...taxFields,
  ] : selectedKey === 'lgu_permit' ? [
    ['Registered business name', registeredName],
    ['Registered business address', formattedAddress(address)],
  ] : [
    ['Registered business name', registeredName],
    ['Business type', businessType],
  ]
  return <div className="space-y-3">
    <h3 className="text-base font-semibold">Submitted information</h3>
    <ReviewFields fields={fields} />
  </div>
}

function RestrictionPanel({ activationStatus, reason, setReason, busy, message, onRestrict, onRestore }: {
  activationStatus: string
  reason: string
  setReason: (value: string) => void
  busy: boolean
  message: DecisionPanelProps['message']
  onRestrict: () => void
  onRestore: () => void
}) {
  return <section className="mp-card mp-card-padded min-w-0" aria-labelledby="restriction-title">
    <div className="flex items-start gap-2">
      <ShieldAlert className="mt-0.5 shrink-0 text-text-action" size={21} aria-hidden="true" />
      <h2 id="restriction-title" className="text-lg font-semibold">Activation restriction</h2>
    </div>
    <div className="mt-3 grid min-w-0 gap-3">
      <div><StatusBadge label={statusLabel(activationStatus)} tone={statusTone(activationStatus)} /></div>
      <TextArea label="Reason for restriction or restoration" value={reason} onChange={event => setReason(event.target.value)} />
      {message && <StatusMessage tone={message.tone}>{message.text}</StatusMessage>}
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} variant="secondary" onClick={onRestrict}>Restrict activation</Button>
        <Button disabled={busy} onClick={onRestore}>Restore activation</Button>
      </div>
    </div>
  </section>
}
function ReviewHistory({ reviews }: { reviews: JsonRecord[] }) {
  return <section className="border-t border-border-default pt-6" aria-labelledby="review-history-title">
    <div className="flex items-center gap-3"><FileText className="text-text-action" size={20} aria-hidden="true" /><div><h2 id="review-history-title" className="text-xl font-semibold">Immutable review history</h2><p className="mt-1 text-sm text-text-secondary">Each evidence version keeps its decision, reviewer notes, and expiration metadata.</p></div></div>
    {reviews.length === 0 ? <p className="mt-5 border-y border-border-default py-5 text-sm text-text-secondary">No requirement decisions have been recorded yet.</p> : <div className="relative mt-5 overflow-x-auto border-y border-border-default">
      <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
        <caption className="sr-only">Immutable Vendor verification decisions by requirement and evidence version</caption>
        <thead className="text-xs uppercase tracking-[0.12em] text-text-secondary"><tr><th className="px-3 py-4 font-semibold" scope="col">Requirement</th><th className="px-3 py-4 font-semibold" scope="col">Evidence version</th><th className="px-3 py-4 font-semibold" scope="col">Decision</th><th className="px-3 py-4 font-semibold" scope="col">Reason</th><th className="px-3 py-4 font-semibold" scope="col">Evidence source</th><th className="px-3 py-4 font-semibold" scope="col">Reviewer</th><th className="px-3 py-4 font-semibold" scope="col">Expiry</th><th className="px-3 py-4 font-semibold" scope="col">Reviewed</th></tr></thead>
        <tbody className="divide-y divide-border-default">{reviews.map((review) => {
          const version = numberValue(review.version, 0)
          const expiration = stringValue(review.expirationKind, stringValue(review.expiration_kind, 'UNVERIFIED'))
          return <tr key={stringValue(review.id, `${stringValue(review.businessDocumentVersionId, stringValue(review.business_document_version_id))}-${stringValue(review.reviewedAt, stringValue(review.reviewed_at))}`)}><td className="px-3 py-4 font-semibold">{statusLabel(stringValue(review.requirementKey, stringValue(review.requirement_key, 'Requirement')))}</td><td className="px-3 py-4 text-text-secondary">{version > 0 ? `Version ${version}` : 'Not recorded'}</td><td className="px-3 py-4"><StatusBadge label={statusLabel(stringValue(review.decision))} tone={statusTone(stringValue(review.decision))} /></td><td className="max-w-md px-3 py-4 text-text-secondary">{stringValue(review.reason, 'No reason recorded')}</td><td className="px-3 py-4 text-text-secondary">{stringValue(review.evidenceSource, stringValue(review.evidence_source, 'Not recorded'))}</td><td className="px-3 py-4 text-text-secondary">{stringValue(review.reviewerName, stringValue(review.reviewer_name, 'Authorized Admin'))}</td><td className="px-3 py-4 text-text-secondary">{expiration === 'DATE' ? formatDate(review.verifiedExpirationDate ?? review.verified_expiration_date) : statusLabel(expiration)}</td><td className="px-3 py-4 text-text-secondary">{formatDate(review.reviewedAt ?? review.reviewed_at)}</td></tr>
        })}</tbody>
      </table>
    </div>}
  </section>
}

