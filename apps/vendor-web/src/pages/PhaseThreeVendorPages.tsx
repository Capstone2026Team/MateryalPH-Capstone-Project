import { useVendorTutorial } from '../components/VendorTutorial'
import { BackNavigation, buttonClassName, DashboardHeader, EnforcementNoticePopup, PageHeader as SharedPageHeader, OnboardingWelcome, OnboardingHeader, PortalPagePatterns, FinanceSection, PhysicalPaymentOptions, VendorDeliveryConfiguration, VendorDeliverySetup } from '@materyalph/web-ui'
import { useParams } from 'react-router-dom'
import { AsyncLoading, DocumentScanProgress, RequestErrorState } from '@materyalph/web-ui'
import { VendorInsightsWorkspace } from './VendorDashboardInsights'
import { VendorStaffDashboard } from './VendorStaffDashboard'
import { staffDashboardCopy } from '../lib/staff-dashboard'
import { FormDialog, useAutomaticRefresh, useSerializedDraftSave, DashboardPanel, SectionWorkspace, CustomLabelInput, ChecklistPanel, verificationChecklist, checklistProgress, businessRegistrationLabel, businessPermitLabel, PrivateEvidenceButton, readWebPrivateFile, XenditConnection, StoreOperationSchedule, StoreHours, emptyStoreSchedule, storeScheduleErrors, type StoreOperatingDay } from '@materyalph/web-ui'
import {
  Activity,
  ChartNoAxesCombined,
  LineChart,
  MessageSquare,
  Star,
  ReceiptText,
  Scale,
  Truck,
  Wallet,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  ImagePlus,
  LayoutDashboard,
  LockKeyhole,
  Package,
  Pencil,
  Store,
  Users,
} from 'lucide-react'
import { type FormEvent, type ReactNode, createContext, useContext, useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import {
  AccountWorkspace, VendorTeamInvitations, VendorTeamActivity, VendorTeamMembers, useAccountVerification, type RequestAccountVerification,
  DeliveryVehicles, emptyDeliveryVehicle, ChoiceField, FieldRow, OnboardingFormSection, EmailVerificationPanel, DocumentUploadField, UploadStateIcon, formatManilaDateTime,
  Button,
  Field, FieldEvidenceMatch, FormErrors, FormEvidenceMatches,
  PortalShell,
  PortalAccountMenu,
  StatusBadge,
  StatusMessage,
  type PortalNavSection,
} from '@materyalph/web-ui'
import { QRCodeSVG } from 'qrcode.react'
import { ResponseError } from '@materyalph/api-client-ts'
import { signOut } from '../lib/auth-api'
import { watchTeamActivity } from '../lib/messaging-api'
import { vehicleDraft, vehiclePayload, vehicleErrors } from '../lib/delivery-vehicles'
import { vendorLoginDestination } from '../lib/vendor-destination'
import type { VendorOnboardingSection } from '@materyalph/api-client-ts'
import { OnboardingFlow, OnboardingStepContent } from '../components/OnboardingFlow'
import { OnboardingNavigationGuard } from '../components/OnboardingNavigationGuard'
import { CommissionTerms } from '../components/CommissionTerms'
import { statusLabel, statusTone, useOnboardingSnapshot } from '../lib/vendor-status'
import { useVendorNavigationUpdates } from '../lib/navigation-updates'
import { useSidebarScore } from '../lib/sidebar-score'
import { StoreScoreLine } from '../components/StoreScoreLine'
import { verificationSteps, setupSteps, resumeOnboardingStep, setupStepIndex } from '../lib/onboarding-steps'
import { StoreBusinessInformation, StoreLocation, StoreVacationMode } from '../components/StoreProfileSections'
import { VendorAccountDeletion } from '../components/VendorAccountDeletion'
import { getFinanceOverview, section, updatePhysicalPayments, type PhysicalPaymentSettings } from '../lib/finance-api'
import { VendorBusinessAddress } from '../components/VendorBusinessAddress'
import { governmentIdTypes, readVerificationDocument, verificationFieldMatches, verificationScanKey, type VerificationScan, type VerificationScanStatus } from '../lib/verification-document-scan'
import { businessEvidence, businessFields, evidenceReset, individualIdEvidence, representativeIdEvidence } from '../lib/verification-draft-reset'
import {
  activateVendorStore,
  connectVendorPayment,
  reconcileVendorPaymentConnection,
  completeVendorSetup,
  confirmStoreEmailVerification,
  dismissVendorWelcome,
  getVendorOnboarding,
  getVendorVerificationPrivateDraft,
  previewVendorRequirements,
  getVendorPrivateFileUrl,
  inviteVendorTeamMember, listVendorTeamInvitations, listVendorTeamActivity, getVendorTeamPerformance, changeVendorStaffDisputes,
  teamAccountsApi, listVendorTeamMembers, updateVendorTeamMember, deleteVendorTeamMember, deleteVendorTeamInvitation, changeVendorTeamMemberStatus, changeVendorTeamMemberDelegation,
  readableOnboardingError, onboardingFieldErrors,
  removeVendorMedia,
  requestStoreEmailVerification,
  saveVendorSetupDraft,
  saveVendorVerificationDraft,
  submitVendorVerification,
  uploadVendorDocument,
  uploadVendorMedia,
  type VendorOnboardingSnapshot,
} from '../lib/onboarding-api'

type JsonRecord = Record<string, ReactNode>
type OnboardingSectionKey = 'STORE_VERIFICATION' | 'STORE_SETUP'

const vendorModules: Record<string, string> = { orders: 'Orders', fulfillment: 'Fulfillment', messages: 'Messages', invoices: 'E-Invoices', notifications: 'Notifications', disputes: 'Disputes & Appeals', products: 'My Products', vehicles: 'Vehicles', wallet: 'Finance', tracking: 'Team Tracking', performance: 'Store Performance', product_analytics: 'Product Analytics', reviews: 'Ratings & Reviews', earnings: 'Earnings' }
const vendorModuleIcons = { orders: FileText, fulfillment: Truck, messages: MessageSquare, invoices: ReceiptText, disputes: Scale, products: Package, vehicles: Truck, wallet: Wallet, performance: ChartNoAxesCombined, product_analytics: LineChart, reviews: Star, earnings: CreditCard }
const vendorNavigation: PortalNavSection[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} aria-hidden="true" /> }] },
  ...[['Store Operations', ['orders', 'fulfillment', 'messages', 'invoices', 'disputes']], ['Store Management', ['products', 'vehicles', 'wallet']], ['Analytics', ['performance', 'product_analytics', 'reviews']]].map(([label, keys]) => ({ label: label as string, items: (keys as string[]).map(key => ({ label: vendorModules[key] ?? key, href: key === 'fulfillment' ? '/fulfillment' : key === 'products' ? '/products' : key === 'vehicles' ? '/vehicles' : key === 'orders' ? '/orders' : key === 'disputes' ? '/disputes' : key === 'invoices' ? '/invoices' : key === 'messages' ? '/messages' : key === 'wallet' ? '/finance' : key === 'earnings' ? '/finance/earnings' : key === 'performance' ? '/performance' : key === 'product_analytics' ? '/analytics/products' : key === 'reviews' ? '/reviews' : `/preview/${key}`, icon: (() => { const Icon = vendorModuleIcons[key as keyof typeof vendorModuleIcons]; return <Icon size={18} aria-hidden="true" /> })() })) })),
  { label: 'Vendor Team Accounts', items: [{ label: 'Team Accounts', href: '/team', icon: <Users size={16} aria-hidden="true" /> }, { label: 'Team Tracking', href: '/preview/tracking', icon: <Activity size={16} aria-hidden="true" /> }] },
  { label: 'Store Profile', items: [{ label: 'Store Profile', href: '/store-profile', icon: <Store size={16} aria-hidden="true" /> }] },
]

export function VendorPlaceholderPage() {
  const { module = '' } = useParams()
  const { snapshot, loading, error, refresh } = useOnboardingSnapshot()
  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={() => void refresh()} />
  if (!snapshot) return null
  if (module === 'tracking' && snapshot.permissions.includes('staff.manage')) return <VendorShell navigationData={snapshot} activeHref="/preview/tracking" accountLabel={stringValue(record(snapshot.organization).storeName, 'Vendor')}><VendorTeamActivity listMembers={listVendorTeamMembers} canManageManagers={snapshot.permissions.includes('managers.manage')} list={listVendorTeamActivity} performance={getVendorTeamPerformance} explainError={readableOnboardingError} watchUpdates={watchTeamActivity} /></VendorShell>
  if (record(snapshot.activation).status !== 'ACTIVE' || !vendorModules[module] || !snapshot.permissions.includes(`portal.${module}`)) return <Navigate to="/dashboard" replace />
  return <VendorShell navigationData={snapshot} activeHref={`/preview/${module}`} accountLabel={stringValue(record(snapshot.organization).storeName, 'Vendor')}><PageHeader eyebrow="Vendor Portal" title={vendorModules[module]} description="This workspace is not yet available." /><p className="mt-6 text-text-secondary">Not yet implemented</p></VendorShell>
}

function portalDate(): string {
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'full', timeZone: 'Asia/Manila' }).format(new Date())
}

function camelCaseKey(key: string): string {
  return key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

function record(value: unknown): JsonRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}

  const source = value as Record<string, unknown>
  const normalized: Record<string, unknown> = { ...source }
  Object.entries(source).forEach(([key, entry]) => {
    const camelKey = camelCaseKey(key)
    if (!(camelKey in normalized)) normalized[camelKey] = entry
  })
  return normalized as JsonRecord
}

function stringValue(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return fallback
}

function numberValue(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}



function booleanValue(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function arrayValue(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.map(record) : []
}

function sectionFor(snapshot: VendorOnboardingSnapshot, key: OnboardingSectionKey): VendorOnboardingSection {
  return snapshot.sections[key] ?? { key, label: key === 'STORE_VERIFICATION' ? 'Store Verification' : 'Store Setup', status: 'NOT_STARTED', complete: 0, total: 0, progress: { complete: 0, total: 0 }, steps: [] }
}

function dateInput(value: unknown): string {
  const raw = stringValue(value)
  return raw.length >= 10 ? raw.slice(0, 10) : raw
}

export function LoadingState({ label = 'Loading onboarding workspace…' }: { label?: string }) {
  return <AsyncLoading label={label} framed />
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <RequestErrorState message={message} onRetry={onRetry} />
}

export function PageHeader({ eyebrow, title, description, status, actions, compact }: { eyebrow: string; title: string; description: string; status?: string; actions?: ReactNode; compact?: boolean }) {
  return <SharedPageHeader eyebrow={eyebrow} title={title} description={description} actions={actions} compact={compact ?? false} status={status && <StatusBadge label={statusLabel(status)} tone={statusTone(status)} />} />
}

function DashboardChecklist({ title, section, icon, statusName, status, action }: {
  title: string
  section: VendorOnboardingSection
  icon: ReactNode
  statusName: string
  status: string
  action: ReactNode
}) {
  const steps = section.steps.filter(item => item.level !== 'OPTIONAL' && (item.progressStatus ?? item.status) !== 'NOT_APPLICABLE')
  const items = section.key === 'STORE_VERIFICATION' ? verificationChecklist(steps) : steps.map(item => ({ ...item, requirements: [item] }))
  const { complete } = checklistProgress(section)
  return <ChecklistPanel title={title} items={items} overview={{
    icon,
    status: <p className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">{statusName}: <StatusBadge label={statusLabel(status)} tone={statusTone(status)} /></p>,
    complete,
    action,
  }} />
}


export function VendorShell({ activeHref, accountLabel, accountStatus, children, navigationData, refreshError }: { refreshError?: string | null; navigationData?: VendorOnboardingSnapshot | null; activeHref: string; accountLabel: string; accountStatus?: string; children: ReactNode }) {
  const navigate = useNavigate()
  const { snapshot: shellSnapshot } = useOnboardingSnapshot(navigationData === undefined)
  const navigationSnapshot = navigationData === undefined ? shellSnapshot : navigationData
  const activationStatus = navigationSnapshot?.activation?.status
  const storeActive = activationStatus === 'ACTIVE'
  const awaitingActivation = activationStatus === 'NOT_READY' || activationStatus === 'READY'
  const isFulfillmentStaff = Boolean(navigationSnapshot?.permissions.includes('portal.fulfillment') && !navigationSnapshot?.permissions.includes('fulfillment.assign'))
  const navigationUpdates = useVendorNavigationUpdates(Boolean(navigationSnapshot) && activeHref !== '/welcome' && !activeHref.startsWith('/onboarding'))
  const accountScore = useSidebarScore(navigationSnapshot?.permissions, storeActive)
  const logoFileId = stringValue(arrayValue(record(navigationSnapshot?.setup).media).filter(item => item.kind === 'LOGO').at(-1)?.fileId)
  const [storeLogoUrl, setStoreLogoUrl] = useState<string | null>(null)
  useEffect(() => {
    let active = true
    setStoreLogoUrl(null)
    if (logoFileId) void getVendorPrivateFileUrl(logoFileId).then(result => { if (active) setStoreLogoUrl(result.url) }).catch(() => { if (active) setStoreLogoUrl(null) })
    return () => { active = false }
  }, [logoFileId])
  const navigation = vendorNavigation.map(section => ({
    ...section, items: section.items.filter(item => {
      if (!navigationSnapshot) return item.href === '/dashboard'
      if (isFulfillmentStaff && (item.href === '/orders' || item.href === '/vehicles')) return false
      if (item.href === '/store-profile') return navigationSnapshot.permissions.includes('vendor.onboarding.submit') || (navigationSnapshot.permissions.includes('vehicles.manage') && !navigationSnapshot.permissions.includes('organization.legal'))
      if (item.href === '/fulfillment') return isFulfillmentStaff
      if (item.href === '/team') return navigationSnapshot.permissions.includes('staff.manage')
      if (item.href === '/products') return navigationSnapshot.permissions.includes('portal.products')
      if (item.href === '/vehicles') return navigationSnapshot.permissions.includes('portal.vehicles')
      if (item.href === '/finance') return navigationSnapshot.permissions.includes('portal.wallet')
      if (item.href === '/finance/earnings') return navigationSnapshot.permissions.includes('portal.earnings')
      if (item.href === '/disputes') return navigationSnapshot.permissions.includes('portal.disputes')
      if (item.href === '/invoices') return navigationSnapshot.permissions.includes('portal.invoices')
      if (item.href === '/performance') return navigationSnapshot.permissions.includes('scores.view_store')
      // Product Analytics uses the existing product-management grant; the API enforces it again.
      if (item.href === '/analytics/products') return navigationSnapshot.permissions.includes('catalog.manage')
      if (item.href === '/reviews') return navigationSnapshot.permissions.includes('portal.reviews')
      if (item.href.startsWith('/preview/')) return navigationSnapshot.permissions.includes(`portal.${item.href.split('/').at(-1)}`)
      return true
    }).map(item => ({
      ...(item.href === '/orders' ? { updateCountLabel: 'active order' } : {}),
      ...(item.href === '/messages' ? { updateCountLabel: 'unread message' } : {}),
      ...(item.href === '/disputes' ? { updateCountLabel: 'active dispute' } : {}),
      ...(item.href === '/fulfillment' ? { updateCountLabel: 'pending fulfillment order' } : {}),
      ...(item.href === '/invoices' ? { updateCountLabel: 'pending invoice task' } : {}),
      updateCount: ['/orders', '/messages', '/fulfillment', '/disputes', '/invoices', '/products'].includes(item.href) ? navigationUpdates?.[item.href] ?? 0 : 0,
      ...item,
      disabled: item.disabled
        || (item.href === '/store-profile' && activeHref === '/dashboard' && !storeActive)
        || (awaitingActivation && (item.href === '/orders' || item.href === '/messages'))
        || ((item.href.startsWith('/preview/') || item.href.startsWith('/finance') || item.href === '/disputes' || item.href === '/invoices' || item.href === '/performance' || item.href === '/analytics/products' || item.href === '/reviews' || item.href === '/products' || item.href === '/vehicles') && item.href !== '/preview/tracking' && !storeActive),
    })),
  })).filter(section => section.items.length > 0)
  const tutorial = useVendorTutorial(navigation, activeHref, Boolean(navigationSnapshot) && activeHref !== '/welcome' && !activeHref.startsWith('/onboarding'), navigationSnapshot?.permissions, storeActive)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  async function logout() {
    setSigningOut(true); setLogoutError(null)
    try { await signOut(); navigate('/login', { replace: true }) }
    catch (cause) { setLogoutError(await readableOnboardingError(cause)) }
    finally { setSigningOut(false) }
  }
  if (activeHref === '/welcome' || activeHref.startsWith('/onboarding')) return <div className="min-h-screen bg-surface-canvas text-text-strong">
    <OnboardingHeader
      brand={<Link to="/dashboard" className="inline-flex min-h-11 items-center text-xl font-bold">Materyal<span className="text-text-action">PH</span></Link>}
      date={portalDate()}
      help={tutorial.helpButton}
      account={<PortalAccountMenu portal="vendors" basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} onNavigate={navigate} onSignOut={logout} />}
    />
    <main id="main-content" data-vendor-guide-path={tutorial.pagePath} className="mx-auto max-w-7xl p-5 sm:p-8">{refreshError && <StatusMessage tone="error">{refreshError}</StatusMessage>}{children}</main>
  </div>
  return <PortalShell tutorialNavigationOpen={tutorial.navigationOpen} tutorialAction={tutorial.helpButton} contentLayout={activeHref === '/preview/tracking' ? 'full' : 'standard'} apiBasePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} onSignOut={logout} onNavigate={navigate} notificationUnreadCount={navigationUpdates?.['/notifications'] ?? 0} portalLabel="VENDOR PORTAL" pageTitle={activeHref === '/settings' ? 'Settings' : activeHref === '/notifications' ? 'Notifications' : activeHref === '/store-profile' ? 'Store Profile' : activeHref.includes('onboarding') ? 'Vendor Onboarding' : vendorNavigation.flatMap(section => section.items).find(item => item.href === activeHref)?.label ?? 'Dashboard'} dateLabel={portalDate()} sections={navigation} activeHref={activeHref} accountLabel={accountLabel} accountStatus={accountStatus ?? 'Vendor account'} accountAvatarUrl={storeLogoUrl} accountScore={accountScore} headerActions={<><Link className="inline-flex min-h-11 items-center px-3 text-sm font-semibold" to="/support/requests">Support</Link><Link className="inline-flex min-h-11 items-center px-3 text-sm font-semibold" to="/settings">Account</Link><Button variant="secondary" disabled={signingOut} onClick={() => void logout()}>{signingOut ? 'Signing out…' : 'Sign out'}</Button></>}>{logoutError && <StatusMessage tone="error">{logoutError}</StatusMessage>}{refreshError && navigationSnapshot && <StatusMessage tone="error">{refreshError}</StatusMessage>}<EnforcementNoticePopup basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} enabled={Boolean(navigationSnapshot) && !signingOut} /><PortalPagePatterns.Provider value><div className="vendor-page text-sm" data-vendor-guide-path={tutorial.pagePath}>{tutorial.content}{children}</div></PortalPagePatterns.Provider></PortalShell>
}

