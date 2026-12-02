import { CountBadge } from './count-badge'
import { RateLimitNotice } from './rate-limit-notice'
import { PortalAccountMenu } from './portal-account-menu'
import { ConnectionNotice } from './async-state'
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Bell, Circle, Menu, PanelLeftClose, PanelLeftOpen, Star, X } from 'lucide-react'
import type { PortalIdentity } from './portal-identity'
import './portal-shell.css'
import './portal-patterns.css'

/** `child` indents an item under the preceding one when it belongs to that destination, such as a Users list under its management area. */
export type PortalNavItem = { label: string; href: string; icon?: ReactNode; disabled?: boolean; child?: boolean; updateCount?: number; updateCountLabel?: string }
export type PortalNavSection = { label: string; items: PortalNavItem[] }
/** A published score out of 5 (`value`), or the unpublished state's text when `value` is null. */
export type PortalAccountScore = { name: string; value: string | null; unpublishedLabel: string }

export function PortalShell({
  portalLabel,
  dateLabel,
  sections,
  activeHref,
  accountLabel,
  accountStatus,
  accountAvatarUrl,
  accountScore,
  children,
  headerActions,
  headerNotice,
  notificationUnreadCount = 0,
  homeHref = '/dashboard',
  contentLayout = 'standard',
  onNavigate,
  apiBasePath,
  onSignOut,
  tutorialNavigationOpen = false,
  tutorialAction,
}: {
  tutorialAction?: ReactNode
  tutorialNavigationOpen?: boolean
  apiBasePath?: string
  onSignOut?: () => Promise<void>
  portalLabel: string
  pageTitle: string
  dateLabel?: string
  sections: PortalNavSection[]
  activeHref: string
  accountLabel: string
  accountStatus?: string
  accountAvatarUrl?: string | null
  accountScore?: PortalAccountScore | null
  children: ReactNode
  headerActions?: ReactNode
  headerNotice?: ReactNode
  notificationUnreadCount?: number
  contentLayout?: 'standard' | 'full'
  homeHref?: string
  onNavigate?: (href: string) => void
}) {
  const isAdmin = portalLabel.startsWith('ADMIN')
  const sidebarPreferenceKey = `materyalph:${isAdmin ? 'admin' : 'vendor'}:sidebar-collapsed`
  const [navigationOpen, setNavigationOpen] = useState(false)
  useEffect(() => {
    if (!tutorialNavigationOpen) return
    setNavigationOpen(!window.matchMedia?.('(min-width: 1024px)').matches)
    return () => setNavigationOpen(false)
  }, [tutorialNavigationOpen])
  const [collapsed, setCollapsed] = useState(() => {
    try { return window.sessionStorage.getItem(sidebarPreferenceKey) === 'true' } catch { return false }
  })
  const [profile, setProfile] = useState<PortalIdentity | null>(null)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [tooltip, setTooltip] = useState<{ label: string; top: number; left: number } | null>(null)
  const unreadNotifications = Number.isSafeInteger(notificationUnreadCount) && notificationUnreadCount > 0 ? notificationUnreadCount : 0
  const notificationLabel = unreadNotifications > 0 ? `Notifications, ${unreadNotifications} unread ${unreadNotifications === 1 ? 'notification' : 'notifications'}` : 'Notifications'
  const storeIdentity = !isAdmin && profile?.role === 'OWNER'
  const footerName = storeIdentity ? profile.organizationName || accountLabel : profile?.fullName || accountLabel
  const footerStatus = isAdmin ? profile?.role.replaceAll('_', ' ') || accountStatus : accountStatus
  const scoreText = accountScore ? (accountScore.value ? `${accountScore.name} ${accountScore.value} out of 5` : `${accountScore.name}: ${accountScore.unpublishedLabel}`) : null
  const initials = footerName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  useEffect(() => { setAvatarFailed(false) }, [accountAvatarUrl])
  function showTooltip(element: HTMLElement, label: string) {
    if (!collapsed || !window.matchMedia('(min-width: 1024px)').matches) return
    const box = element.getBoundingClientRect()
    setTooltip({ label, top: Math.min(box.top + box.height / 2, window.innerHeight - 24), left: box.right + 12 })
  }
  function toggleSidebar() {
    const next = !collapsed
    setCollapsed(next)
    setTooltip(null)
    // Store only this presentation preference; storage may be unavailable in private contexts.
    try { window.sessionStorage.setItem(sidebarPreferenceKey, String(next)) } catch { /* The current view still works without persistence. */ }
  }
  useEffect(() => {
    const desktop = window.matchMedia?.('(min-width: 1024px)')
    if (!desktop) return
    const closeDrawer = () => { setNavigationOpen(tutorialNavigationOpen && !desktop.matches); setTooltip(null) }
    desktop.addEventListener('change', closeDrawer)
    return () => desktop.removeEventListener('change', closeDrawer)
  }, [tutorialNavigationOpen])

  function follow(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setNavigationOpen(false)
    setTooltip(null)
    // Account sections on the current page listen for the native hash change.
    const samePageSection = href.includes('#') && href.split('#')[0] === window.location.pathname
    if (onNavigate && !samePageSection && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onNavigate(href) }
  }

  return (
    <div className={`portal-layout ${collapsed ? 'is-collapsed' : ''} bg-surface-canvas text-text-strong`}>
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-50 rounded-control bg-surface-primary px-4 py-3 text-sm font-semibold text-text-action shadow-floating focus:not-sr-only">Skip to content</a>
      <aside id="portal-sidebar" className={`portal-sidebar ${navigationOpen ? 'is-open' : ''} bg-surface-primary`} aria-label={`${portalLabel} navigation`} onKeyDown={event => {
        if (event.key === 'Escape') { setTooltip(null); if (!navigationOpen) return; setNavigationOpen(false); requestAnimationFrame(() => document.getElementById('portal-navigation-toggle')?.focus()) }
        if (navigationOpen && event.key === 'Tab') {
          const targets = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex="0"]')
          const visible = [...targets].filter(element => element.getClientRects().length > 0)
          const first = visible[0], last = visible[visible.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
          if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
        }
      }}>
        <div className="portal-sidebar-content">
          <div className="portal-sidebar-header">
            <a aria-label={`MateryalPH ${portalLabel}`} className="portal-wordmark no-underline" href={homeHref} onClick={event => follow(event, homeHref)}>
              <span className="portal-brand-full"><span className="portal-brand-name">Materyal<span className="text-text-action">PH</span></span><span className="portal-brand-label">{portalLabel}</span></span>
              <span className="portal-brand-short" aria-hidden="true">M<span className="text-text-action">PH</span></span>
            </a>
            <button className="portal-collapse-toggle portal-icon-control" type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} aria-controls="portal-navigation" title={collapsed ? 'Expand sidebar' : undefined} onClick={toggleSidebar}>{collapsed ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}</button>
            <button className="portal-drawer-toggle portal-icon-control" type="button" aria-label="Close navigation" onClick={() => { setNavigationOpen(false); requestAnimationFrame(() => document.getElementById('portal-navigation-toggle')?.focus()) }}><X size={20} aria-hidden="true" /></button>
          </div>
          <nav id="portal-navigation" className="portal-nav" aria-label={`${portalLabel} menu`} onScroll={() => setTooltip(null)}>
            {sections.filter(section => section.items.length > 0).map(section => <section key={section.label} aria-label={section.label}>
              <h2 className="portal-nav-label">{section.label}</h2>
              <div>
                {section.items.map(item => {
                  const count = !item.disabled && typeof item.updateCount === 'number' && Number.isSafeInteger(item.updateCount) && item.updateCount > 0 ? item.updateCount : 0
                  const label = count > 0 ? `${item.label}, ${count} ${item.updateCountLabel ?? 'unread update'}${count === 1 ? '' : 's'}` : item.label
                  const content = <><span className="portal-nav-icon" aria-hidden="true">{item.icon ?? <Circle />}</span><span className="portal-nav-text">{item.label}</span><CountBadge count={count} className="portal-nav-badge" /></>
                  const hints = { 'data-tour': `nav:${item.href}`, onMouseEnter: (event: MouseEvent<HTMLElement>) => showTooltip(event.currentTarget, label), onMouseLeave: () => setTooltip(null), onBlur: () => setTooltip(null) }
                  const rowClass = item.child ? 'portal-nav-row is-child' : 'portal-nav-row'
                  return item.disabled
                    ? <span key={item.href} role="link" tabIndex={0} aria-label={`${item.label}, unavailable`} aria-disabled="true" className={rowClass} {...hints}>{content}</span>
                    : <a key={item.href} className={rowClass} href={item.href} aria-label={label} aria-current={item.href === activeHref ? 'page' : undefined} onClick={event => follow(event, item.href)} {...hints}>{content}</a>
                })}
              </div>
            </section>)}
          </nav>
          {/* Admin identity (name, photo) lives in the top-bar account menu; the sidebar only names the signed-in role. */}
          {isAdmin && footerStatus && <div className="portal-sidebar-footer is-role-only">
            <p className="portal-footer-status">{footerStatus}</p>
          </div>}
          {!isAdmin && <div className="portal-sidebar-footer">
            <div className="portal-footer-account" role="group" aria-label={`Account profile: ${footerName}${footerStatus ? `, ${footerStatus}` : ''}${scoreText ? `, ${scoreText}` : ''}`} onMouseEnter={event => showTooltip(event.currentTarget, footerName)} onMouseLeave={() => setTooltip(null)}>
              <span className="portal-footer-avatar" aria-hidden="true">{accountAvatarUrl && !avatarFailed ? <img src={accountAvatarUrl} alt="" onError={() => setAvatarFailed(true)} /> : initials || '…'}</span>
              <span className="portal-footer-details">
                <span className="portal-footer-name">{footerName}</span>
                {accountScore && <span className="portal-footer-score" title={scoreText ?? undefined}><Star size={13} aria-hidden="true" className={accountScore.value ? 'is-published' : undefined} />{accountScore.value ? <><strong>{accountScore.value}</strong><span>{accountScore.name}</span></> : <span>{accountScore.unpublishedLabel}</span>}</span>}
                {footerStatus && <span className="portal-footer-status">{footerStatus}</span>}
              </span>
            </div>
          </div>}
        </div>
      </aside>
      {collapsed && tooltip && <span className="portal-nav-tooltip" role="tooltip" style={{ top: tooltip.top, left: tooltip.left }}>{tooltip.label}</span>}
      <div className="portal-workspace min-w-0" inert={navigationOpen}>
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-border-default bg-surface-primary px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button id="portal-navigation-toggle" className="portal-drawer-toggle inline-flex min-h-11 min-w-11 items-center justify-center rounded-control text-text-strong" type="button" aria-label="Open navigation" aria-expanded={navigationOpen} aria-controls="portal-sidebar" onClick={() => { setNavigationOpen(true); requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[aria-label="Close navigation"]')?.focus()) }}><Menu size={20} aria-hidden="true" /></button>
            {dateLabel && <p className="text-xs text-text-secondary" aria-label="System date">{dateLabel}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {tutorialAction}
            <a className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-secondary hover:bg-surface-canvas hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring" href="/notifications" aria-label={notificationLabel} title={notificationLabel} aria-current={activeHref === '/notifications' ? 'page' : undefined} onClick={event => follow(event, '/notifications')}>
              <Bell size={20} aria-hidden="true" />
              <CountBadge count={unreadNotifications} className="absolute right-0 top-0" />
            </a>
            {apiBasePath ? <PortalAccountMenu onProfileChange={setProfile} portal={portalLabel.startsWith('ADMIN') ? 'admin' : 'vendors'} basePath={apiBasePath} onNavigate={onNavigate} onSignOut={onSignOut} /> : headerActions}
          </div>
        </header>
        {headerNotice && <div className="border-b border-border-default bg-surface-primary px-4 py-2 sm:px-6 lg:px-8">{headerNotice}</div>}
        <main id="main-content" tabIndex={-1} className={contentLayout === 'full' ? 'portal-page min-w-0 w-full' : 'portal-page mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8'}><ConnectionNotice /><RateLimitNotice />{children}</main>
      </div>
    </div>
  )
}

export function StatusBadge({ label, tone = 'neutral', icon }: { label: string; tone?: 'neutral' | 'warning' | 'success' | 'error' | 'info'; icon?: ReactNode }) {
  const styles = {
    neutral: 'border-border-default bg-surface-primary text-text-secondary',
    warning: 'border-status-warning-border bg-status-warning-surface text-status-warning-text',
    success: 'border-status-success-border bg-status-success-surface text-status-success-text',
    error: 'border-status-error-border bg-status-error-surface text-status-error-text',
    info: 'border-status-info-border bg-status-info-surface text-status-info-text',
  } as const
  return <span className={`inline-flex min-h-8 items-center gap-2 rounded-pill border px-3 text-xs font-semibold ${styles[tone]}`}>{icon ?? <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />}{label}</span>
}

export function ProgressBar({ value, label, name = label }: { value: number; label: string; name?: string }) {
  const bounded = Math.max(0, Math.min(100, value))
  const percent = bounded < 100 ? Math.min(99, Math.round(bounded)) : 100

  return <div className="grid gap-2">
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <p className="text-text-secondary">{label}</p>
      <span className="font-semibold text-text-strong tabular-nums" aria-hidden="true">{percent}%</span>
    </div>
    <div role="progressbar" aria-label={name} aria-valuenow={percent} className="h-2 overflow-hidden rounded-pill bg-surface-raised">
      <div className="h-full rounded-pill bg-brand-orange-600 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${bounded}%` }} />
    </div>
  </div>
}