export function VendorWelcomePage() {
  const navigate = useNavigate()
  const { snapshot, loading, error, refresh } = useOnboardingSnapshot()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (snapshot && !snapshot.welcomeRequired) navigate(vendorLoginDestination(snapshot), { replace: true })
  }, [navigate, snapshot])

  async function continueOnboarding() {
    if (busy) return
    setBusy(true); setActionError(null)
    try { await dismissVendorWelcome(); navigate('/onboarding/verification', { replace: true }) } catch (cause) { setActionError(await readableOnboardingError(cause)) } finally { setBusy(false) }
  }

  if (loading && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/welcome" accountLabel="Vendor Owner"><LoadingState /></VendorShell>
  if (error && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/welcome" accountLabel="Vendor Owner"><ErrorState message={error} onRetry={() => void refresh()} /></VendorShell>
  if (!snapshot) return null

  const org = record(snapshot.organization)
  return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/welcome" accountLabel={stringValue(org.storeName, 'Vendor Owner')} accountStatus="Pending onboarding">
    <OnboardingWelcome
      icon={<Store size={28} aria-hidden="true" />}
      eyebrow="Welcome to MateryalPH"
      title="Let’s prepare your store for review."
      description="Complete Store Verification and Store Setup to prepare for activation. We’ll guide you through each part."
      tracks={[
        { icon: <FileCheck2 size={22} aria-hidden="true" />, title: 'Store Verification', description: 'Business identity, address, classification, tax profile, and private evidence.' },
        { icon: <Store size={22} aria-hidden="true" />, title: 'Store Setup', description: 'Public profile, fulfillment, operating hours, and a Xendit TEST connection.' },
      ]}
      error={actionError && <StatusMessage tone="error">{actionError}</StatusMessage>}
      actions={<Button disabled={busy} onClick={() => void continueOnboarding()}>{busy ? 'Saving…' : 'Continue'} <ArrowRight size={16} aria-hidden="true" /></Button>}
      note="You can complete Store Setup while Store Verification is pending. Store Activation becomes available after all required decisions are complete."
    />
  </VendorShell>
}

export function VendorDashboardPage() {
  const { snapshot, loading, error, refresh, setSnapshot } = useOnboardingSnapshot()
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useAutomaticRefresh(refresh, { enabled: !loading && !busy, intervalMs: error ? 120_000 : 30_000 })

  async function activate() {
    setBusy(true); setActionMessage(null)
    try { setSnapshot(await activateVendorStore()); setActionMessage('Activation request recorded. Discoverability remains independently gated.') } catch (cause) { setActionMessage(await readableOnboardingError(cause)) } finally { setBusy(false) }
  }

  if (loading && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/dashboard" accountLabel="Vendor Owner"><LoadingState /></VendorShell>
  if (error && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/dashboard" accountLabel="Vendor Owner"><ErrorState message={error} onRetry={() => void refresh()} /></VendorShell>
  if (!snapshot) return null
  if (snapshot.welcomeRequired) return <Navigate to="/welcome" replace />
  const org = record(snapshot.organization)
  const activation = record(snapshot.activation)
  const readiness = record(activation.readiness)
  const verificationSection = sectionFor(snapshot, 'STORE_VERIFICATION')
  const setupSection = sectionFor(snapshot, 'STORE_SETUP')
  const verificationStatus = stringValue(record(snapshot.verification).status, 'NOT_STARTED')
  const setupStatus = stringValue(record(snapshot.setup).status, 'NOT_STARTED')
  const setupProgress = checklistProgress(setupSection)
  const activationReady = booleanValue(readiness.ready)
  const verificationPrimary = !activationReady && !['APPROVED', 'SUBMITTED', 'PENDING_VERIFICATION'].includes(verificationStatus)
  const setupPrimary = !activationReady && !verificationPrimary && setupStatus !== 'COMPLETED'
  const activationLabel = activationReady ? 'Ready for activation' : statusLabel(stringValue(activation.status, 'NOT_READY'))
  const onboardingComplete = verificationStatus === 'APPROVED' && setupStatus === 'COMPLETED'
  const finalBlockers = onboardingComplete ? arrayValue(readiness.blockers) : []
  const agreementsRequired = finalBlockers.some(blocker => ['vendor_terms', 'vendor_code_of_conduct'].includes(stringValue(blocker.key)))
  const accountLabel = stringValue(org.storeName, stringValue(org.legalName, 'Vendor Owner'))
  if (!snapshot.permissions.includes('vendor.onboarding.submit')) {
    const copy = staffDashboardCopy(snapshot.permissions)
    return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/dashboard" accountLabel={accountLabel} accountStatus={activation.status === 'ACTIVE' ? 'Store Active' : 'Limited access'}><div className="grid min-w-0 gap-6">
      <SharedPageHeader eyebrow={accountLabel} title={activation.status === 'ACTIVE' ? copy.title : 'Your team dashboard'} description={activation.status === 'ACTIVE' ? copy.description : 'Your store must complete onboarding and verification before marketplace features become available.'} actions={activation.status === 'ACTIVE' && snapshot.permissions.includes('portal.fulfillment') && !snapshot.permissions.includes('fulfillment.assign') ? <Link to="/fulfillment" className="inline-flex min-h-11 items-center gap-2 rounded-control bg-action-primary px-4 text-sm font-semibold text-white hover:bg-action-primary-pressed">Open fulfillment<ArrowRight size={16} aria-hidden="true" /></Link> : undefined} />
      {activation.status === 'ACTIVE' && <VendorStaffDashboard permissions={snapshot.permissions} />}
    </div></VendorShell>
  }
  if (activation.status === 'ACTIVE') return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/dashboard" accountLabel={accountLabel} accountStatus="Store Active">
    <VendorInsightsWorkspace storeName={accountLabel} canViewRecentActivity={snapshot.permissions.includes('staff.manage')} canViewProductAnalytics={Array.isArray(snapshot?.permissions) && snapshot.permissions.includes('catalog.manage')} overviewAside={
      <DashboardPanel density="compact" title="Marketplace readiness">
        <dl className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 text-xs leading-4">
          <dt className="text-text-secondary">Store activation</dt>
          <dd className="inline-flex items-center justify-end gap-1.5 font-semibold text-success-strong"><CheckCircle2 size={14} aria-hidden="true" />Active</dd>
          <dt className="text-text-secondary">Marketplace discoverability</dt>
          <dd className="max-w-32 text-right font-semibold text-text-strong">{statusLabel(stringValue(activation.marketplaceDiscoverabilityStatus, 'NO_ACTIVE_LISTINGS'))}</dd>
        </dl>
        <p className="mt-2 border-t border-border-default pt-2 text-xs leading-4 text-text-secondary">Discovery needs eligible listings.</p>
      </DashboardPanel>
    } />
  </VendorShell>

  return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/dashboard" accountLabel={accountLabel} accountStatus={activationReady ? activationLabel : `${activationLabel} activation`}>
    <div className="phase3-page space-y-6">
      <DashboardHeader eyebrow="Limited-Access Vendor Dashboard" description={activationReady ? 'Your store meets activation requirements. Request activation to open marketplace features.' : onboardingComplete ? 'Your Store Verification is approved and Store Setup is complete. Finish the remaining activation requirements below.' : 'Review and complete the requirements for Store Activation below.'} status={<StatusBadge label={activationLabel} tone={activationReady ? 'success' : 'warning'} />} />
      {actionMessage && <StatusMessage tone={actionMessage.includes('recorded') ? 'success' : 'error'}>{actionMessage}</StatusMessage>}
      {activationReady && <Button className="w-fit" disabled={busy} onClick={() => void activate()}>{busy ? 'Recording…' : 'Request Store Activation'} <ArrowRight size={16} aria-hidden="true" /></Button>}
      {!activationReady && finalBlockers.length > 0 && <section aria-label="Final activation steps"><StatusMessage><h2 className="font-semibold">Finish store activation</h2><ul className="mt-2 list-disc space-y-1 pl-5">{finalBlockers.map((blocker, index) => <li key={`${stringValue(blocker.key)}-${index}`}>{stringValue(blocker.reason)}</li>)}</ul>{agreementsRequired && <Link to="/settings#Agreements" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-control border border-border-default bg-surface-primary px-4 font-semibold text-text-strong hover:bg-surface-canvas">Review required agreements<ArrowRight size={16} aria-hidden="true" /></Link>}</StatusMessage></section>}
      <div className="grid items-start grid-cols-[repeat(auto-fit,minmax(min(100%,23rem),1fr))] gap-5">
        <DashboardChecklist
          title="Store Verification"
          section={verificationSection}
          icon={<FileCheck2 size={22} />}
          statusName="Review status"
          status={verificationStatus}
          action={<Link className={buttonClassName(verificationPrimary ? 'primary' : 'secondary', 'text-left')} to="/onboarding/verification">
            <span>{verificationStatus === 'APPROVED' ? 'Review Store Verification' : 'Continue Store Verification / Review requirements'}</span>
            <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
          </Link>}
        />
        <DashboardChecklist
          title="Store Setup"
          section={setupSection}
          icon={<Store size={22} />}
          statusName="Setup status"
          status={setupStatus}
          action={<Link className={buttonClassName(setupPrimary ? 'primary' : 'secondary', 'text-left')} to="/onboarding/setup">
            <span>{setupStatus === 'COMPLETED' ? 'Review Store Setup' : setupProgress.total > 0 && setupProgress.complete === setupProgress.total ? 'Complete Store Setup' : 'Continue Store Setup'}</span>
            <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
          </Link>}
        />
      </div>
    </div>
  </VendorShell>
}

export function VendorVerificationPage() {
  return <VendorOnboardingPage initialSection="STORE_VERIFICATION" />
}

export function VendorSetupPage() {
  return <VendorOnboardingPage initialSection="STORE_SETUP" />
}

function VendorOnboardingPage({ initialSection }: { initialSection: OnboardingSectionKey }) {
  const { snapshot, loading, error, refresh, setSnapshot } = useOnboardingSnapshot()
  const activeSection = initialSection

  if (loading && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref={initialSection === 'STORE_SETUP' ? '/onboarding/setup' : '/onboarding/verification'} accountLabel="Vendor Owner"><LoadingState /></VendorShell>
  if (error && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref={initialSection === 'STORE_SETUP' ? '/onboarding/setup' : '/onboarding/verification'} accountLabel="Vendor Owner"><ErrorState message={error} onRetry={() => void refresh()} /></VendorShell>
  if (!snapshot) return null
  const org = record(snapshot.organization)
  if (!snapshot.permissions.includes('vendor.onboarding.manage')) return <Navigate to="/dashboard" replace />
  const accountLabel = stringValue(org.storeName, 'Vendor Owner')
  const activeHref = activeSection === 'STORE_SETUP' ? '/onboarding/setup' : '/onboarding/verification'
  const verificationStatus = stringValue(record(snapshot.verification).status)
  const verificationHelp = ['CHANGES_REQUIRED', 'REJECTED', 'EXPIRED'].includes(verificationStatus)
    ? 'Review the correction reasons, update the affected information or documents, and submit again for Admin review.'
    : verificationStatus === 'APPROVED' ? 'Your business verification is approved. Continue Store Setup and review any remaining activation requirements on the dashboard.'
      : 'Provide business information and private evidence for Admin review. You can save an unfinished draft and continue to Store Setup.'

  return <VendorShell refreshError={error} navigationData={snapshot} activeHref={activeHref} accountLabel={accountLabel} accountStatus="Onboarding in progress"><div className="phase3-page mx-auto max-w-[1120px] space-y-8"><header className="space-y-4">
        <BackNavigation><Link to="/dashboard">Back to dashboard</Link></BackNavigation>
        <PageHeader eyebrow="Store onboarding" title={activeSection === 'STORE_SETUP' ? 'Store Setup' : 'Store Verification'} status={stringValue(record(activeSection === 'STORE_SETUP' ? snapshot.setup : snapshot.verification).status, 'NOT_STARTED')} description={activeSection === 'STORE_SETUP' ? 'Prepare your public profile, fulfillment, Xendit TEST connection, and operating hours. You can finish these while Admin reviews your verification.' : verificationHelp} />
      </header>{activeSection === 'STORE_VERIFICATION' ? <VerificationWorkspace snapshot={snapshot} onSaved={setSnapshot} onRefresh={refresh} /> : <SetupWorkspace snapshot={snapshot} onSaved={setSnapshot} onRefresh={refresh} />}</div></VendorShell>
}

function VerificationWorkspace({ snapshot, onSaved, onRefresh }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; onRefresh: () => Promise<void> }) {
  const [reviewing, setReviewing] = useState(false)
  const status = stringValue(record(snapshot.verification).status)
  useAutomaticRefresh(onRefresh, { enabled: !reviewing && ['SUBMITTED', 'PENDING_VERIFICATION'].includes(status), intervalMs: 30_000 })
  if (record(snapshot.verification).status === 'PENDING_VERIFICATION' && !reviewing) return <section className="mx-auto max-w-2xl space-y-6 border-y border-border-default py-10 text-center"><CheckCircle2 className="mx-auto text-success-strong" size={40} aria-hidden="true" /><h2 className="text-2xl font-semibold">Business information and documentation successfully submitted.</h2><p className="text-text-secondary">Your Store Verification is awaiting Admin review. You may start Store Setup now; Store Activation remains subject to all required approvals.</p><div className="flex flex-wrap justify-center gap-4"><Link className="inline-flex min-h-11 items-center rounded-control bg-action-primary px-5 font-semibold text-white" to="/onboarding/setup">Proceed to Store Setup</Link><Button variant="secondary" onClick={() => setReviewing(true)}>Review submitted information</Button></div></section>
  return <VerificationForm key={['PENDING_VERIFICATION', 'APPROVED'].includes(stringValue(record(snapshot.verification).status)) ? 'submitted' : 'editable'} snapshot={snapshot} onSaved={onSaved} />
}

type PendingDocumentContext = {
  scanStatus?: (key: string) => VerificationScanStatus | undefined
  retryScan?: (key: string) => void
  isSaved?: (key: string) => boolean
  resetEvidence?: ReadonlySet<string>
  editing?: boolean; readOnly?: boolean; files: Record<string, File>; pending: JsonRecord[]; errors: Record<string, string>; busy: boolean; uploadingKey: string | null; select: (key: string, file: File | null) => void
}
const PendingDocuments = createContext<PendingDocumentContext>({ files: {}, pending: [], errors: {}, busy: false, uploadingKey: null, select: () => {} })

function InlineError({ name }: { name: string }) {
  const errors = useContext(FormErrors)
  return errors[name] ? <p id={`${name}-error`} role="alert" className="text-sm text-status-error">{errors[name]}</p> : null
}

function verificationErrorName(key: string): string {
  const aliases: Record<string, string> = {
    'legal_identity.individual_registered_surname': 'individual_surname', 'legal_identity.surname': 'individual_surname',
    'legal_identity.individual_registered_first_name': 'individual_first_name', 'legal_identity.first_name': 'individual_first_name',
    'legal_identity.identity_id_type': 'identity_id_type', 'legal_identity.id_type': 'identity_id_type',
    'legal_identity.identity_id_number_last4': 'identity_id_number', 'legal_identity.id_number': 'identity_id_number',
    'legal_identity.company_registered_name': 'company_registered_name', 'representative.full_name': 'representative_name',
    'representative.relationship': 'representative_relationship', 'representative.id_number_last4': 'representative_id_number',
    'store_email_verified_at': 'store_email', 'tax_profile': 'tin', 'supplier_classification': 'supplier_type',
    'privacy_acknowledgement': 'privacy_acknowledged', 'registered_name': 'legal_business_name',
  }
  return aliases[key] ?? (key.startsWith('tax_profile.') ? key.slice(12) : key.startsWith('representative.') ? key.replace('representative.', 'representative_') : key.startsWith('address.') || key.startsWith('registered_business_address.') ? 'address_payload' : key.startsWith('classification.custom') ? 'custom_labels' : key === 'classification.niches' ? 'niches' : key.startsWith('classification.') ? 'supplier_type' : key)
}

function savedPublicStoreName(snapshot: VendorOnboardingSnapshot): string {
  const profileName = record(record(snapshot.setup).profile).publicStoreName
  if (typeof profileName === 'string') return profileName
  const verificationName = record(record(snapshot.verification).formState).store_name
  return (Array.isArray(verificationName) ? stringValue(verificationName[0]).trim() : '') || stringValue(record(snapshot.organization).storeName)
}

function savedAddressPreview(formState: JsonRecord): JsonRecord {
  const preview = formState.address_map_preview
  if (!Array.isArray(preview) || typeof preview[0] !== 'string') return {}
  try { return record(JSON.parse(preview[0])) } catch { return {} }
}

function VerificationForm({ snapshot, onSaved, editing = false, registerBeforeLeave }: { registerBeforeLeave?: (save: (() => Promise<boolean>) | null) => void; editing?: boolean; snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void }) {
  const location = useLocation()
  const initialState = useRef(record(record(snapshot.verification).formState)).current
  const savedValue = (name: string, fallback = '') => Array.isArray(initialState[name]) ? String(initialState[name][0] ?? fallback) : fallback
  const org = record(snapshot.organization)
  const verification = record(snapshot.verification)
  const formState = record(verification.formState)
  const verificationSection = sectionFor(snapshot, 'STORE_VERIFICATION')
  const readOnly = verification.status === 'PENDING_VERIFICATION' || (!editing && verification.status === 'APPROVED')
  const classification = { ...record(verification.classification), supplierType: savedValue('supplier_type', stringValue(record(verification.classification).supplierType)), ...(Array.isArray(initialState.niches) ? { niches: initialState.niches } : {}), ...(Array.isArray(initialState.custom_labels) ? { customLabels: initialState.custom_labels } : {}) }
  const addressDraft = readOnly ? '' : savedValue('address_payload')
  const address = addressDraft ? record(JSON.parse(addressDraft)) : record(verification.address)
  const currentAddressDraft = readOnly ? null : formState.address_payload
  const reviewAddress = Array.isArray(currentAddressDraft) && currentAddressDraft[0] ? record(JSON.parse(String(currentAddressDraft[0]))) : address
  const addressProgress = verificationSection.steps.find(item => item.key === 'registered_business_address')
  const savedAddressToken = addressProgress?.progressStatus === 'COMPLETED' ? stringValue(reviewAddress.resolution_token) : ''
  const [resetEvidence, setResetEvidence] = useState(() => new Set<string>(Array.isArray(initialState.reset_evidence_keys) ? initialState.reset_evidence_keys.map(String) : []))
  const clearedFields = useRef(new Set<string>())
  const businessReset = businessEvidence.every(key => resetEvidence.has(key))
  const tax = !readOnly && resetEvidence.has('bir_cor') ? {} : record(verification.taxProfile)
  const legalIdentity = !readOnly && resetEvidence.has('identity_evidence') ? {} : record(verification.legalIdentity)
  const [reviewDetails, setReviewDetails] = useState(() => {
    const mode = savedValue('document_review_mode')
    if (readOnly) return true
    if (mode) return mode === 'DETAILS'
    if (businessReset) return false
    if (editing) return true
    return Boolean(org.storeName || org.storeEmailVerified || legalIdentity.surname || legalIdentity.companyRegisteredName || tax.tinLast4 ||
      ['store_name', 'individual_surname', 'company_registered_name', 'representative_name', 'tin'].some(name => savedValue(name)))
  })
  const [selectedBusinessType, setSelectedBusinessType] = useState(savedValue('business_type', stringValue(org.businessType)))
  const isSoleProprietorship = selectedBusinessType === 'SOLE_PROPRIETORSHIP'
  const [representativeRole, setRepresentativeRole] = useState(savedValue('representative_relationship', businessReset ? 'PROPRIETOR' : stringValue(record(verification.representative).relationship, 'PROPRIETOR')))
  const applicableRepresentativeRole = isSoleProprietorship ? 'PROPRIETOR' : representativeRole
  const [identityType, setIdentityType] = useState(savedValue('identity_id_type', stringValue(legalIdentity.idType)))
  const storedIdentityType = savedValue('identity_id_type', stringValue(legalIdentity.idType))
  const storedRepresentativeIdType = savedValue('representative_id_type', businessReset ? '' : stringValue(record(verification.representative).idType))
  const [representativeIdType, setRepresentativeIdType] = useState(storedRepresentativeIdType)
  const savedPrivateFields = Array.isArray(initialState.saved_private_fields) ? initialState.saved_private_fields : []
  const savedTin = savedPrivateFields.includes('tin') && !clearedFields.current.has('tin')
  const savedIdentityNumber = identityType === storedIdentityType && savedPrivateFields.includes('identity_id_number') && !clearedFields.current.has('identity_id_number')
  const savedRepresentativeNumber = representativeIdType === storedRepresentativeIdType && savedPrivateFields.includes('representative_id_number') && !clearedFields.current.has('representative_id_number')
  const restorePrivateDraft = !readOnly && savedPrivateFields.some(field => ['tin', 'identity_id_number', 'representative_id_number'].includes(String(field)))
  const [privateDraftStatus, setPrivateDraftStatus] = useState<'loading' | 'ready' | 'error'>(restorePrivateDraft ? 'loading' : 'ready')
  const [privateDraftRetry, setPrivateDraftRetry] = useState(0)
  const [preview, setPreview] = useState<JsonRecord>({})
  const [previewError, setPreviewError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const savedTaxReason = verificationSection.steps.find(item => item.key === 'tax_profile')?.reason ?? ''
  const [previewPending, setPreviewPending] = useState(false)
  const [previewRetry, setPreviewRetry] = useState(0)
  useEffect(() => {
    if (!selectedBusinessType) return
    let current = true
    setPreview({}); setPreviewError(''); setPreviewPending(true)
    void previewVendorRequirements(selectedBusinessType, applicableRepresentativeRole, identityType, representativeIdType).then(result => { if (current) setPreview(record(result)) }).catch(() => { if (current) setPreviewError('Requirements could not be refreshed. Retry before saving.') }).finally(() => { if (current) setPreviewPending(false) })
    return () => { current = false }
  }, [selectedBusinessType, applicableRepresentativeRole, identityType, representativeIdType, previewRetry])
  const [step, setStep] = useState(() => {
    const key = new URLSearchParams(location.search).get('requirement')
    const requested = verificationSteps.findIndex(item => item.requirements.includes(key ?? ''))
    return requested >= 0 ? requested : ['PENDING_VERIFICATION', 'APPROVED'].includes(stringValue(verification.status)) ? 0 : resumeOnboardingStep(verificationSteps, verificationSection)
  })
  const privacyVersion = stringValue(record(verification.privacyNotice).version)
  const savedPrivacy = useRef({ acknowledged: savedValue('privacy_acknowledged') === 'on', version: savedValue('privacy_notice_version') }).current
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(() => (savedPrivacy.acknowledged && savedPrivacy.version === privacyVersion) || booleanValue(verification.privacyAcknowledged))
  useEffect(() => {
    setPrivacyAcknowledged((savedPrivacy.acknowledged && savedPrivacy.version === privacyVersion) || booleanValue(verification.privacyAcknowledged))
    // A saved acknowledgement applies only to the notice the Vendor actually reviewed.
  }, [privacyVersion, verification.privacyAcknowledged, savedPrivacy])
  const [dirty, setDirty] = useState(false)
  const isSavedOpc = selectedBusinessType === 'ONE_PERSON_CORPORATION'
  const companyIdentityRequired = ['PARTNERSHIP', 'CORPORATION', 'ONE_PERSON_CORPORATION', 'COOPERATIVE'].includes(selectedBusinessType)
  const individualIdentityRequired = isSoleProprietorship || isSavedOpc
  const representativeRequired = companyIdentityRequired
  const [busy, setBusy] = useState(false)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)

  const [files, setFiles] = useState<Record<string, File>>({})
  const [removedFiles, setRemovedFiles] = useState<Set<string>>(new Set())
  const [scans, setScans] = useState<Record<string, VerificationScanStatus>>({})
  const scannedValues = useRef<Record<string, Record<string, string>>>({})
  const [businessResetVersion, setBusinessResetVersion] = useState(0)
  const scanRunning = useRef(false)
  const changedByVendor = useRef(new Set<string>())
  const prefillSources = useRef(new Map<string, string>(
    (Array.isArray(initialState.document_prefill_sources) ? initialState.document_prefill_sources : []).flatMap(value => {
      const [field, document] = String(value).split(':')
      return field && document ? [[field, document] as const] : []
    }),
  ))
  const latest = useRef(snapshot)
  latest.current = snapshot
  const staged = useRef<Record<string, File>>({})
  const working = useRef(false)
  const submitting = useRef(false)
  const editRevision = useRef(0)
  const failedRevision = useRef<number | null>(null)
  const [editVersion, setEditVersion] = useState(0)
  const markDirty = useCallback(() => { editRevision.current++; setEditVersion(value => value + 1); setDirty(true) }, [])
  const pendingDocuments = arrayValue(verification.pendingDocuments).filter(doc => !removedFiles.has(stringValue(doc.requirementKey)))
  const currentDocuments = arrayValue(verification.documents).filter(doc => !doc.supersededAt && (readOnly || !resetEvidence.has(stringValue(doc.requirementKey))))
  const savedPending = (key: string) => (!files[key] || staged.current[key] === files[key]) ? pendingDocuments.find(doc => doc.requirementKey === key) : undefined
  const scanKeys = selectedBusinessType ? [
    ...(individualIdentityRequired ? ['identity_evidence'] : []),
    ...(representativeRequired ? ['representative_identity'] : []),
    'business_registration', 'bir_cor', 'lgu_permit',
  ] : []
  const evidenceKeys = [
    ...scanKeys,
    ...(individualIdentityRequired && identityType !== 'PASSPORT' ? ['identity_back_evidence'] : []),
    ...(representativeRequired && representativeIdType !== 'PASSPORT' ? ['representative_identity_back'] : []),
  ]
  const candidates = new Map<string, VerificationScan>()
  for (const key of scanKeys) {
    const pending = savedPending(key)
    const idType = key === 'representative_identity' ? representativeIdType : key === 'identity_evidence' ? identityType : undefined
    const fileId = stringValue(pending?.fileId)
    if (!fileId || (idType !== undefined && !governmentIdTypes.includes(idType))) continue
    const backKey = idType && idType !== 'PASSPORT' ? (key === individualIdEvidence[0] ? individualIdEvidence[1] : representativeIdEvidence[1]) : undefined
    const canonicalType = record(key === individualIdEvidence[0] ? verification.legalIdentity : verification.representative).idType
    const acceptedBack = backKey && !files[backKey] && canonicalType === idType ? currentDocuments.find(doc => doc.requirementKey === backKey && doc.status === 'APPROVED') : undefined
    const relatedFileId = backKey ? stringValue(savedPending(backKey)?.fileId ?? acceptedBack?.fileId) : undefined
    if (backKey && !relatedFileId) continue
    candidates.set(key, { key, fileId, relatedFileId, idType, businessType: selectedBusinessType })
  }
  const currentCandidates = useRef(candidates)
  currentCandidates.current = candidates
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  const getScanStatus = (key: string) => {
    const scan = candidates.get(key)
    return scan ? scans[verificationScanKey(scan)] ?? 'queued' : undefined
  }
  const scanPassed = (key: string) => {
    if (files[key] || pendingDocuments.some(doc => doc.requirementKey === key)) return getScanStatus(key) === 'filled'
    if (key.startsWith('identity_') && identityType !== storedIdentityType) return false
    if (key.startsWith('representative_identity') && representativeIdType !== storedRepresentativeIdType) return false
    return currentDocuments.some(doc => doc.requirementKey === key && !doc.supersededAt)
  }
  const resumingScan = (key: string) => {
    const status = getScanStatus(key)
    return !files[key] && (status === 'queued' || status === 'reading')
  }
  const privateDraftReady = privateDraftStatus === 'ready'
  const identityReady = readOnly || scanPassed('identity_evidence') || (privateDraftReady && savedIdentityNumber && resumingScan('identity_evidence') && !files.identity_back_evidence)
  const representativeReady = readOnly || scanPassed('representative_identity') || (privateDraftReady && savedRepresentativeNumber && resumingScan('representative_identity') && !files.representative_identity_back)
  const taxReady = readOnly || scanPassed('bir_cor') || (privateDraftReady && savedTin && resumingScan('bir_cor'))
  const savedRegistration = ['legal_business_name', 'company_registered_name'].some(name => savedValue(name) && !clearedFields.current.has(name))
  const registrationReady = readOnly || scanPassed('business_registration') || (savedRegistration && resumingScan('business_registration'))
  const registrationUnreadable = !readOnly && getScanStatus('business_registration') === 'unreadable'
  useEffect(() => {
    if (!restorePrivateDraft) return
    let current = true
    setPrivateDraftStatus('loading')
    void getVendorVerificationPrivateDraft().then(values => {
      if (!current || !formRef.current) return
      const fields = formRef.current.elements
      const savedNumbers: Record<string, string | undefined> = {
        tin: values.tin,
        identity_id_number: (fields.namedItem('identity_id_type') as HTMLSelectElement | null)?.value === storedIdentityType ? values.identityIdNumber : undefined,
        representative_id_number: (fields.namedItem('representative_id_type') as HTMLSelectElement | null)?.value === storedRepresentativeIdType ? values.representativeIdNumber : undefined,
      }
      for (const [name, value] of Object.entries(savedNumbers)) {
        const field = fields.namedItem(name)
        if (value && field instanceof HTMLInputElement && !field.value && !changedByVendor.current.has(name) && !clearedFields.current.has(name)) field.value = value
      }
      setPrivateDraftStatus('ready')
    }).catch(() => { if (current) setPrivateDraftStatus('error') })
    return () => { current = false }
  }, [privateDraftRetry, restorePrivateDraft, storedIdentityType, storedRepresentativeIdType])
  const restoreFailed = privateDraftStatus === 'error'
  const protectedFields = useRef(new Set<string>())
  protectedFields.current = new Set(restoreFailed ? [
    ...(savedTin ? ['tin'] : []),
    ...(savedIdentityNumber ? ['identity_id_number'] : []),
    ...(savedRepresentativeNumber ? ['representative_id_number'] : []),
  ] : [])
  const nextScanKey = Array.from(candidates.values()).map(verificationScanKey).find(key => !scans[key])
  useEffect(() => {
    if (!nextScanKey || busy || scanRunning.current || readOnly || privateDraftStatus === 'loading') return
    const scan = Array.from(currentCandidates.current.values()).find(candidate => verificationScanKey(candidate) === nextScanKey)
    if (!scan) return
    scanRunning.current = true
    setScans(current => ({ ...current, [nextScanKey]: 'reading' }))
    void readVerificationDocument(scan).catch(() => ({ status: 'unavailable' as const, values: {} })).then(({ status, values }) => {
      scanRunning.current = false
      if (!mounted.current) return
      const currentScan = currentCandidates.current.get(scan.key)
      if (!currentScan || verificationScanKey(currentScan) !== nextScanKey || !formRef.current) {
        setScans(current => {
          const next = { ...current }
          delete next[nextScanKey]
          return next
        })
        return
      }
      let applied = false
      for (const [name, value] of Object.entries(values)) {
        if (changedByVendor.current.has(name) || protectedFields.current.has(name)) continue
        const field = formRef.current.elements.namedItem(name)
        if (!(field instanceof HTMLInputElement) && !(field instanceof RadioNodeList)) continue
        if (field.value.trim() && prefillSources.current.get(name) !== scan.key) continue
        if (field instanceof HTMLInputElement && field.maxLength > 0 && value.length > field.maxLength) continue
        if (field.value === value) continue
        field.value = value
        if (field.value === value) {
          prefillSources.current.set(name, scan.key)
          applied = true
        }
      }
      if (applied) markDirty()
      scannedValues.current[nextScanKey] = values
      setScans(current => ({ ...current, [nextScanKey]: status }))
    })
  }, [busy, markDirty, nextScanKey, privateDraftStatus, readOnly, scans])
  const evidenceMatches: Record<string, 'match' | 'different'> = {}
  for (const scan of candidates.values()) {
    if (getScanStatus(scan.key) !== 'filled') continue
    for (const [name, read] of Object.entries(scannedValues.current[verificationScanKey(scan)] ?? {})) {
      const control = formRef.current?.elements.namedItem(name)
      if (control instanceof HTMLInputElement || control instanceof RadioNodeList) {
        evidenceMatches[name] = verificationFieldMatches(name, read, control.value) ? 'match' : 'different'
      }
    }
  }
  const readyToReview = evidenceKeys.length > 0 && evidenceKeys.every(key => {
    if (record(preview[key]).applicable === false) return true
    const pending = pendingDocuments.find(doc => doc.requirementKey === key)
    if (pending || files[key]) return Boolean(savedPending(key)) && (!scanKeys.includes(key) || scanPassed(key))
    return currentDocuments.some(doc => doc.requirementKey === key && !doc.supersededAt && doc.status === 'APPROVED')
  })
  useEffect(() => {
    if (!reviewDetails && (readOnly || readyToReview)) {
      setReviewDetails(true)
      if (!readOnly) markDirty()
    }
  }, [markDirty, readOnly, readyToReview, reviewDetails])
  const restored = useRef(false)
  useEffect(() => {
    if (restored.current || !formRef.current) return
    restored.current = true
    for (const field of Array.from(formRef.current.elements)) {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement) || field.type === 'file' || ['address_payload', 'address_map_preview'].includes(field.name)) continue
      const values = initialState[field.name]
      if (!Array.isArray(values)) continue
      if (field.name === 'store_name') {
        prefillSources.current.delete(field.name)
        continue
      }
      if (field instanceof HTMLInputElement && ['radio', 'checkbox'].includes(field.type)) field.checked = values.includes(field.value)
      else field.value = String(values[0] ?? '')
    }
  }, [initialState])
  useEffect(() => {
    if (!(verification.status === 'PENDING_VERIFICATION' || (!editing && verification.status === 'APPROVED')) || !formRef.current) return
    // Keep submitted fields read-only while allowing authorized document previews.
    for (const field of Array.from(formRef.current.elements)) {
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || (field instanceof HTMLButtonElement && !field.closest('[data-review-action]'))) field.disabled = true
    }
  }, [snapshot, verification.status, editing])
  function publish(updated: VendorOnboardingSnapshot) { latest.current = updated; onSaved(updated) }
  async function showError(cause: unknown, documentKey?: string) {
    const fields = await onboardingFieldErrors(cause)
    const mapped = Object.fromEntries(Object.entries(fields).map(([key, value]) => [documentKey ?? verificationErrorName(key.replace(/^draft\./, '')), value]))
    if (documentKey && !Object.keys(mapped).length) mapped[documentKey] = await readableOnboardingError(cause)
    setFieldErrors(mapped)
    setMessage({ tone: 'error', text: Object.keys(mapped).length ? 'Please correct the highlighted fields.' : await readableOnboardingError(cause) })
    const first = Object.keys(mapped)[0]
    if (first) {
      setStep(first === 'address_payload' ? 1 : ['supplier_type', 'niches', 'custom_labels'].includes(first) ? 2 : first === 'privacy_acknowledged' ? 3 : 0)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const field = document.getElementById(`${first}-choose`) ?? document.getElementById(first) ?? document.querySelector<HTMLElement>(`[name="${first}"]`)
        field?.focus(); field?.scrollIntoView({ block: 'center' })
      }))
    }
  }
  async function persistFiles(draftVersion: number, refreshWithoutUploads: boolean) {
    let uploaded = false
    for (const [key, file] of Object.entries(files)) {
      if (staged.current[key] === file) continue
      setUploadingKey(key)
      try {
        if (draftVersion) await uploadVendorDocument(key, file, {}, draftVersion)
        else await uploadVendorDocument(key, file)
        staged.current[key] = file; uploaded = true
      }
      catch (cause) {
        if (uploaded) publish(await getVendorOnboarding())
        await showError(cause, key)
        return false
      } finally { setUploadingKey(null) }
    }
    if (uploaded || refreshWithoutUploads) publish(await getVendorOnboarding())
    return true
  }
  async function saveProgress(force = false): Promise<boolean> {
    if ((verification.status === 'PENDING_VERIFICATION' || (!editing && verification.status === 'APPROVED'))) return true
    if (!force && !dirty && !Object.entries(files).some(([key, file]) => staged.current[key] !== file)) return true
    if (working.current || !formRef.current) return false
    const revision = editRevision.current
    working.current = true; setBusy(true); setMessage(null)
    try {
      const data = new FormData(formRef.current)
      const state: Record<string, string[]> = {}
      for (const field of Array.from(formRef.current.elements)) {
        if ((field instanceof HTMLInputElement || field instanceof HTMLSelectElement) && field.name && field.type !== 'file') state[field.name] = data.getAll(field.name).filter((value): value is string => typeof value === 'string')
      }
      state.representative_relationship = [applicableRepresentativeRole]
      state.privacy_notice_version = [privacyVersion]
      state.document_review_mode = [reviewDetails ? 'DETAILS' : 'UPLOADS']
      state.document_prefill_sources = Array.from(prefillSources.current, ([name, source]) => `${name}:${source}`)
      const current = latest.current
      const updated = await saveVendorVerificationDraft({
        lockVersion: numberValue(record(current.organization).lockVersion, 1),
        draftLockVersion: numberValue(arrayValue(current.drafts).find(item => item.workstream === 'STORE_VERIFICATION')?.lockVersion, 0),
        formState: JSON.stringify(state),
        ...(removedFiles.size ? { removePendingDocumentKeys: Array.from(removedFiles) as import('@materyalph/api-client-ts').VendorVerificationDraftRemovePendingDocumentKeysEnum[] } : {}),
      })
      publish(updated)
      setRemovedFiles(previous => new Set([...previous].filter(key => !removedFiles.has(key))))
      if (!await persistFiles(numberValue(arrayValue(updated.drafts).find(item => item.workstream === 'STORE_VERIFICATION')?.lockVersion, 0), !state.address_payload?.[0])) { failedRevision.current = editRevision.current; return false }
      if (editRevision.current === revision) setDirty(false)
      failedRevision.current = null
      setMessage({ tone: 'success', text: 'Progress saved. Your information has not been submitted for review.' })
      return editRevision.current === revision
    } catch (cause) { failedRevision.current = revision; await showError(cause); return false }
    finally { working.current = false; setBusy(false) }
  }
  const saveDraft = useSerializedDraftSave(saveProgress)
  const leave = useRef(saveDraft)
  leave.current = saveDraft
  useEffect(() => {
    if (!dirty || busy || failedRevision.current === editRevision.current) return
    const timer = window.setTimeout(() => { void leave.current() }, 650)
    return () => window.clearTimeout(timer)
  }, [dirty, busy, editVersion, files])
  useEffect(() => {
    registerBeforeLeave?.(() => leave.current())
    return () => registerBeforeLeave?.(null)
  }, [registerBeforeLeave])
  async function save() {
    if (!formRef.current || working.current || submitting.current) return
    const failedScan = scanKeys.find(key => getScanStatus(key) === 'unreadable') ?? scanKeys.find(key => getScanStatus(key) === 'unavailable')
    if (failedScan) {
      const unreadable = getScanStatus(failedScan) === 'unreadable'
      setStep(0)
      setMessage({ tone: 'error', text: unreadable ? 'Upload another file for each unreadable document before submitting.' : 'Retry the unavailable scan before submitting.' })
      requestAnimationFrame(() => document.getElementById(`${failedScan}-${unreadable ? 'choose' : 'retry-scan'}`)?.focus())
      return
    }
    const pendingScan = scanKeys.some(key => (files[key] || pendingDocuments.some(doc => doc.requirementKey === key)) && !scanPassed(key))
    if (!reviewDetails || pendingScan) {
      setStep(0)
      setMessage({ tone: 'error', text: 'Upload the required documents, then review and complete your business information.' })
      return
    }
    const mismatched = Object.keys(evidenceMatches).filter(name => evidenceMatches[name] === 'different')
    if (mismatched.length) {
      setStep(0)
      setFieldErrors(Object.fromEntries(mismatched.map(name => [name, 'Match this field to the scan or upload a clearer copy.'])))
      setMessage({ tone: 'error', text: 'Match the highlighted fields to your documents before submitting.' })
      requestAnimationFrame(() => document.getElementById(mismatched[0] ?? '')?.focus())
      return
    }
    submitting.current = true
    try {
      if (!await saveDraft(true)) return
      if (previewPending || previewError) { setMessage({ tone: 'error', text: 'Wait for the applicable requirements to refresh, or retry.' }); return }
      working.current = true; setBusy(true); setMessage(null); setFieldErrors({})
      const data = new FormData(formRef.current)
      const draft: import('@materyalph/api-client-ts').VendorVerificationDraft = { lockVersion: numberValue(record(latest.current.organization).lockVersion, 1), draftLockVersion: numberValue(arrayValue(latest.current.drafts).find(item => item.workstream === 'STORE_VERIFICATION')?.lockVersion, 0) }
      const businessType = stringValue(data.get('business_type'))
      const registeredName = stringValue(data.get('legal_business_name')).trim()
      const storeName = stringValue(data.get('store_name')).trim()
      const storePhone = stringValue(data.get('store_phone')).trim()
      const candidateEmail = stringValue(data.get('store_email')).trim().toLowerCase()
      const companyIdentityRequired = ['PARTNERSHIP', 'CORPORATION', 'ONE_PERSON_CORPORATION', 'COOPERATIVE'].includes(businessType)
      const individualIdentityRequired = ['SOLE_PROPRIETORSHIP', 'ONE_PERSON_CORPORATION'].includes(businessType)
      const applicableRepresentativeRole = businessType === 'SOLE_PROPRIETORSHIP' ? 'PROPRIETOR' : representativeRole
      if (businessType) draft.businessType = businessType as NonNullable<import('@materyalph/api-client-ts').VendorVerificationDraft['businessType']>
      if (companyIdentityRequired && registeredName) draft.legalBusinessName = registeredName
      if (storeName) draft.storeName = storeName
      if (candidateEmail) draft.storeEmail = candidateEmail
      if (storePhone) draft.storePhone = storePhone
      if (companyIdentityRequired || individualIdentityRequired) draft.legalIdentity = { surname: stringValue(data.get('individual_surname')).trim() || null, firstName: stringValue(data.get('individual_first_name')).trim() || null, middleName: stringValue(data.get('individual_middle_name')).trim() || null, suffix: stringValue(data.get('individual_suffix')).trim() || null, companyRegisteredName: stringValue(data.get('company_registered_name')).trim() || null, idType: (stringValue(data.get('identity_id_type')).trim() || null) as import('@materyalph/api-client-ts').VendorVerificationDraftLegalIdentityIdTypeEnum | null, ...(stringValue(data.get('identity_id_number')).trim() ? { idNumber: stringValue(data.get('identity_id_number')).trim() } : {}) }
      const representativeName = stringValue(data.get('representative_name')).trim()
      if (companyIdentityRequired && representativeName) draft.representative = { fullName: representativeName, sameAsOwner: data.get('representative_same_as_owner') === 'on', position: stringValue(data.get('representative_position')).trim() || null, email: stringValue(data.get('representative_email')).trim() || null, phone: stringValue(data.get('representative_phone')).trim() || null, relationship: stringValue(data.get('representative_relationship')).trim() || null,
        relationshipOther: stringValue(data.get('representative_relationship_other')) || null,
        authorityEvidenceSource: stringValue(data.get('authority_evidence_source'), 'SEPARATE_AUTHORITY_DOCUMENT') as NonNullable<import('@materyalph/api-client-ts').VendorVerificationDraftRepresentative['authorityEvidenceSource']>,
        authorityEvidenceVersionId: stringValue(data.get('authority_evidence_version_id')) || null,
        authorityDocumentType: (stringValue(data.get('authority_document_type')) || null) as Exclude<import('@materyalph/api-client-ts').VendorVerificationDraftRepresentative['authorityDocumentType'], undefined>,
        authorityDocumentDate: data.get('authority_document_date') ? new Date(`${data.get('authority_document_date')}T00:00:00Z`) : null,
        idType: stringValue(data.get('representative_id_type')) as NonNullable<import('@materyalph/api-client-ts').VendorVerificationDraftRepresentative['idType']>, ...(data.get('representative_id_number') ? { idNumber: stringValue(data.get('representative_id_number')) } : {}) }
      if (businessType === 'SOLE_PROPRIETORSHIP' && applicableRepresentativeRole === 'PROPRIETOR' && record(verification.representative).id) draft.representative = { fullName: stringValue(record(verification.owner).fullName, stringValue(record(verification.representative).fullName)), sameAsOwner: true, relationship: 'PROPRIETOR' }
      const supplierType = stringValue(data.get('supplier_type'))
      if (supplierType) draft.classification = { supplierType: supplierType, niches: data.getAll('niches').map(String), customLabels: new Set(data.getAll('custom_labels').map(String)) }
      const addressPayload = stringValue(data.get('address_payload'))
      if (addressPayload) {
        const selected = JSON.parse(addressPayload) as Record<string, string>
        const needsConfirmation = savedAddressPreview(record(record(latest.current.verification).formState)).resolution_expired === true
        if (!selected.province?.trim() || !selected.city_municipality?.trim() || !selected.barangay?.trim() || (selected.street?.trim().length ?? 0) < 2 || !/^[0-9]{4}$/.test(selected.postal_code ?? '') || !selected.resolution_token || needsConfirmation) {
          setFieldErrors({ address_payload: needsConfirmation ? 'Your draft address is saved. Confirm the saved pin before submitting.' : 'Confirm your location on Google Maps and complete the address details, including the four-digit postal code.' })
          setStep(1); setBusy(false); working.current = false
          requestAnimationFrame(() => document.getElementById('address_payload')?.focus())
          return
        }
        draft.address = selected
      }
      const taxpayerKey = stringValue(data.get('taxpayer_key')).trim()
      const tin = stringValue(data.get('tin')).trim()
      const taxFieldsPresent = taxpayerKey || tin || savedTin || stringValue(data.get('vat_category')) || stringValue(data.get('bir_cor_reference')).trim() || numberValue(tax.version, 0) > 0
      if (taxFieldsPresent) {
        const birCorReference = stringValue(data.get('bir_cor_reference')).trim()
        const entityClass = businessType === 'SOLE_PROPRIETORSHIP' ? 'INDIVIDUAL' : businessType === 'ONE_PERSON_CORPORATION' ? 'CORPORATION' : businessType
        const registrationCategory = stringValue(data.get('registration_category')).trim()
        const vatCategory = stringValue(data.get('vat_category'))
        draft.taxProfile = {
          ...(taxpayerKey ? { taxpayerKey } : {}),
          ...(tin ? { tin } : {}),
          ...(birCorReference ? { birCorReference } : {}),
          ...(entityClass ? { entityClass: entityClass as NonNullable<import('@materyalph/api-client-ts').VendorVerificationDraftTaxProfile['entityClass']> } : {}),
          ...(registrationCategory ? { registrationCategory } : {}),
          ...(vatCategory ? { vatCategory: vatCategory as NonNullable<import('@materyalph/api-client-ts').VendorVerificationDraftTaxProfile['vatCategory']> } : {}),
        }
      }
      const invalidFields: Record<string, string> = {}
      for (const field of Array.from(formRef.current.elements)) {
        if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement) || !field.name || field.type === 'file' || field.disabled || field.closest('[data-awaiting-ocr]') || field.checkValidity()) continue
        invalidFields[field.name] = field.name === 'tin' ? 'Enter your 9-digit TIN followed by a 3- to 5-digit branch code (for example, 123-456-789-000).' : field.validity.valueMissing ? 'Please complete this field.' : 'Check this value.'
      }
      if (!privacyAcknowledged) invalidFields.privacy_acknowledged = 'Acknowledge the Privacy Notice.'
      if (Object.keys(invalidFields).length || !privacyAcknowledged) {
        setFieldErrors(invalidFields); setMessage({ tone: 'error', text: 'Please correct the highlighted fields.' }); setBusy(false); working.current = false
        const name = Object.keys(invalidFields)[0]!
        setStep(name === 'privacy_acknowledged' ? 3 : ['street', 'postal_code'].includes(name) ? 1 : ['supplier_type', 'niches', 'custom_labels'].includes(name) ? 2 : 0)
        requestAnimationFrame(() => { const field = document.getElementById(name); field?.focus(); field?.scrollIntoView({ block: 'center' }) })
        return
      }
      try {
        publish(await submitVendorVerification({ lockVersion: numberValue(record(latest.current.organization).lockVersion, 1), privacyAcknowledged, draft }))
        setDirty(false)
      } catch (cause) { await showError(cause) } finally { setBusy(false); working.current = false }
    } finally { submitting.current = false }
  }

  function goToStep(next: number) {
    void saveDraft().then(saved => { if (saved) setStep(next) })
  }

  function resetDocumentScan(key: string) {
    currentCandidates.current.delete(key)
    for (const candidate of Object.keys(scannedValues.current)) {
      if (candidate.startsWith(`${key}:`)) delete scannedValues.current[candidate]
    }
    setScans(current => Object.fromEntries(Object.entries(current).filter(([candidate]) => !candidate.startsWith(`${key}:`))))
  }

  function resetEvidenceGroup(keys: readonly string[], names: readonly string[]) {
    const fields = new Set(names)
    for (const [name, source] of prefillSources.current) {
      if (keys.includes(source)) fields.add(name)
    }
    for (const name of fields) {
      clearedFields.current.add(name)
      changedByVendor.current.delete(name)
      prefillSources.current.delete(name)
      const field = formRef.current?.elements.namedItem(name)
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = ''
      else if (field instanceof RadioNodeList) {
        for (const option of Array.from(field)) if (option instanceof HTMLInputElement) option.checked = false
      }
    }
    for (const key of keys) {
      resetDocumentScan(key)
      delete staged.current[key]
    }
    setFiles(current => Object.fromEntries(Object.entries(current).filter(([key]) => !keys.includes(key))))
    setFieldErrors(current => Object.fromEntries(Object.entries(current).filter(([key]) => !keys.includes(key) && !fields.has(key))))
    setRemovedFiles(current => new Set([...current, ...keys]))
    setResetEvidence(current => new Set([...current, ...keys]))
  }

  function changeBusinessType(next: string) {
    if (working.current || next === selectedBusinessType) return
    if (selectedBusinessType) {
      resetEvidenceGroup(businessEvidence, businessFields)
      setIdentityType('')
      setRepresentativeIdType('')
      setRepresentativeRole('PROPRIETOR')
      setBusinessResetVersion(current => current + 1)
      setReviewDetails(false)
      setPreview({})
    }
    setSelectedBusinessType(next)
  }

  const hasSavedDraft = Object.keys(formState).length > 0 || pendingDocuments.length > 0 || message?.tone === 'success'
  const reviewSaveHint = readOnly ? '' : dirty ? 'Unsaved changes' : hasSavedDraft ? 'Draft saved' : 'Progress saves automatically.'

  return <FormErrors.Provider value={fieldErrors}><FormEvidenceMatches.Provider value={evidenceMatches}><PendingDocuments.Provider value={{
    files, pending: pendingDocuments, resetEvidence, isSaved: key => staged.current[key] === files[key], scanStatus: getScanStatus, uploadingKey, retryScan: resetDocumentScan, errors: fieldErrors, busy, editing, readOnly, select: (key, file) => {
    const group = evidenceReset(key)
    if (file) {
      setFieldErrors(current => { const next = { ...current }; delete next[key]; return next })
      resetDocumentScan(group.keys[0] ?? key)
      setFiles(current => ({ ...current, [key]: file }))
    } else resetEvidenceGroup(group.keys, group.fields)
    markDirty()
  } }}><OnboardingNavigationGuard unsaved={dirty || busy || Object.entries(files).some(([key, file]) => staged.current[key] !== file)} save={saveDraft} /><OnboardingFlow autosave saveHint={step === 3 ? reviewSaveHint : undefined} steps={verificationSteps} current={step} onStep={goToStep} section={verificationSection} busy={busy} actions={<>
      <Button type="button" variant="secondary" disabled={busy} onClick={() => navigate('/dashboard')}>Finish Later</Button>
      <Button type="button" variant="quiet" disabled={busy} onClick={() => navigate('/onboarding/setup')}>Continue later to Store Setup</Button>
      {step === 3 && <Button type="button" disabled={busy || (verification.status === 'PENDING_VERIFICATION' || (!editing && verification.status === 'APPROVED'))} onClick={() => void save()}>{busy ? submitting.current ? 'Submitting…' : 'Saving…' : 'Submit for Admin Review'}</Button>}</>}>
    {message && (step !== 3 || message.tone === 'error') && <p role={message.tone === 'error' ? 'alert' : 'status'} className={`mb-4 text-sm ${message.tone === 'error' ? 'text-status-error' : 'text-text-secondary'}`}>{message.text}{message.tone === 'error' && failedRevision.current !== null && <Button type="button" variant="quiet" disabled={busy} onClick={() => void saveDraft()}>Retry save</Button>}{message.text.startsWith('This draft changed') && <Button type="button" variant="quiet" onClick={() => { void getVendorOnboarding().then(publish).catch(showError) }}>Reload latest version</Button>}</p>}
    <form id="verification-draft" noValidate ref={formRef} onChange={(event) => { if (event.target instanceof HTMLInputElement && (!event.target.name || event.target.type === 'file')) return
      if (working.current && event.target instanceof HTMLSelectElement && ['identity_id_type', 'representative_id_type'].includes(event.target.name)) {
        event.target.value = event.target.name === 'identity_id_type' ? identityType : representativeIdType
        return
      }
      markDirty(); if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) {
      changedByVendor.current.add(event.target.name)
      prefillSources.current.delete(event.target.name)
      if (fieldErrors[event.target.name]?.startsWith('Match this field')) {
        const name = event.target.name
        setFieldErrors(current => { const next = { ...current }; delete next[name]; return next })
      }
      if (event.target.name === 'representative_relationship') setRepresentativeRole(event.target.value)
      if (event.target.name === 'identity_id_type' && event.target.value !== identityType) {
        if (identityType) resetEvidenceGroup(individualIdEvidence, evidenceReset(individualIdEvidence[0]).fields)
        setIdentityType(event.target.value)
      }
      if (event.target.name === 'representative_id_type' && event.target.value !== representativeIdType) {
        if (representativeIdType) resetEvidenceGroup(representativeIdEvidence, evidenceReset(representativeIdEvidence[0]).fields)
        setRepresentativeIdType(event.target.value)
      }
    } }} onSubmit={event => { event.preventDefault(); void save() }}><fieldset className="min-w-0">
      <OnboardingStepContent active={step === 0}><div className="grid min-w-0 gap-6">
        <p className="text-sm text-text-secondary">{readOnly ? 'Review the business information and evidence submitted to Admin.' : reviewDetails ? 'Review the document details, correct any errors, and complete the mandatory fields marked with *.' : 'Choose your business type and upload the required documents. Once scanning finishes, you can review and complete your details.'}</p>
        {privateDraftStatus === 'loading' && !readOnly && <AsyncLoading label="Loading saved ID and tax numbers…" />}
        {restoreFailed && !readOnly && <StatusMessage tone="error">Saved ID and tax numbers could not be loaded. <Button type="button" variant="quiet" onClick={() => setPrivateDraftRetry(value => value + 1)}>Retry loading numbers</Button></StatusMessage>}
        <StoreContactInformation snapshot={snapshot} onSaved={onSaved} initialEmail={savedValue('store_email', stringValue(org.storeEmail))} />
        <FormSection panel title="Business Type" description="Choose the legal structure shown on your registration evidence.">
          {isSavedOpc && <>
            <input type="hidden" name="business_type" value={selectedBusinessType} />
            <dl className="grid gap-1 rounded-control border border-border-default bg-surface-canvas px-4 py-3">
              <dt className="text-sm text-text-secondary">Current business type</dt>
              <dd className="font-semibold">One Person Corporation (OPC)</dd>
            </dl>
          </>}
          <div className="grid gap-2 sm:grid-cols-2">
            {['SOLE_PROPRIETORSHIP', 'PARTNERSHIP', 'CORPORATION', 'COOPERATIVE'].map(type => <label key={type} className="flex min-h-11 items-center gap-3 text-sm">
              <input type="radio" name="business_type" required={!isSavedOpc} value={type} checked={selectedBusinessType === type} disabled={readOnly} aria-disabled={busy || undefined} onChange={() => changeBusinessType(type)} aria-invalid={Boolean(fieldErrors.business_type)} className="h-5 w-5 accent-action-primary" />
              {statusLabel(type)}
            </label>)}
          </div>
          <InlineError name="business_type" />
        </FormSection>
        <FormSection panel title="Business identity" description="The registered business name and public Store name are separate values.">
          {companyIdentityRequired && <div hidden={registrationUnreadable} data-awaiting-ocr={registrationUnreadable || undefined}><Field label="Registered Business Name" name="legal_business_name" required minLength={2} maxLength={200} defaultValue={businessReset ? '' : stringValue(org.legalBusinessName, stringValue(org.registeredName))} /></div>}
          <Field label="Public Store Name" name="store_name" required minLength={2} maxLength={180} defaultValue={savedPublicStoreName(snapshot)} />
        </FormSection>
        {previewPending && <p role="status">Updating applicable requirements…</p>}{previewError && <StatusMessage tone="error">{previewError} <Button type="button" variant="secondary" onClick={() => setPreviewRetry(value => value + 1)}>Retry requirements</Button></StatusMessage>}
        {(individualIdentityRequired || companyIdentityRequired) && <div hidden={!individualIdentityRequired && !registrationReady}><FormSection panel title="Registered Legal Identity" description={identityReady || registrationReady ? "Check the legal name against your ID and registration documents." : "Upload the government ID for the registered individual."}>
          {individualIdentityRequired && <div hidden={!identityReady} data-awaiting-ocr={!identityReady || undefined}><div className="grid gap-5"><FieldRow><Field label="Surname" name="individual_surname" required maxLength={100} defaultValue={stringValue(legalIdentity.surname)} /><Field label="First name" name="individual_first_name" required maxLength={100} defaultValue={stringValue(legalIdentity.firstName)} /></FieldRow><FieldRow><Field label="Middle name" name="individual_middle_name" maxLength={100} defaultValue={stringValue(legalIdentity.middleName)} /><Field label="Suffix" name="individual_suffix" maxLength={10} defaultValue={stringValue(legalIdentity.suffix)} /></FieldRow></div></div>}
          {companyIdentityRequired && <div hidden={!registrationReady} data-awaiting-ocr={!registrationReady || undefined}><Field label="Company registered name" name="company_registered_name" required minLength={2} maxLength={200} defaultValue={businessReset ? '' : stringValue(record(verification.legalIdentity).companyRegisteredName)} hint="The official legal name recorded by the government registration authority." /></div>}
          {individualIdentityRequired && <FormSection title="Government-Issued Identification" description="Use a clear copy of the ID that matches the legal name.">
            <FieldRow>
              <SelectField label="Government ID type" name="identity_id_type" defaultValue={identityType} options={governmentIdTypes} required busy={busy} />
              {identityType && <div hidden={!identityReady} data-awaiting-ocr={!identityReady || undefined}><Field readOnlyWhenMatched required={!savedIdentityNumber && !(identityType === legalIdentity.idType && legalIdentity.idNumberLast4)} maxLength={64} label="ID Number" name="identity_id_number" type="text" autoComplete="off" hint={!savedIdentityNumber && identityType === legalIdentity.idType && legalIdentity.idNumberLast4 ? `Current ID ends in ${legalIdentity.idNumberLast4}.` : 'Check the number against the front of your ID.'} /></div>}
            </FieldRow>
            {identityType
              ? <DocumentChecklist key={identityType} identityLayout keys={['identity_evidence', ...(identityType !== 'PASSPORT' ? ['identity_back_evidence'] : [])]} snapshot={snapshot} preview={preview} />
              : <p className="text-sm text-text-secondary">Select your Government ID type to upload the required sides.</p>}
          </FormSection>}
        </FormSection></div>}
        {representativeRequired && <RepresentativeInformation
          key={businessResetVersion}
          busy={busy}
          savedIdNumber={savedRepresentativeNumber}
          uploadOnly={!representativeReady}
          representative={{ ...(businessReset ? {} : record(verification.representative)), ...(resetEvidence.has('representative_identity') ? { fullName: '', idNumberLast4: '' } : {}),
            ...(businessResetVersion ? {} : { authorityDocumentType: savedValue('authority_document_type', businessReset ? '' : stringValue(record(verification.representative).authorityDocumentType)), authorityEvidenceSource: savedValue('authority_evidence_source', businessReset ? '' : stringValue(record(verification.representative).authorityEvidenceSource)) }) }}
          documents={currentDocuments}
          review={businessReset ? {} : record(verification.authorityReview)}
          role={representativeRole}
          idType={representativeIdType}
          authorityEvidence={<DocumentChecklist keys={['authority_to_act']} snapshot={snapshot} preview={preview} />}
          identityEvidence={representativeIdType ? <DocumentChecklist key={representativeIdType} identityLayout keys={['representative_identity', ...(representativeIdType !== 'PASSPORT' ? ['representative_identity_back'] : [])]} snapshot={snapshot} preview={preview} /> : null}
        />}
        <BusinessTaxInformation uploadOnly={!taxReady} savedTin={savedTin} certificateReadOnly={prefillSources.current.get('bir_cor_reference') === 'bir_cor' && Boolean(savedPending('bir_cor'))} tax={tax} errors={{ ...(!clearedFields.current.has('tin') && savedTaxReason.startsWith('Enter your 9-digit TIN') ? { tin: savedTaxReason } : {}), ...fieldErrors }} evidence={<DocumentChecklist keys={['bir_cor']} snapshot={snapshot} preview={preview} />} />
        <FormSection panel title="Business and Compliance Evidence" description="Upload your Mayor’s Permit and the registration certificate for your business type."><DocumentChecklist twoColumns keys={['lgu_permit', 'business_registration']} businessType={selectedBusinessType} snapshot={snapshot} preview={preview} /></FormSection>
      </div></OnboardingStepContent>
      <OnboardingStepContent active={step === 1}><div className="grid gap-5">{fieldErrors.address_payload && <div id="address_payload" tabIndex={-1}><InlineError name="address_payload" /></div>}<VendorBusinessAddress initial={address} restoreDraft={Boolean(addressDraft)} initialMapPreview={savedValue('address_map_preview')} active={step === 1} onDirty={markDirty} readOnly={readOnly} savedResolutionToken={savedAddressToken} savedResolutionExpired={savedAddressPreview(formState).resolution_expired === true} saving={busy} onSave={() => {
        setFieldErrors(current => { const next = { ...current }; delete next.address_payload; return next })
        void saveDraft(true)
      }} /></div></OnboardingStepContent>
      <OnboardingStepContent active={step === 2}><SupplierClassification classification={classification} onDirty={markDirty} /></OnboardingStepContent>

    </fieldset></form>

    <OnboardingStepContent active={step === 3}>
      <div className="grid gap-6">
        <CommissionTerms snapshot={snapshot} onSaved={publish} disabled={busy || dirty} />
        <PrivacyNotice notice={record(verification.privacyNotice)}>
          <div className="grid gap-5 border-t border-border-default pt-5">
            <p className="max-w-2xl text-sm leading-6 text-text-secondary">Your business details and evidence remain private during review. This acknowledgement is recorded when you submit Store Verification.</p>
            <label className="flex min-h-11 max-w-2xl items-start gap-3 text-sm leading-6"><input id="privacy_acknowledged" name="privacy_acknowledged" form="verification-draft" className="mt-1 h-5 w-5 shrink-0 accent-action-primary" type="checkbox" disabled={!stringValue(record(verification.privacyNotice).content)} checked={privacyAcknowledged} onChange={event => { setPrivacyAcknowledged(event.target.checked); markDirty(); setFieldErrors(current => { const next = { ...current }; delete next.privacy_acknowledged; return next }); if (Object.keys(fieldErrors).every(key => key === 'privacy_acknowledged')) setMessage(null) }} /><span>I acknowledge the current Privacy Notice and authorize MateryalPH to review these Vendor business details and private evidence.</span></label><InlineError name="privacy_acknowledged" />
          </div>
        </PrivacyNotice>
      </div>
    </OnboardingStepContent>
  </OnboardingFlow></PendingDocuments.Provider></FormEvidenceMatches.Provider></FormErrors.Provider>
}

function PrivacyNotice({ notice, children }: { notice: JsonRecord; children?: ReactNode }) {
  return <FormSection panel region title="Privacy Notice" description={notice.version ? `Version ${numberValue(notice.version)}` : ''}>
    {stringValue(notice.content) ? <div className="max-h-96 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-6" tabIndex={0}>{stringValue(notice.content)}</div> : <p className="text-sm text-text-secondary">The current Privacy Notice could not be loaded. Refresh this page before acknowledging and submitting.</p>}
    {children}
  </FormSection>
}

const supplierNiches = ['Construction Materials', 'Electrical Supplies', 'Plumbing and Sanitary', 'Tools and Equipment', 'Finishing Materials', 'Fasteners and Hardware', 'Cement and Concrete', 'Roofing Materials', 'Formworks and Scaffolding', 'Wood and Lumber', 'Landscaping and Exterior', 'Steel and Reinforcement', 'Tools and Accessories', 'Masonry', 'Insulation and Waterproofing', 'Aggregates', 'Drainage and Septic Materials', 'Construction Chemicals', 'Flooring Materials', 'Wall and Ceiling Materials', 'HVAC Materials', 'Sanitary Fixtures', 'Fire Protection Materials', 'Paints and Finishes', 'Adhesives and Sealants', 'Doors, Windows, and Glass', 'Other Category']

const supplierNicheDescriptions = ["General building and construction supplies.", "Wiring, switches, outlets and electrical components.", "Pipes, fittings and water-system supplies.", "Tools and equipment sold as products; rental services are excluded.", "Materials for finished interior and exterior surfaces.", "Screws, bolts, hinges and general hardware.", "Cement, concrete mixes and related products.", "Roof sheets, tiles, flashing and accessories.", "Formwork and scaffolding products.", "Timber, lumber and wood-based products.", "Outdoor, garden and landscape materials.", "Rebar, steel sections and reinforcement products.", "Tool attachments, consumables and accessories.", "Blocks, bricks and masonry supplies.", "Thermal insulation and moisture protection.", "Sand, gravel and crushed stone.", "Drainage pipes, channels and septic materials.", "Admixtures, treatments and construction chemicals.", "Tiles, boards and other floor finishes.", "Wall panels, ceiling boards and framing.", "Heating, ventilation and air-conditioning materials.", "Toilets, basins, faucets and fixtures.", "Fire-protection system materials and components.", "Paints, coatings and surface finishes.", "Bonding, joint-filling and sealing products.", "Doors, windows, glazing and related fittings.", "Describe another supported construction-material niche."]

function SupplierClassification({ classification, onDirty }: { classification: JsonRecord; onDirty: () => void }) {
  const [selected, setSelected] = useState<string[]>(Array.isArray(classification.niches) ? classification.niches.filter((item): item is string => typeof item === 'string') : [])
  const [customLabels, setCustomLabels] = useState<string[]>(() => Array.isArray(classification.customLabels) ? classification.customLabels.filter((item): item is string => typeof item === 'string') : stringValue(classification.customLabel) ? [stringValue(classification.customLabel)] : [])
  return <div className="grid min-w-0 gap-6">
    <p className="max-w-3xl text-sm leading-6 text-text-secondary">Select your supplier type and one or more construction-material niches. Vehicle and equipment rental services are not supported.</p>
    <fieldset className="min-w-0" aria-describedby="supplier_type-error"><legend className="mb-2 font-semibold">Supplier type</legend><div className="grid gap-3 sm:grid-cols-3">{[['WHOLESALER_DISTRIBUTOR', 'Wholesaler or Distributor'], ['RETAIL_HARDWARE_STORE', 'Retail Hardware Store'], ['SPECIALIZED_SUPPLIER', 'Specialized Supplier']].map(([value, label]) => <label key={value} className="flex min-h-11 items-center gap-3 rounded-control border border-border-default p-3 text-sm"><input type="radio" name="supplier_type" value={value} defaultChecked={classification.supplierType === value} required />{label}</label>)}</div><InlineError name="supplier_type" /></fieldset>
    <fieldset className="min-w-0"><legend className="mb-3 font-semibold">Supplier Niches</legend><div className="grid gap-2 sm:grid-cols-2">{supplierNiches.map(niche => <label key={niche} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-control border px-3 py-2 text-sm ${selected.includes(niche) ? 'border-text-action bg-brand-orange-50' : 'border-border-default hover:bg-surface-canvas'}`}><input type="checkbox" className="h-5 w-5 shrink-0 accent-action-primary" name="niches" value={niche} checked={selected.includes(niche)} onChange={event => { setSelected(event.target.checked ? [...selected, niche] : selected.filter(item => item !== niche)); onDirty() }} /><span><span className="block font-medium">{niche}</span><span className="mt-1 block text-xs text-text-secondary">{supplierNicheDescriptions[supplierNiches.indexOf(niche)]}</span></span></label>)}</div><InlineError name="niches" /></fieldset>
    {selected.includes('Other Category') && <div><CustomLabelInput values={customLabels} onChange={labels => { setCustomLabels(labels); onDirty() }} /><InlineError name="custom_labels" /></div>}
  </div>
}

function RepresentativeInformation({ representative, documents, role, review, idType, identityEvidence, authorityEvidence, uploadOnly = false, savedIdNumber, busy }: { savedIdNumber: boolean; busy: boolean; uploadOnly?: boolean; representative: JsonRecord; documents: JsonRecord[]; role: string; review: JsonRecord; idType: string; identityEvidence: ReactNode; authorityEvidence: ReactNode }) {
  const [documentType, setDocumentType] = useState(stringValue(representative.authorityDocumentType))
  const [source, setSource] = useState(stringValue(representative.authorityEvidenceSource, 'SEPARATE_AUTHORITY_DOCUMENT'))
  const accepted = documents.filter(doc => doc.requirementKey === 'business_registration' && !doc.supersededAt && doc.status === 'APPROVED')
  const existingAllowed = role === 'OFFICER' && accepted.length > 0
  return <FormSection panel title="Authorized Representative / Authorized Signatory" description={uploadOnly ? "Upload the government ID of the person acting for the organization." : "The Vendor Owner account and legal authority are separate. Changes create a new version and reopen Admin review."}>
    <div hidden={uploadOnly} data-awaiting-ocr={uploadOnly || undefined}><div className="grid gap-5">
    <FieldRow><Field label="Representative full legal name" name="representative_name" required defaultValue={stringValue(representative.fullName)} maxLength={150} /><Field label="Position / Title" name="representative_position" required defaultValue={stringValue(representative.position)} maxLength={100} /></FieldRow>
    <FieldRow><Field label="Representative email" name="representative_email" required type="email" defaultValue={stringValue(representative.email)} /><Field label="Representative phone" name="representative_phone" required inputMode="tel" defaultValue={stringValue(representative.phone)} /></FieldRow>
    <SelectField label="Relationship to the business" name="representative_relationship" defaultValue={role === 'PROPRIETOR' ? '' : role} required options={['OFFICER', 'EMPLOYEE', 'ACCOUNTANT', 'AUTHORIZED_REPRESENTATIVE', 'CORPORATE_REPRESENTATIVE', 'COOPERATIVE_REPRESENTATIVE', 'OTHER']} />
    {role === 'OTHER' && <Field label="Other relationship" name="representative_relationship_other" defaultValue={stringValue(representative.relationshipOther)} />}
    </div></div>
    <FormSection title="Government-Issued Identification">
    <FieldRow><SelectField label="Government ID type" name="representative_id_type" defaultValue={idType} options={governmentIdTypes} required busy={busy} />{idType && <div hidden={uploadOnly} data-awaiting-ocr={uploadOnly || undefined}><Field readOnlyWhenMatched required={!savedIdNumber && !(idType === representative.idType && representative.idNumberLast4)} maxLength={64} label="ID Number" name="representative_id_number" type="text" autoComplete="off" hint={!savedIdNumber && idType === representative.idType && representative.idNumberLast4 ? `Current ID ends in ${representative.idNumberLast4}.` : 'Check the number against the front of your ID.'} /></div>}</FieldRow>
    {!idType && <p className="text-sm text-text-secondary">Select the representative’s Government ID type to upload the required sides.</p>}
    {identityEvidence}
    </FormSection>
    <div hidden={uploadOnly} data-awaiting-ocr={uploadOnly || undefined}><div className="grid gap-5"><fieldset className="grid gap-5 border-t border-border-default pt-5" onChange={event => { const target = event.target; if (target instanceof HTMLSelectElement && target.name === 'authority_document_type') setDocumentType(target.value) }}><legend className="font-semibold">Authority to Act for the Organization</legend>
      <label className="grid min-w-0 gap-2 text-sm font-semibold">
        Representative account
        <select name="representative_same_as_owner" defaultValue={booleanValue(representative.sameAsOwner) ? "on" : ""} className="min-h-11 w-full rounded-control border border-border-default bg-surface-primary px-3 text-base font-normal text-text-strong">
          <option value="">Another person</option>
          <option value="on">Vendor Owner</option>
        </select>
      </label>
      {existingAllowed && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={source === 'EXISTING_REGISTRATION_EVIDENCE'} onChange={event => setSource(event.target.checked ? 'EXISTING_REGISTRATION_EVIDENCE' : 'SEPARATE_AUTHORITY_DOCUMENT')} />Use accepted registration evidence for this officer</label>}
      <input type="hidden" name="authority_evidence_source" value={existingAllowed ? source : 'SEPARATE_AUTHORITY_DOCUMENT'} />
      {existingAllowed && source === 'EXISTING_REGISTRATION_EVIDENCE' ? <label className="grid gap-2">Accepted registration evidence *<select name="authority_evidence_version_id" required defaultValue={stringValue(representative.authorityEvidenceVersionId)} className="min-h-12 border border-border-default rounded-control px-3"><option value="">Select evidence</option>{accepted.map(doc => <option key={stringValue(doc.id)} value={stringValue(doc.id)}>{stringValue(doc.originalName)} · Version {numberValue(doc.version)}</option>)}</select><span className="text-sm">The Admin must confirm these records establish this officer’s authority.</span></label> : <><p className="text-sm">Required — upload separate Authority Evidence for an employee, accountant or representative whose authority is not established.</p><FieldRow><SelectField label="Authority document type" name="authority_document_type" required defaultValue={documentType} options={['SECRETARYS_CERTIFICATE', 'BOARD_RESOLUTION', 'SPECIAL_POWER_OF_ATTORNEY', 'PARTNERSHIP_AUTHORIZATION', 'COOPERATIVE_BOARD_RESOLUTION', 'OTHER_APPROVED']} />{documentType && <Field label="Authority document date" name="authority_document_date" type="date" max={new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Manila' }).format(new Date())} defaultValue={dateInput(representative.authorityDocumentDate)} />}</FieldRow>{!documentType && <p className="text-sm text-text-secondary">Select an authority document type to add its date and upload evidence for review.</p>}</>}
      {!(existingAllowed && source === 'EXISTING_REGISTRATION_EVIDENCE') && documentType && <div key={documentType}>{authorityEvidence}</div>}
    </fieldset>
    <p role="status" className="text-sm">Admin authority decision: {statusLabel(stringValue(review.decision, 'PENDING_VERIFICATION'))}{review.scope ? ` · ${String(review.scope).replaceAll('_', ' ')}` : ''}</p>{review.reason && <p className="text-sm text-status-error">{String(review.reason)}</p>}
    <p className="text-sm">Final attestation requires the current Owner-linked representative and explicit Admin approval for the applicable scope.</p>
    </div></div>
  </FormSection>
}

function BusinessTaxInformation({ tax, errors, evidence, uploadOnly, savedTin, certificateReadOnly }: { uploadOnly: boolean; savedTin: boolean; certificateReadOnly: boolean; tax: JsonRecord; errors: Record<string, string>; evidence: ReactNode }) {
  return <FormSection panel title="Tax Information" description={uploadOnly ? "Upload your BIR Certificate of Registration." : "Use your BIR registration details. Payment Configuration uses this Tax Profile."}>
    <FieldRow>
      <div hidden={uploadOnly} data-awaiting-ocr={uploadOnly || undefined}><div className="grid min-w-0 content-start gap-5">
        <Field required={!savedTin && !tax.tinLast4} label="Taxpayer Identification Number (TIN)" name="tin" id="tin" error={errors.tin ?? ''} type="text" inputMode="numeric" pattern="([0-9]{12,14}|[0-9]{3}-[0-9]{3}-[0-9]{3}-[0-9]{3,5})" minLength={12} maxLength={17} autoComplete="off" hint={`9-digit TIN followed by your 3- to 5-digit branch code. Use 000 if you have no branch code.${!savedTin && tax.tinLast4 ? ` Current TIN ends in ${tax.tinLast4}.` : ''}`} />
        <fieldset><legend className="text-sm font-semibold">Value Added Tax Registration Status <span aria-hidden="true" className="text-status-error">*</span></legend><FieldEvidenceMatch name="vat_category" /><div className="flex flex-wrap gap-x-6">{[['VAT', 'VAT Registered'], ['NON_VAT', 'Non-VAT Registered']].map(([value, label]) => <label key={value} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" aria-describedby="vat_category-error" name="vat_category" required value={value} defaultChecked={tax.vatCategory === value} className="h-5 w-5 accent-action-primary" />{label}</label>)}</div><InlineError name="vat_category" /></fieldset>
        <Field readOnly={certificateReadOnly} readOnlyWhenMatched label="BIR Certificate of Registration (BIR Form 2303) No." name="bir_cor_reference" maxLength={160} defaultValue={stringValue(tax.birCorReference)} />
      </div></div>
      <div className={uploadOnly ? "grid min-w-0 content-start gap-5 md:col-span-2" : "grid min-w-0 content-start gap-5"}>
        {evidence}
      </div>
    </FieldRow>
  </FormSection>
}

const FormSection = OnboardingFormSection

function SelectField({ label, name, defaultValue, options, required = false, busy = false }: { label: string; name: string; defaultValue: string; options: string[]; required?: boolean; busy?: boolean }) {
  const errors = useContext(FormErrors)
  const labels: Record<string, string> = { NATIONAL_ID: 'National ID', DRIVERS_LICENSE: 'Driver’s License', PASSPORT: 'Passport', UMID: 'UMID' }
  return <div className="grid content-start gap-2 text-sm font-semibold"><label htmlFor={name}>{label}{required && <span aria-hidden="true" className="text-status-error"> *</span>}</label><select required={required} aria-disabled={busy || undefined} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} className="min-h-12 w-full rounded-control border border-border-default aria-invalid:border-status-error sm:min-h-11 bg-surface-primary px-3 text-base font-normal text-text-strong" id={name} name={name} defaultValue={defaultValue}><option value="">Select an option</option>{options.map((option) => <option key={option} value={option}>{labels[option] ?? statusLabel(option)}</option>)}</select><InlineError name={name} /></div>
}

function StoreContactInformation({ snapshot, onSaved, initialEmail }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; initialEmail: string }) {
  const org = record(snapshot.organization)
  return <EmailVerificationPanel panel initialEmail={initialEmail} email={stringValue(org.storeEmail)} verified={booleanValue(org.storeEmailVerified)} canChange={snapshot.permissions.includes('vendor.onboarding.manage')} explainError={readableOnboardingError}
    requestCode={async email => {
      const result = record(await requestStoreEmailVerification(email))
      const expiry = formatManilaDateTime(stringValue(result.expiresAt))
      return expiry === '—' ? '' : `Expires at ${expiry}.`
    }}
    confirmCode={async (email, code) => { const updated = await confirmStoreEmailVerification({ email, code }); onSaved(updated); return stringValue(record(updated.organization).storeEmail) }}
    phone={<div className="min-w-0"><Field label="Store phone" name="store_phone" required defaultValue={stringValue(org.storePhone)} inputMode="tel" /><label className="mt-2 flex min-h-11 items-center gap-3 text-sm"><input className="h-5 w-5 accent-action-primary" type="checkbox" onChange={event => { if (event.target.checked) { const field = event.target.form?.elements.namedItem('store_phone'); if (field instanceof HTMLInputElement) field.value = stringValue(record(record(snapshot.verification).owner).phone) } }} />Same as Vendor Owner phone number</label></div>} />
}

function DocumentChecklist({ snapshot, keys, preview, identityLayout = false, twoColumns = false, businessType = '' }: { snapshot: VendorOnboardingSnapshot; keys: string[]; preview: JsonRecord; identityLayout?: boolean; twoColumns?: boolean; businessType?: string }) {
  const context = useContext(PendingDocuments)
  const section = sectionFor(snapshot, 'STORE_VERIFICATION')
  const documents = arrayValue(record(snapshot.verification).documents)
  const identityKey = identityLayout ? keys[0] : undefined
  const pairedId = identityKey !== undefined && keys.length === 2
  const identityScanStatus = identityKey && !context.readOnly ? context.scanStatus?.(identityKey) : undefined
  return <section className={`grid min-w-0 gap-4 ${(identityLayout || twoColumns) && keys.length > 1 ? 'md:grid-cols-2' : ''}`} aria-label="Required evidence">
    <p className="col-span-full flex min-w-0 items-start gap-3 rounded-control border border-border-default bg-surface-canvas px-3 py-2 text-sm leading-6 text-text-secondary">
      <LockKeyhole size={16} className="mt-1 shrink-0" aria-hidden="true" />
      <span>Private JPG, PNG or PDF, up to 10 MB each. Use a clear image with all edges visible.</span>
    </p>
    {(identityScanStatus === 'queued' || identityScanStatus === 'reading') && <div className="col-span-full">
      <DocumentScanProgress scanning={identityScanStatus === 'reading'} pairedId={pairedId} />
    </div>}
    {identityScanStatus === 'filled' && <p role="status" className="col-span-full flex items-center gap-2 rounded-control border border-border-default bg-surface-canvas p-3 text-sm text-text-secondary">
      <UploadStateIcon state="uploaded" />{pairedId ? 'Required details read from ID Front. Review them before submitting.' : 'Required details read. Review them before submitting.'}
    </p>}
    {identityKey && (identityScanStatus === 'unreadable' || identityScanStatus === 'unavailable') && <div className="col-span-full">
      <VerificationScanFailure name={identityKey} unavailable={identityScanStatus === 'unavailable'} identity onRetry={() => context.retryScan?.(identityKey)} busy={context.busy} />
    </div>}
    {keys.map(key => {
      const requirement = section.steps.find(item => item.key === key)
      const resolved = record(preview[key])
      if (resolved.applicable === false || (!Object.keys(resolved).length && requirement?.status === 'NOT_APPLICABLE')) return null
      const label = key === 'lgu_permit' ? businessPermitLabel : key === 'business_registration' ? businessRegistrationLabel(businessType) : key === 'bir_cor' ? 'BIR Certificate of Registration (BIR Form 2303)' : identityLayout ? (key.includes('back') ? 'ID Back' : 'ID Front') : stringValue(resolved.label, requirement?.label ?? statusLabel(key))
      const wasReset = context.resetEvidence?.has(key) && !context.readOnly
      const current = wasReset ? undefined : documents.find(doc => doc.requirementKey === key && !doc.supersededAt)
      const pending = context.pending.find(doc => doc.requirementKey === key)
      const correction = !wasReset && ['CHANGES_REQUIRED', 'REJECTED', 'EXPIRED'].includes(stringValue(current?.status, requirement?.status))
      const locked = context.readOnly || (!wasReset && ['SUBMITTED', 'PENDING_VERIFICATION', ...(context.editing ? [] : ['APPROVED'])].includes(stringValue(current?.status, requirement?.status)))
      const error = context.errors[key]
      const scanStatus = !locked ? context.scanStatus?.(key) : undefined
      const replacementRequired = !locked && (identityLayout ? identityScanStatus : scanStatus) === 'unreadable'
      const level = stringValue(resolved.level, requirement?.level ?? 'REQUIRED')
      const selected = locked || replacementRequired ? null : context.files[key] ?? null
      const saved = !locked && !replacementRequired && pending && (!selected || context.isSaved?.(key)) ? pending : undefined
      const apiBasePath = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'
      const savedFile = saved ? {
        name: stringValue(saved.originalName),
        size: numberValue(saved.byteSize),
        detail: 'Pending Submission',
        preview: <PrivateEvidenceButton key={stringValue(saved.fileId)} apiBasePath={apiBasePath} loadUrl={() => getVendorPrivateFileUrl(stringValue(saved.fileId))} fileName={stringValue(saved.originalName)} variant="secondary">View saved document</PrivateEvidenceButton>,
      } : undefined
      const submittedFile = current ? {
        name: stringValue(current.originalName),
        detail: `${correction ? 'Previous submitted version' : 'Version'} ${numberValue(current.version)} · ${statusLabel(stringValue(current.status))}`,
        preview: <PrivateEvidenceButton key={stringValue(current.fileId)} apiBasePath={apiBasePath} loadUrl={() => getVendorPrivateFileUrl(stringValue(current.fileId))} fileName={stringValue(current.originalName)} variant="secondary">View submitted document</PrivateEvidenceButton>,
      } : undefined
      return <div key={key} role="group" aria-labelledby={`${key}-label`} className={`grid min-w-0 content-start gap-3 rounded-control border p-4 ${error || correction || replacementRequired ? 'border-status-error' : 'border-border-default'}`}>
        <div className="min-w-0">
          <h3 id={`${key}-label`} className="text-sm font-semibold">{label}{['REQUIRED', 'CONDITIONALLY_REQUIRED'].includes(level) && <span aria-hidden="true" className="text-status-error"> *</span>}</h3>
          <p className="mt-1 text-xs text-text-secondary">{statusLabel(level)}</p>
        </div>
        {correction && requirement?.reason && <p className="text-sm text-status-error">Admin reason: {requirement.reason}</p>}
        {!identityLayout && (scanStatus === 'unreadable' || scanStatus === 'unavailable') && <VerificationScanFailure name={key} unavailable={scanStatus === 'unavailable'} busy={context.busy} onRetry={() => context.retryScan?.(key)} />}
        <DocumentUploadField label={label} name={key} file={selected} savedFile={savedFile} submittedFile={submittedFile} readOnly={locked} busy={context.busy} uploading={context.uploadingKey === key} replacementRequired={replacementRequired} error={error} onChange={file => context.select(key, file)} />
        {!locked && correction && !replacementRequired && (pending || selected) && <p className="text-sm">Replacement for version {numberValue(current?.version)}. Submit for Admin Review to send the new version.</p>}
        {!identityLayout && pending && !locked && (scanStatus === 'queued' || scanStatus === 'reading') && <DocumentScanProgress scanning={scanStatus === 'reading'} />}
        {pending && !locked && !scanStatus && identityLayout && keys.length > 1 && key === keys[0] && <p role="status" className="text-sm text-text-secondary">Upload ID Back to start scanning.</p>}
        {!identityLayout && pending && !locked && scanStatus === 'filled' && <p role="status" className="text-sm text-text-secondary">Required details read. Review them before submitting.</p>}
      </div>
    })}
  </section>
}

function VerificationScanFailure({ name, unavailable, identity = false, busy, onRetry }: { name: string; unavailable: boolean; identity?: boolean; busy: boolean; onRetry: () => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border-default bg-surface-canvas p-3">
    <div role={unavailable ? 'status' : 'alert'} className="min-w-0">
      <p className="text-sm font-semibold">{unavailable ? 'Scan temporarily unavailable' : identity ? 'Couldn’t read the required ID details' : 'Couldn’t read the required document details'}</p>
      <p className="mt-1 text-sm text-text-secondary">{unavailable ? 'Your files are saved. Try scanning again.' : 'Upload another file with a clearer view of the required details.'}</p>
    </div>
    {unavailable && <Button id={`${name}-retry-scan`} type="button" variant="secondary" disabled={busy} onClick={onRetry}>{identity ? 'Retry ID scan' : 'Retry scan'}</Button>}
  </div>
}

async function uploadVehicleImage(file: File): Promise<string> {
  try {
    const result = record(await uploadVendorMedia('VEHICLE_IMAGE', file, 'Delivery vehicle'))
    const id = stringValue(result.fileId, stringValue(result.id))
    if (!id) throw new Error('The upload did not return a vehicle image. Try again.')
    return id
  } catch (cause) { throw new Error(await readableOnboardingError(cause)) }
}

async function resolveVehicleImage(id: string): Promise<string> {
  const url = stringValue(record(await getVendorPrivateFileUrl(id)).url)
  const blob = await readWebPrivateFile(import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1', url)
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type)) throw new Error('Unsupported vehicle image.')
  return URL.createObjectURL(blob)
}

function SetupWorkspace({ snapshot, onSaved, onRefresh }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; onRefresh: () => Promise<void> }) {
  return <SetupForm snapshot={snapshot} onSaved={onSaved} onRefresh={onRefresh} />
}

function operatingDays(value: unknown): StoreOperatingDay[] {
  const saved = Array.isArray(value) ? value : []
  return emptyStoreSchedule().map(day => {
    const item = saved.find(row => row && typeof row === 'object' && ('dayOfWeek' in row ? row.dayOfWeek : 'day_of_week' in row ? row.day_of_week : null) === day.dayOfWeek)
    if (!item || typeof item !== 'object') return day
    const row = record(item)
    const status = stringValue(row.status)
    return { ...day, status: status === 'OPEN' || status === 'CLOSED' ? status : '', opensAt: stringValue(row.opensAt, stringValue(row.opens_at)), closesAt: stringValue(row.closesAt, stringValue(row.closes_at)) }
  })
}

function SetupForm({ snapshot, onSaved, onRefresh }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; onRefresh: () => Promise<void> }) {
  const location = useLocation()
  const org = record(snapshot.organization)
  const setup = record(snapshot.setup)
  const progress = record(setup.formState)
  const profile = record(setup.profile)
  const formRef = useRef<HTMLFormElement>(null)
  const saving = useRef(false)
  const editRevision = useRef(0)
  const failedRevision = useRef(-1)
  const pendingImages = useRef(new Set<string>())
  const delivery = record(setup.delivery)
  const [deliveryErrors, setDeliveryErrors] = useState<Record<string, Record<string, string>>>({})
  const [vehicles, setVehicles] = useState(() => Array.isArray(progress.vehicles) ? arrayValue(progress.vehicles).map(row => {
    const vehicle = emptyDeliveryVehicle()
    for (const key of Object.keys(vehicle) as (keyof typeof vehicle)[]) {
      if (key === 'active') vehicle.active = row.active !== false
      else if (typeof row[key] === 'string') Object.assign(vehicle, { [key]: row[key] })
    }
    if (typeof row.id === 'string') vehicle.id = row.id
    return vehicle
  }) : arrayValue(setup.vehicles).length ? arrayValue(setup.vehicles).map(vehicleDraft) : [emptyDeliveryVehicle()])
  const [vehiclesTouched, setVehiclesTouched] = useState(false)
  const payment = record(setup.payment)
  const [step, setStep] = useState(() => {
    const requested = setupStepIndex(new URLSearchParams(location.search).get('step'))
    return requested >= 0 ? requested : resumeOnboardingStep(setupSteps, sectionFor(snapshot, 'STORE_SETUP'))
  })
  const [dirty, setDirty] = useState(false)
  const [schedule, setSchedule] = useState<StoreOperatingDay[]>(() => operatingDays(progress.operatingScheduleDraft ?? setup.operating_schedule))
  const [scheduleTouched, setScheduleTouched] = useState(Boolean(progress.operatingScheduleDraft))
  const [scheduleErrors, setScheduleErrors] = useState<Record<number, string>>({})
  const [servicesCapability, setServicesCapability] = useState(stringValue(profile.fulfillmentMethod))
  const [bulkCapability, setBulkCapability] = useState(profile.bulkCapability === true ? 'yes' : profile.bulkCapability === false ? 'no' : '')
  const deliveryRequired = ['VENDOR_DELIVERY', 'BOTH'].includes(servicesCapability)
  const initialStoreName = savedPublicStoreName(snapshot)
  const [preview, setPreview] = useState({ name: initialStoreName, description: stringValue(profile.description) })
  const [busy, setBusy] = useState(false)
  useAutomaticRefresh(onRefresh, { enabled: !dirty && !busy && step === 1 })
  const navigate = useNavigate()
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  async function save(force = false): Promise<boolean> {
    if (!dirty && !force) return true
    if (saving.current || !formRef.current) return false
    if (vehicles.some(vehicle => pendingImages.current.has(vehicle.key))) { setMessage({ tone: 'error', text: 'Wait for the vehicle image upload to finish, or retry the failed upload before leaving.' }); return false }
    const scheduleIssues = scheduleTouched ? storeScheduleErrors(schedule) : {}
    if (scheduleTouched) setScheduleErrors(scheduleIssues)
    const revision = editRevision.current
    saving.current = true; setBusy(true); setMessage(null)
    const data = new FormData(formRef.current)
    const fulfillment = stringValue(data.get('fulfillment_method'))
    const draft: import('@materyalph/api-client-ts').VendorSetupDraft = { organizationLockVersion: numberValue(org.lockVersion, 1), draftLockVersion: numberValue(arrayValue(snapshot.drafts).find(item => item.workstream === 'STORE_SETUP')?.lockVersion, 0), publicStoreName: stringValue(data.get('public_store_name')).trim(), description: stringValue(data.get('description')).trim() || null, bulkCapability: data.get('bulk_capability') === 'yes', fulfillmentMethod: fulfillment as NonNullable<import('@materyalph/api-client-ts').VendorSetupDraft['fulfillmentMethod']> }
    if (!fulfillment) delete draft.fulfillmentMethod
    if (fulfillment !== stringValue(profile.fulfillmentMethod)) draft.vendorDeliveryEnabled = false
    if (!data.has('bulk_capability')) delete draft.bulkCapability
    if (scheduleTouched && !Object.keys(scheduleIssues).length) draft.operatingSchedule = schedule.map(day => ({ dayOfWeek: day.dayOfWeek, status: day.status as 'OPEN' | 'CLOSED', opensAt: day.status === 'OPEN' ? day.opensAt : null, closesAt: day.status === 'OPEN' ? day.closesAt : null }))
    if (['VENDOR_DELIVERY', 'BOTH'].includes(fulfillment)) {
      draft.delivery = { coverageNotes: stringValue(delivery.coverageNotes) || null }
      if (vehiclesTouched) {
        const issues = Object.fromEntries(vehicles.map(vehicle => [vehicle.key, vehicleErrors(vehicle)]))
        if (Object.values(issues).every(errors => Object.keys(errors).length === 0)) draft.vehicles = vehicles.map(vehiclePayload)
      }
    }
    draft.formState = JSON.stringify({ ...(!draft.vehicles && (vehiclesTouched || Array.isArray(progress.vehicles)) ? { vehicles } : {}), ...(scheduleTouched && Object.keys(scheduleIssues).length ? { operatingScheduleDraft: schedule } : {}) })
    try { const updated = await saveVendorSetupDraft(draft); onSaved(updated); if (editRevision.current === revision) { if (draft.vehicles) { setVehicles(arrayValue(record(updated.setup).vehicles).map(vehicleDraft)); setVehiclesTouched(false) } setDirty(false); if (!Object.keys(scheduleIssues).length) { setScheduleTouched(false); setScheduleErrors({}) } setMessage({ tone: 'success', text: Object.keys(scheduleIssues).length ? 'Draft saved; complete Store Operation to apply its hours.' : 'Saved' }) }; return editRevision.current === revision } catch (cause) {
      failedRevision.current = revision
      if (cause instanceof ResponseError && cause.response.status === 409) await onRefresh()
      const fields = await onboardingFieldErrors(cause)
      const mapping: Record<string, string> = { vehicle_category: 'category', vehicle_type: 'type', custom_type_name: 'customType', name: 'name', brand: 'brand', capacity_kg: 'weight', number_available: 'count', mixer_capacity_m3: 'mixer', cargo_length_m: 'length', cargo_width_m: 'width', cargo_height_m: 'height', heavy_classification: 'heavy', base_fee_centavos: 'baseFee', per_km_centavos: 'perKm', mobilization_fee_centavos: 'mobilizationFee', mobilization_basis: 'mobilizationBasis', image_file_id: 'imageId' }
      const errors: Record<string, Record<string, string>> = {}
      for (const [field, message] of Object.entries(fields)) {
        const match = /^vehicles\.(\d+)\.(.+)$/.exec(field)
        const vehicle = match ? vehicles[Number(match[1])] : undefined
        const name = match?.[2] ? mapping[match[2]] : undefined
        if (vehicle && name) errors[vehicle.key] = { ...errors[vehicle.key], [name]: message }
      }
      if (Object.keys(errors).length) { setDeliveryErrors(errors); setStep(1) }
      setMessage({ tone: 'error', text: `Failed to save. ${await readableOnboardingError(cause)}` })
      return false
    } finally { saving.current = false; setBusy(false) }
  }

  async function activateDelivery() {
    if (dirty || busy || !snapshot.setup.deliverySetup?.ready) return
    setBusy(true); setMessage(null)
    try {
      const updated = await saveVendorSetupDraft({ organizationLockVersion: numberValue(org.lockVersion, 1), draftLockVersion: numberValue(arrayValue(snapshot.drafts).find(item => item.workstream === 'STORE_SETUP')?.lockVersion, 0), vendorDeliveryEnabled: true })
      onSaved(updated); setMessage({ tone: 'success', text: 'Vendor Delivery activated. New delivery orders still require Store Activation.' })
    } catch (cause) { setMessage({ tone: 'error', text: await readableOnboardingError(cause) }) }
    finally { setBusy(false) }
  }

  const saveDraft = useSerializedDraftSave(save)
  const autoSave = useRef(saveDraft)
  autoSave.current = saveDraft
  useEffect(() => {
    if (!dirty || busy || pendingImages.current.size || failedRevision.current === editRevision.current) return
    const timer = window.setTimeout(() => { void autoSave.current() }, 650)
    return () => window.clearTimeout(timer)
  }, [dirty, busy, preview, vehicles, vehiclesTouched, servicesCapability, bulkCapability, schedule])

  return <><OnboardingNavigationGuard unsaved={dirty || busy || pendingImages.current.size > 0} save={saveDraft} /><OnboardingFlow autosave steps={setupSteps} current={step} onStep={next => { if (step === 3 && next > step && Object.keys(storeScheduleErrors(schedule)).length) { setScheduleErrors(storeScheduleErrors(schedule)); setMessage({ tone: 'error', text: 'Set a valid state and hours for every day before reviewing Store Setup.' }); return } if (!dirty) { setStep(next); return }; void saveDraft().then(saved => { if (saved) setStep(next) }) }} section={sectionFor(snapshot, 'STORE_SETUP')} busy={busy} actions={<><Button type="button" variant="secondary" disabled={busy} onClick={() => navigate('/dashboard')}>{busy ? 'Saving…' : 'Finish Later'}</Button>
      {step === 4 && <SetupCompletion snapshot={snapshot} onSaved={onSaved} dirty={dirty || busy || (deliveryRequired && vehicles.some(vehicle => Object.keys(vehicleErrors(vehicle)).length > 0))} />}</>}>
    {(busy || message) && <div className="mb-5" role="status" aria-live="polite">{busy ? <StatusMessage tone="info">Saving...</StatusMessage> : message && <><StatusMessage tone={message.tone}>{message.text}</StatusMessage>{message.tone === 'error' && <Button type="button" variant="secondary" className="mt-3" onClick={() => void saveDraft()}>Retry save</Button>}</>}</div>}
    <form ref={formRef} id="setup-draft" noValidate onChange={event => { if (event.target instanceof HTMLInputElement && event.target.type === 'file') return; editRevision.current += 1; setDirty(true); const data = new FormData(event.currentTarget); setPreview({ name: stringValue(data.get('public_store_name')), description: stringValue(data.get('description')) }) }} onSubmit={event => { event.preventDefault(); void saveDraft() }}><fieldset className="min-w-0">
      <OnboardingStepContent active={step === 0}><div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"><div className="min-w-0"><FormSection title="Store information" description="Introduce your store to Buyers. Your profile appears after Store Activation."><div className="grid gap-5"><Field label="Public store name" name="public_store_name" defaultValue={initialStoreName} maxLength={180} required /><div className="grid gap-2 text-sm font-semibold"><label htmlFor="description">Store description</label><p className="text-xs font-normal text-text-secondary">Required for Public Store Profile completion.</p><textarea className="min-h-32 w-full rounded-control border border-border-default bg-surface-primary px-3 py-3 text-base font-normal" id="description" name="description" maxLength={3000} required defaultValue={stringValue(profile.description)} /></div></div></FormSection><div className="mt-8 border-t border-border-default pt-6"><MediaUploader embedded snapshot={snapshot} onRefresh={onRefresh} beforeUpload={() => saveDraft(dirty || !profile.publicStoreName)} /></div></div><StoreProfilePreview snapshot={snapshot} profile={preview} /></div></OnboardingStepContent>
      <OnboardingStepContent active={step === 1}>
        <div className="grid gap-8">
          <div>
            <ChoiceField legend="Bulk Order Capability" description="Choose the procurement types your store can support." name="bulk_capability" value={bulkCapability} onChange={setBulkCapability} required options={[
              { value: 'yes', label: 'Yes', description: 'Eligible for Item-Based and Project-Based procurement.' },
              { value: 'no', label: 'No', description: 'Eligible for Item-Based procurement only.' },
            ]} />
            <p className="mt-3 text-sm leading-6 text-text-secondary">Changes apply to future procurement eligibility. Accepted orders stay unchanged. Bulk capability does not enable competitive RFQ bidding, auctions or automatic vendor competition.</p>
          </div>
          <div className="border-t border-border-default pt-6">
            <ChoiceField legend="Services Capability" description="Choose how Buyers can receive their orders." name="fulfillment_method" value={servicesCapability} onChange={value => {
              if (value === 'SELF_PICKUP' && (snapshot.setup.deliverySetup?.activeDeliveryObligations ?? 0) > 0) { setMessage({ tone: 'error', text: 'Complete active delivery obligations before switching to Self-Pickup Only.' }); return }
              setServicesCapability(value)
            }} required options={[
              { value: 'SELF_PICKUP', label: 'Self-Pickup Only', description: 'Buyers collect their orders. Fulfillment Staff and delivery vehicles are not required.' },
              { value: 'VENDOR_DELIVERY', label: 'Vendor Delivery Only', description: 'Your store delivers orders. Active Fulfillment Staff and an eligible registered vehicle are required.' },
              { value: 'BOTH', label: 'Both (Self-Pickup & Vendor Delivery)', description: 'Offer pickup and delivery. Vendor Delivery Setup must be complete before delivery activation.' },
            ]} />
            <p className="mt-4 text-sm leading-6 text-text-secondary" role="status">{servicesCapability === 'SELF_PICKUP' ? 'Delivery Configuration: Not applicable for Self-Pickup only.' : deliveryRequired ? 'Complete Delivery Configuration below before Store Activation.' : 'Select a service to see whether Delivery Configuration is required.'}</p>
          </div>
        </div>
      </OnboardingStepContent>
      <OnboardingStepContent active={step === 1}>
        <fieldset hidden={!deliveryRequired} disabled={!deliveryRequired} className="mt-6 min-w-0">
          <VendorDeliveryConfiguration state={snapshot.setup.deliverySetup}
            vehicles={<DeliveryVehicles embedded onImagePending={(key, pending) => { if (pending) pendingImages.current.add(key); else pendingImages.current.delete(key) }} errors={deliveryErrors} vehicles={vehicles} onChange={next => { editRevision.current += 1; setVehicles(next); setVehiclesTouched(true); setDirty(true) }} uploadImage={uploadVehicleImage} resolveImage={resolveVehicleImage} coverageKm={numberValue(delivery.maximumDistanceKm, 50)} />}
            staffAction={snapshot.permissions.includes('staff.manage') && <FulfillmentStaffInvitationLink />}
            locationAction={<Link to="/onboarding/verification" className="inline-flex min-h-11 items-center text-text-action underline">Update store location</Link>}
            activationAction={<Button type="button" variant="secondary" disabled={busy || dirty || !snapshot.setup.deliverySetup?.ready || snapshot.setup.deliverySetup.enabled} onClick={() => void activateDelivery()}>{snapshot.setup.deliverySetup?.enabled ? 'Vendor Delivery activated' : 'Activate Vendor Delivery'}</Button>} />
        </fieldset>
      </OnboardingStepContent>
    </fieldset></form>

    <OnboardingStepContent active={step === 2}><XenditConnection
      status={stringValue(payment.connectionStatus, 'NOT_CONNECTED')}
      providerStatus={stringValue(payment.providerStatus)}
      lastError={stringValue(payment.lastErrorCode)}
      accountSuffix={stringValue(payment.accountSuffix)}
      canConfigure={snapshot.permissions.includes('vendor.payment.configure')}
      describeError={readableOnboardingError}
      connect={async () => {
        if (dirty && !await saveDraft()) throw new Error('Save your Store Setup changes before connecting Xendit.')
        try { return await connectVendorPayment() } finally { await onRefresh() }
      }}
      reconcile={async () => {
        try { return await reconcileVendorPaymentConnection() } finally { await onRefresh() }
      }}
    /></OnboardingStepContent>
    <OnboardingStepContent active={step === 3}><StoreOperationSchedule days={schedule} errors={scheduleErrors} onChange={next => { editRevision.current += 1; setSchedule(next); setScheduleTouched(true); setDirty(true); setScheduleErrors({}) }} /></OnboardingStepContent>
    <OnboardingStepContent active={step === 4}><p className="mb-5 text-sm leading-6 text-text-secondary">Review the saved setup below. Completion requires a valid weekly schedule and confirmed TEST payment connection. Store Activation remains a separate gate.</p>{dirty && <StatusMessage tone="info">Your changes will save when you continue or finish later.</StatusMessage>}<ReviewDetails items={[["Public store name", stringValue(profile.publicStoreName)], ["Services Capability", statusLabel(stringValue(profile.fulfillmentMethod))], ["Bulk Order Capability", profile.bulkCapability === true ? 'Yes — Item-Based and Project-Based' : profile.bulkCapability === false ? 'No — Item-Based only' : 'Not configured'], ["TEST payment connection", statusLabel(stringValue(payment.connectionStatus, 'UNVERIFIED'))]]} /><StoreHours days={operatingDays(record(snapshot.setup).operating_schedule)} /></OnboardingStepContent>
  </OnboardingFlow></>
}

function MediaUploader({ snapshot, onRefresh, beforeUpload, embedded = false }: { snapshot: VendorOnboardingSnapshot; onRefresh: () => Promise<void>; beforeUpload?: () => Promise<boolean>; embedded?: boolean }) {
  const setup = record(snapshot.setup)
  const media = arrayValue(setup.media)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [retry, setRetry] = useState<{ kind: 'LOGO' | 'BANNER'; file: File } | null>(null)
  const [uploadingKind, setUploadingKind] = useState<'LOGO' | 'BANNER' | null>(null)
  const [uploadedKind, setUploadedKind] = useState<'LOGO' | 'BANNER' | null>(null)
  async function upload(kind: 'LOGO' | 'BANNER', file: File | undefined, input?: HTMLInputElement) {
    if (!file) return
    setBusy(true); setUploadingKind(kind); setUploadedKind(null); setMessage(null); setRetry(null)
    try {
      if (beforeUpload && !await beforeUpload()) { setRetry({ kind, file }); setMessage('Save the current profile changes, then retry the upload.'); return }
      await uploadVendorMedia(kind, file, kind === 'LOGO' ? 'Store logo' : 'Store banner'); setUploadedKind(kind); await onRefresh(); setMessage(`${statusLabel(kind)} uploaded.`)
    } catch (cause) { setRetry({ kind, file }); setMessage(await readableOnboardingError(cause)) } finally { setBusy(false); setUploadingKind(null); if (input) input.value = '' }
  }
  async function remove(mediaId: string) {
    setBusy(true); setMessage(null)
    try { await removeVendorMedia(mediaId); await onRefresh(); setMessage('Image removed.') }
    catch (cause) { setMessage(`Failed to remove image. ${await readableOnboardingError(cause)}`) }
    finally { setBusy(false); setUploadedKind(null) }
  }
  return <section className={embedded ? '' : 'mp-card mp-card-padded'} aria-labelledby="media-title">
    <div className="flex items-start gap-3"><ImagePlus className="mt-1 shrink-0 text-text-action" size={22} aria-hidden="true" /><div><h2 id="media-title" className="text-lg font-semibold">Store media</h2><p className="mt-2 text-sm leading-6 text-text-secondary">A logo and banner are required for Public Store Profile completion. Save your profile details before uploading. JPEG, PNG or WebP images are supported.</p></div></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{(['LOGO', 'BANNER'] as const).map(kind => {
      const current = media.filter(item => stringValue(item.kind) === kind).at(-1)
      const uploaded = Boolean(current) || uploadedKind === kind
      const uploadState = uploadingKind === kind ? 'uploading' : uploaded ? 'uploaded' : 'idle'
      return <div className="min-w-0 rounded-control border border-border-default p-4" key={kind}>
        <p className="font-semibold">{statusLabel(kind)}</p><StoreMediaPreview media={current} kind={kind} />
        <p className="mt-1 text-sm text-text-secondary">{uploaded ? 'Asset uploaded' : 'No asset uploaded'}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-default px-4 text-sm font-semibold hover:bg-brand-orange-50 focus-within:ring-2 focus-within:ring-focus-ring"><UploadStateIcon state={uploadState} />{uploadingKind === kind ? 'Uploading…' : uploaded ? 'Change image' : 'Upload image'}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => void upload(kind, event.target.files?.[0], event.currentTarget)} /></label>
          {current && <Button type="button" variant="secondary" disabled={busy} onClick={() => void remove(stringValue(current.id))}>Remove {kind.toLowerCase()}</Button>}
        </div>
      </div>
    })}</div>
    {message && <div className="mt-4"><StatusMessage tone={retry || message.startsWith('Failed') ? 'error' : 'success'}>{message}</StatusMessage>{retry && <Button className="mt-3" type="button" variant="secondary" disabled={busy} onClick={() => void upload(retry.kind, retry.file)}><UploadStateIcon state={uploadingKind === retry.kind ? 'uploading' : 'idle'} />Retry {retry.kind.toLowerCase()} upload</Button>}</div>}
  </section>
}

function SetupCompletion({ snapshot, onSaved, dirty }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; dirty: boolean }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const completing = useRef(false)
  const setup = record(snapshot.setup)
  const status = stringValue(setup.status, 'NOT_STARTED')
  async function complete() {
    if (completing.current || dirty || status === 'COMPLETED') return
    completing.current = true
    setBusy(true); setMessage(null)
    try { onSaved(await completeVendorSetup({ organizationLockVersion: numberValue(record(snapshot.organization).lockVersion, 1) })); setMessage('Store Setup completed. Activation remains a separate gate.'); navigate('/dashboard') } catch (cause) { setMessage(await readableOnboardingError(cause)) } finally { completing.current = false; setBusy(false) }
  }
  return <>{message && <div className="w-full"><StatusMessage tone={message.includes('completed') ? 'success' : 'error'}>{message}</StatusMessage></div>}<Button disabled={busy || dirty || status === 'COMPLETED'} onClick={() => void complete()}>{busy ? 'Completing…' : status === 'COMPLETED' ? 'Setup completed' : 'Complete Store Setup'} <ArrowRight size={16} aria-hidden="true" /></Button></>
}

function FulfillmentStaffInvitationLink() {
  return <Link to="/team?invite=fulfillment" className={buttonClassName('secondary')}>Invite Fulfillment Staff</Link>
}

export function VendorTeamPage() {
  const location = useLocation()
  const inviteFulfillment = new URLSearchParams(location.search).get('invite') === 'fulfillment'
  const { snapshot, loading, error, refresh } = useOnboardingSnapshot()
  useAutomaticRefresh(refresh, { enabled: !!snapshot?.permissions.includes('staff.manage') })
  const verification = useAccountVerification({ api: teamAccountsApi, portal: 'vendors', explainError: readableOnboardingError, enabled: !!snapshot?.permissions.includes('staff.manage') })
  if (loading && !snapshot) return <VendorShell navigationData={snapshot} activeHref="/team" accountLabel="Vendor team"><LoadingState /></VendorShell>
  if (error && !snapshot) return <VendorShell navigationData={snapshot} activeHref="/team" accountLabel="Vendor team"><ErrorState message={error} onRetry={() => void refresh()} /></VendorShell>
  if (!snapshot) return null
  if (!snapshot.permissions.includes('staff.manage')) return <Navigate to="/dashboard" replace />
  return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/team" accountLabel="Vendor team"><div className="mx-auto max-w-[1600px] space-y-6"><PageHeader eyebrow="Store Management" title="Team Accounts" description="Manage your store’s people, roles and account access." />
    <section className="min-w-0"><VendorTeamInvitations initialInvitationRole={inviteFulfillment ? 'FULFILLMENT' : undefined} organizationName={stringValue(record(snapshot.organization).storeName, 'Your store')} verifyChange={verification.verify} canInviteManager={snapshot.permissions.includes('managers.manage')} invite={inviteVendorTeamMember} deleteInvitation={snapshot.permissions.includes('managers.manage') ? deleteVendorTeamInvitation : undefined} list={listVendorTeamInvitations} explainError={readableOnboardingError}><VendorTeamMembers list={listVendorTeamMembers} explainError={readableOnboardingError} canManageManagers={snapshot.permissions.includes('managers.manage')} update={updateVendorTeamMember} deleteAccount={snapshot.permissions.includes('managers.manage') ? deleteVendorTeamMember : undefined} changeStatus={changeVendorTeamMemberStatus} changeDelegation={changeVendorTeamMemberDelegation} verifyChange={verification.verify} /></VendorTeamInvitations></section>{snapshot.permissions.includes('staff.delegate') && <StaffDisputeSetting snapshot={snapshot} refresh={refresh} verifyChange={verification.verify} />}<VendorDeliverySetup hideWhenReady method={snapshot.setup.deliverySetup?.fulfillmentMethod ?? ''} state={snapshot.setup.deliverySetup} vehicleAction={<Link to="/vehicles" className="inline-flex min-h-11 items-center text-text-action underline">Manage Vehicles</Link>} />{verification.dialog}</div></VendorShell>
}
function StaffDisputeSetting({ snapshot, refresh, verifyChange }: { snapshot: VendorOnboardingSnapshot; refresh: () => Promise<unknown>; verifyChange: RequestAccountVerification }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const org = record(snapshot.organization)
  return <section className="space-y-3 border-t border-border-default pt-6"><h2 className="text-lg font-semibold">Staff dispute access</h2><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-action-primary" checked={booleanValue(org.staffDisputesEnabled, true)} disabled={busy} onChange={async event => { if (busy) return; const enabled = event.target.checked; setBusy(true); setMessage(null); try { if (!await verifyChange(`Authenticate ${enabled ? 'enabling' : 'disabling'} staff dispute access`)) return; await changeVendorStaffDisputes(enabled, numberValue(org.lockVersion, snapshot.lockVersion)); await refresh() } catch (error) { setMessage(await readableOnboardingError(error)) } finally { setBusy(false) } }} />Allow staff to handle disputes and appeals</label><p className="text-sm text-text-secondary">Applies to Store Staff and Customer Service Staff. Enabled by default. Authentication is required each time you change this setting.</p>{message && <StatusMessage tone="error">{message}</StatusMessage>}</section>
}

export function VendorAccountPage() {
  return <VendorShell activeHref="/settings" accountLabel="Vendor account"><AccountWorkspace embedded portal="vendors" basePath={import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'} loginPath="/login" renderQr={uri => <QRCodeSVG value={uri} title="Authenticator setup QR code" />} /></VendorShell>
}

export function VendorStoreProfilePage() {
  const businessSave = useRef<(() => Promise<boolean>) | null>(null)
  const configurationSave = useRef<(() => Promise<boolean>) | null>(null)
  const registerBeforeLeave = useCallback((save: (() => Promise<boolean>) | null) => { businessSave.current = save }, [])
  const registerConfigurationSave = useCallback((save: (() => Promise<boolean>) | null) => { configurationSave.current = save }, [])
  const { snapshot, loading, error, refresh, setSnapshot } = useOnboardingSnapshot()
  const storeScore = useSidebarScore(snapshot?.permissions, record(snapshot?.activation).status === 'ACTIVE')
  if (loading && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/store-profile" accountLabel="Vendor account"><LoadingState /></VendorShell>
  if (error && !snapshot) return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/store-profile" accountLabel="Vendor account"><ErrorState message={error} onRetry={() => void refresh()} /></VendorShell>
  if (!snapshot) return null
  if (!snapshot.permissions.includes('vendor.onboarding.submit')) return <VendorShell navigationData={snapshot} activeHref="/store-profile" accountLabel="Store Profile"><PageHeader eyebrow="Store Management" title="Store Profile" description="Your store’s public profile and business information." /><p className="mt-4">{stringValue(record(snapshot.organization).storeName, 'Your store')}</p><p className="mt-3 text-text-secondary">Your individual account belongs to this Vendor organization. Protected business and ownership details are managed by the Vendor Owner.</p></VendorShell>
  if (record(snapshot.activation).status !== 'ACTIVE') return <Navigate to="/dashboard" replace />
  const org = record(snapshot.organization)
  const profile = record(record(snapshot.setup).profile)
  return <VendorShell refreshError={error} navigationData={snapshot} activeHref="/store-profile" accountLabel={stringValue(org.storeName, 'Your store')}><div className="mx-auto max-w-[1600px] space-y-6"><header className="mp-card mp-card-padded"><div className="mb-5 min-h-24 overflow-hidden rounded-control bg-surface-canvas"><StoreMediaPreview media={arrayValue(record(snapshot.setup).media).filter(item => stringValue(item.kind) === 'BANNER').at(-1)} kind="BANNER" fill /></div><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><div className="w-24 shrink-0"><StoreMediaPreview media={arrayValue(record(snapshot.setup).media).filter(item => stringValue(item.kind) === 'LOGO').at(-1)} kind="LOGO" /></div><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-widest text-text-secondary">Store profile</p><h1 className="mt-2 break-words text-h1 font-semibold">{stringValue(profile.publicStoreName, stringValue(org.storeName, 'Store Profile'))}</h1><p className="mt-2 break-words text-text-secondary">{stringValue(profile.description, 'Your marketplace business profile')}</p>{storeScore && <StoreScoreLine score={storeScore} />}</div><StatusBadge label={record(snapshot.setup).vacationMode === true ? 'Vacation Mode on' : 'Active store'} /></div></header><div className="mp-card mp-card-padded"><SectionWorkspace beforeSectionChange={() => businessSave.current?.() ?? configurationSave.current?.() ?? true} sections={[
    { label: 'Store Information', content: <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"><PublicStoreProfileEditor snapshot={snapshot} onSaved={setSnapshot} /><MediaUploader embedded snapshot={snapshot} onRefresh={refresh} /></div> },
    { label: 'Business Information', content: <StoreBusinessInformation snapshot={snapshot} renderEditor={() => <VerificationForm editing registerBeforeLeave={registerBeforeLeave} snapshot={snapshot} onSaved={setSnapshot} />} /> },
    { label: 'Store Location', content: <StoreLocation snapshot={snapshot} /> },
    { label: 'Vacation Mode', content: <StoreVacationMode snapshot={snapshot} onSaved={setSnapshot} /> },
    { label: 'Operating Hours', content: <StoreOperationEditor snapshot={snapshot} onSaved={setSnapshot} /> },
    { label: 'Fulfillment Configuration', content: <StoreFulfillmentEditor snapshot={snapshot} onSaved={setSnapshot} registerBeforeLeave={registerConfigurationSave} /> },
    ...(snapshot.permissions.includes('organization.delete') ? [{ label: 'Account Deletion', content: <VendorAccountDeletion /> }] : []),
  ]} /></div></div></VendorShell>
}
type ProfileSectionEditorProps = { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void; registerBeforeLeave: (save: (() => Promise<boolean>) | null) => void }

function StoreFulfillmentEditor({ snapshot, onSaved, registerBeforeLeave }: ProfileSectionEditorProps) {
  const profile = record(record(snapshot.setup).profile)
  const [bulk, setBulk] = useState(profile.bulkCapability === true ? 'yes' : profile.bulkCapability === false ? 'no' : '')
  const [method, setMethod] = useState(stringValue(profile.fulfillmentMethod))
  const deliverySetup = snapshot.setup.deliverySetup
  const canConfigurePayments = snapshot.permissions.includes('payments.configure')
  const [paymentSettings, setPaymentSettings] = useState<PhysicalPaymentSettings | null>(null)
  const paymentOptions = { codEnabled: method === 'VENDOR_DELIVERY' || method === 'BOTH', inStoreEnabled: method === 'SELF_PICKUP' || method === 'BOTH' }
  const [paymentLoadError, setPaymentLoadError] = useState<string | null>(null)
  const [paymentLoadAttempt, setPaymentLoadAttempt] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const editRevision = useRef(0)
  useEffect(() => {
    if (!canConfigurePayments) return
    let active = true
    setPaymentLoadError(null)
    void getFinanceOverview().then(overview => {
      if (!active) return
      const settings = section(overview.physicalPayments)
      const saved = { codEnabled: settings.cod_enabled === true, inStoreEnabled: settings.in_store_enabled === true, lockVersion: Number(settings.lock_version ?? 0) }
      setPaymentSettings(saved)
    }).catch(async cause => {
      const text = await readableOnboardingError(cause)
      if (active) setPaymentLoadError(text)
    })
    return () => { active = false }
  }, [canConfigurePayments, paymentLoadAttempt])
  const paymentsDirty = canConfigurePayments && paymentSettings !== null && (paymentOptions.codEnabled !== paymentSettings.codEnabled || paymentOptions.inStoreEnabled !== paymentSettings.inStoreEnabled)
  useAutomaticRefresh(async () => onSaved(await getVendorOnboarding()), { enabled: !busy && !dirty && !paymentsDirty })
  const paymentLoading = canConfigurePayments && paymentSettings === null
  const save = async (deliveryEnabled?: boolean): Promise<boolean> => {
    if (!dirty && !paymentsDirty && deliveryEnabled === undefined) return true
    if (busy) return false
    if (!bulk || !method) { setMessage({ tone: 'error', text: 'Choose bulk order capability and a fulfillment method.' }); return false }
    const revision = editRevision.current
    setBusy(true); setMessage(null)
    let fulfillmentSaved = false
    try {
      if (dirty || deliveryEnabled !== undefined) {
        onSaved(await saveVendorSetupDraft({ organizationLockVersion: numberValue(record(snapshot.organization).lockVersion, 1), draftLockVersion: numberValue(arrayValue(snapshot.drafts).find(item => item.workstream === 'STORE_SETUP')?.lockVersion, 0), bulkCapability: bulk === 'yes', fulfillmentMethod: method as 'SELF_PICKUP' | 'VENDOR_DELIVERY' | 'BOTH', ...(deliveryEnabled !== undefined ? { vendorDeliveryEnabled: deliveryEnabled } : method !== stringValue(profile.fulfillmentMethod) ? { vendorDeliveryEnabled: false } : {}) }))
        fulfillmentSaved = true
        if (editRevision.current === revision) setDirty(false)
      }
      if (paymentsDirty && paymentSettings) setPaymentSettings(await updatePhysicalPayments(paymentSettings.lockVersion, paymentOptions.codEnabled, paymentOptions.inStoreEnabled))
      if (editRevision.current === revision) setMessage({ tone: 'success', text: 'Fulfillment configuration saved. Changes apply to future procurement.' })
      return editRevision.current === revision
    } catch (cause) { setMessage({ tone: 'error', text: `${fulfillmentSaved ? 'Fulfillment saved, but physical payment options were not saved. Retry saving. ' : ''}${await readableOnboardingError(cause)}` }); return false }
    finally { setBusy(false) }
  }
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => { registerBeforeLeave(() => saveRef.current()); return () => registerBeforeLeave(null) }, [registerBeforeLeave])
  return <div className="w-full min-w-0 space-y-6">
    <header className="border-b border-border-default pb-5">
      <h2 className="text-xl font-semibold text-text-strong">Fulfillment and delivery</h2>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-text-secondary">Update how Buyers can procure and receive materials. Existing accepted orders and quotations stay unchanged.</p>
    </header>
    {message && <StatusMessage tone={message.tone}>{message.text}</StatusMessage>}
    <fieldset disabled={busy || paymentLoading} className="grid min-w-0 gap-6">
      <legend className="sr-only">Fulfillment preferences</legend>
      <ChoiceField legend="Bulk Order Capability" description="Choose the procurement types your store can support." name="bulk_capability" value={bulk} onChange={value => { editRevision.current += 1; setBulk(value); setDirty(true) }} required options={[
        { value: 'yes', label: 'Yes', description: 'Eligible for Item-Based and Project-Based procurement.' },
        { value: 'no', label: 'No', description: 'Eligible for Item-Based procurement only.' },
      ]} />
      <div className="border-t border-border-default pt-5">
        <ChoiceField legend="Services Capability" description="Choose how Buyers can receive their orders." name="fulfillment_method" value={method} onChange={value => {
          if (value === method) return
          if (value === 'SELF_PICKUP' && (deliverySetup?.activeDeliveryObligations ?? 0) > 0) { setMessage({ tone: 'error', text: 'Complete active delivery obligations before switching to Self-Pickup Only. You can pause new deliveries.' }); return }
          editRevision.current += 1; setMethod(value); setDirty(true)
        }} required options={[
          { value: 'SELF_PICKUP', label: 'Self-Pickup Only', description: 'Buyers collect their orders. Fulfillment Staff and delivery vehicles are not required.' },
          { value: 'VENDOR_DELIVERY', label: 'Vendor Delivery Only', description: 'Your store delivers orders. Active Fulfillment Staff and an eligible registered vehicle are required.' },
          { value: 'BOTH', label: 'Both (Self-Pickup & Vendor Delivery)', description: 'Offer pickup and delivery. Vendor Delivery Setup must be complete before delivery activation.' },
        ]} />
      </div>
      {(method === 'VENDOR_DELIVERY' || method === 'BOTH') && <VendorDeliveryConfiguration state={deliverySetup}
        vehicles={<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-text-secondary">{deliverySetup?.vehicleReady ? 'Your store has an eligible registered vehicle.' : 'Add or update delivery vehicles in Vehicles.'}</p>
          <Link to="/vehicles" className={buttonClassName('secondary')}>Manage Vehicles</Link>
        </div>}
        staffAction={snapshot.permissions.includes('staff.manage') && <FulfillmentStaffInvitationLink />}
        locationAction={<Link to="/onboarding/verification" className="inline-flex min-h-11 items-center text-text-action underline">Update store location</Link>}
        activationAction={deliverySetup && <Button type="button" variant="secondary" disabled={busy || (!deliverySetup.enabled && !deliverySetup.ready)} onClick={() => void save(!deliverySetup.enabled)}>{deliverySetup.enabled ? 'Pause new deliveries' : 'Activate Vendor Delivery'}</Button>} />}
      {canConfigurePayments && <FinanceSection id="store-physical-payments" layout="split" title="Physical payments" description="Buyers pay you directly. You record what you receive with evidence; a record never confirms an online payment.">
        <PhysicalPaymentOptions {...paymentOptions} disabled />
        <p className="text-sm leading-6 text-text-secondary">Payment options follow Services Capability automatically. Save fulfillment configuration to apply them.</p>
      </FinanceSection>}
    </fieldset>
    {paymentLoading && (paymentLoadError ? <div className="grid gap-3"><StatusMessage tone="error">{paymentLoadError}</StatusMessage><div><Button variant="secondary" onClick={() => setPaymentLoadAttempt(attempt => attempt + 1)}>Retry loading payment options</Button></div></div> : <AsyncLoading compact label="Loading physical payment options…" />)}
    <div className="flex flex-col gap-4 border-t border-border-default pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-text-secondary">Changes apply to future procurement.</p>
      <Button className="w-full sm:w-auto" disabled={busy || paymentLoading || (!dirty && !paymentsDirty)} onClick={() => void save()}>{busy ? 'Saving…' : 'Save fulfillment configuration'}</Button>
    </div>
  </div>
}

function StoreOperationEditor({ snapshot, onSaved }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void }) {
  const saved = operatingDays(record(snapshot.setup).operating_schedule)
  const [editing, setEditing] = useState(false)
  const [days, setDays] = useState<StoreOperatingDay[]>(saved)
  const [errors, setErrors] = useState<Record<number, string>>({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [dialogError, setDialogError] = useState('')
  function openEditor() {
    setDays(saved); setErrors({}); setDialogError(''); setMessage(null); setEditing(true)
  }
  async function save() {
    const nextErrors = storeScheduleErrors(days)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setBusy(true); setDialogError('')
    try {
      onSaved(await saveVendorSetupDraft({ organizationLockVersion: numberValue(record(snapshot.organization).lockVersion, 1), draftLockVersion: numberValue(arrayValue(snapshot.drafts).find(item => item.workstream === 'STORE_SETUP')?.lockVersion, 0), operatingSchedule: days.map(day => ({ dayOfWeek: day.dayOfWeek, status: day.status as 'OPEN' | 'CLOSED', opensAt: day.status === 'OPEN' ? day.opensAt : null, closesAt: day.status === 'OPEN' ? day.closesAt : null })) }))
      setEditing(false)
      setMessage({ tone: 'success', text: 'Store Hours saved to your public Store Profile.' })
    } catch (cause) { setDialogError(await readableOnboardingError(cause)) }
    finally { setBusy(false) }
  }
  return <div className="space-y-6">{message && <StatusMessage tone={message.tone}>{message.text}</StatusMessage>}
    <StoreHours days={saved} action={<Button variant="secondary" aria-label="Edit Store Hours" onClick={openEditor}><Pencil size={16} aria-hidden="true" />Edit</Button>} />
    <FormDialog open={editing} size="wide" title="Edit Store Hours" description="Set when your store normally accepts customers, inquiries and pickups. Times use Philippine time (UTC+8)." busy={busy} onClose={() => setEditing(false)}
      footer={<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button variant="secondary" disabled={busy} onClick={() => setEditing(false)}>Cancel</Button><Button disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save Store Hours'}</Button></div>}>
      <div className="space-y-5">{dialogError && <StatusMessage tone="error">{dialogError}</StatusMessage>}<StoreOperationSchedule showHeading={false} days={days} errors={errors} onChange={next => { setDays(next); setErrors({}) }} /></div>
    </FormDialog>
  </div>
}
function PublicStoreProfileEditor({ snapshot, onSaved }: { snapshot: VendorOnboardingSnapshot; onSaved: (snapshot: VendorOnboardingSnapshot) => void }) {
  const profile = record(record(snapshot.setup).profile)
  const org = record(snapshot.organization)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true); setMessage(null)
    try {
      onSaved(await saveVendorSetupDraft({ organizationLockVersion: numberValue(org.lockVersion, 1), draftLockVersion: numberValue(arrayValue(snapshot.drafts).find(item => item.workstream === 'STORE_SETUP')?.lockVersion, 0), publicStoreName: String(data.get('public_store_name')).trim(), description: String(data.get('description')).trim() || null, publicEmail: String(data.get('public_email')).trim() || null, publicPhone: String(data.get('public_phone')).trim() || null }))
      setMessage({ tone: 'success', text: 'Store Profile saved.' })
    } catch (cause) { setMessage({ tone: 'error', text: await readableOnboardingError(cause) }) }
    finally { setBusy(false) }
  }
  return <form className="grid min-w-0 gap-5" onSubmit={event => void save(event)}><h2 className="text-xl font-semibold">Public store information</h2>{message && <StatusMessage tone={message.tone}>{message.text}</StatusMessage>}<Field label="Store display name" name="public_store_name" defaultValue={stringValue(profile.publicStoreName, stringValue(org.storeName))} maxLength={180} required /><label className="grid gap-2 font-semibold">Store description<textarea name="description" className="min-h-32 rounded-control border border-border-default bg-surface-primary p-3 font-normal" maxLength={3000} defaultValue={stringValue(profile.description)} /></label><div className="grid gap-5 sm:grid-cols-2"><Field label="Public store email" name="public_email" type="email" defaultValue={stringValue(profile.publicEmail)} /><Field label="Public store phone" name="public_phone" defaultValue={stringValue(profile.publicPhone)} maxLength={24} /></div><Button className="w-fit" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save Store Profile'}</Button></form>
}
function ReviewDetails({ items }: { items: [string, string][] }) {
  return <dl className="my-6 grid gap-5 border-y border-border-default py-5 sm:grid-cols-2">{items.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-text-secondary">{label}</dt><dd className="mt-1 break-words font-semibold">{value || 'Not configured'}</dd></div>)}</dl>
}

function StoreProfilePreview({ snapshot, profile }: { snapshot: VendorOnboardingSnapshot; profile: { name: string; description: string } }) {
  const media = arrayValue(record(snapshot.setup).media)
  return <aside className="min-w-0 xl:sticky xl:top-6" aria-labelledby="store-preview-title">
    <h3 id="store-preview-title" className="text-lg font-semibold">Store Profile Preview</h3>
    <p className="mt-2 text-sm leading-6 text-text-secondary">Preview how your Store Profile may appear to Buyers after Store Activation.</p>
    <div className="mt-5 overflow-hidden mp-card">
      <StoreMediaPreview media={media.filter(item => stringValue(item.kind) === 'BANNER').at(-1)} kind="BANNER" storefront />
      <div className="px-5 pb-6">
        <div className="relative -mt-9 mb-4 w-24 rounded-control border-4 border-surface-primary bg-surface-primary"><StoreMediaPreview media={media.filter(item => stringValue(item.kind) === 'LOGO').at(-1)} kind="LOGO" storefront /></div>
        <h4 className="break-words text-xl font-semibold">{profile.name.trim() || 'Your store name'}</h4>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-text-secondary">{profile.description.trim() || 'Your store description will appear here.'}</p>
      </div>
    </div>
    <p className="mt-3 text-xs leading-5 text-text-secondary">Only your store name, description and images appear in this preview.</p>
  </aside>
}

/** `fill` crops a banner to a fixed-height strip edge to edge, as the header shows it; the editor previews keep the whole image. */
function StoreMediaPreview({ media, kind, storefront = false, fill = false }: { media: JsonRecord | undefined; kind: string; storefront?: boolean; fill?: boolean }) {
  const fileId = stringValue(media?.fileId)
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setUrl(null); setFailed(false)
    if (fileId) void getVendorPrivateFileUrl(fileId).then(result => { if (active) setUrl(result.url) }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [fileId, attempt])
  if (!storefront) {
    if (!fileId) return null
    return <div className={fill ? undefined : 'my-3'}>{url && !failed ? <img src={url} alt={stringValue(media?.altText, `Store ${kind.toLowerCase()}`)} className={kind === 'LOGO' ? 'h-24 w-24 object-contain' : fill ? 'h-40 w-full object-cover sm:h-48' : 'max-h-48 w-full object-contain'} onError={() => setFailed(true)} /> : failed ? <Button type="button" variant="secondary" onClick={() => setAttempt(value => value + 1)}>Reload image</Button> : <AsyncLoading compact label="Loading image…" />}</div>
  }
  const size = kind === 'LOGO' ? 'aspect-square w-full max-w-24' : 'aspect-[3/1] w-full'
  return <div className={`${storefront ? '' : 'my-3'} ${size} flex items-center justify-center overflow-hidden bg-surface-canvas`}>
    {fileId && url && !failed ? <img src={url} alt={stringValue(media?.altText, `Store ${kind.toLowerCase()}`)} className={`h-full w-full ${kind === 'LOGO' ? 'object-contain' : 'object-cover'}`} onError={() => setFailed(true)} /> : <div className="grid justify-items-center gap-2 p-2 text-center text-xs text-text-secondary">{kind === 'LOGO' ? <Store size={24} aria-hidden="true" /> : <ImagePlus size={28} aria-hidden="true" />}{!fileId ? <span>{kind === 'LOGO' ? 'Store logo' : 'Store banner'}</span> : failed ? <button type="button" className="min-h-11 px-2 font-semibold text-text-action underline" onClick={() => setAttempt(value => value + 1)}>Reload {kind.toLowerCase()}</button> : <span role="status">Loading image…</span>}</div>}
  </div>
}


