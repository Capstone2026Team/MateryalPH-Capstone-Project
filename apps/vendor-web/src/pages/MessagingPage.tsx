import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ResponseError, type ConversationView } from '@materyalph/api-client-ts'
import { AutomatedResponseSettingsDialog, Button, ConversationInbox, StatusMessage, TooltipButton, useNavigationRefresh } from '@materyalph/web-ui'
import { chatApi, loadChatAvatar, readableChatError, watchConversation } from '../lib/messaging-api'
import { useOnboardingSnapshot } from '../lib/vendor-status'
import { ErrorState, LoadingState, VendorShell } from './PhaseThreeVendorPages'
import { ConversationThread } from './ConversationThread'
import { FulfillmentConversationDialog } from './FulfillmentConversationDialog'
import { Bot } from 'lucide-react'

const loadBotSettings = () => chatApi.automatedSettings().catch(async cause => { throw new Error(await readableChatError(cause)) })
const saveBotSettings = (settings: import('@materyalph/api-client-ts').AutomatedResponseSettings, key: string) => chatApi.saveAutomatedSettings(settings, key).catch(async cause => { throw new Error(await readableChatError(cause)) })

export function VendorMessagesPage() {
  const { snapshot, loading, error, refresh } = useOnboardingSnapshot()
  return <VendorShell activeHref="/messages" accountLabel="Vendor" navigationData={snapshot}>
    {loading ? <LoadingState label="Loading messages…" /> : error || !snapshot ? <ErrorState message={error ?? 'Account unavailable.'} onRetry={() => void refresh()} /> : !snapshot.permissions.includes('portal.messages') ? <StatusMessage tone="error">Your role cannot access conversations.</StatusMessage> : <MessagingWorkspace canConfigureBot={snapshot.permissions.includes('messaging.automated_response.configure')} role={snapshot.permissions.includes('quotations.publish') ? 'PUBLISHER' : snapshot.permissions.includes('orders.confirm') ? 'CUSTOMER_SERVICE' : 'FULFILLMENT'} />}
  </VendorShell>
}

export function MessagingWorkspace({ role, canConfigureBot = false }: { role: string; canConfigureBot?: boolean }) {
  const [params, setParams] = useSearchParams()
  const selected = params.get('conversation')
  const [selectedBuyerThreadId, setSelectedBuyerThreadId] = useState<string>()
  const [fulfillmentInquiryId, setFulfillmentInquiryId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rows, setRows] = useState<ConversationView[]>([])
  const [more, setMore] = useState(false)
  const [inboxLoading, setInboxLoading] = useState(true)
  const [inboxError, setInboxError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null)
  const autoSelected = useRef(false)
  const refreshInbox = useRef<() => void>(() => {})
  const loadMoreInbox = useRef<() => void>(() => {})
  useNavigationRefresh(() => refreshInbox.current())
  useEffect(() => {
    let active = true
    let fetching = false
    let pendingFetch = false
    let loadedPages = 1
    let hasMore = false
    setInboxLoading(true); setInboxError(null)
    async function fetchInbox(append = false) {
      if (!active || (append && !hasMore)) return
      if (fetching) { if (!append) pendingFetch = true; return }
      fetching = true
      if (append) { setLoadingMore(true); setLoadMoreError(null) }
      try {
        const items: ConversationView[] = []
        let nextPage = append ? loadedPages + 1 : 1
        let lastPage = nextPage
        let nextHasMore = false
        // Refresh the loaded range together so realtime updates do not discard older rows.
        do {
          const result = await chatApi.list(nextPage)
          if (!active) return
          items.push(...result.items)
          nextHasMore = result.hasMore
          lastPage = nextPage++
        } while (!append && nextHasMore && nextPage <= loadedPages)
        loadedPages = lastPage
        hasMore = nextHasMore
        setRows(current => [...new Map([...(append ? current : []), ...items].map(row => [row.id, row])).values()])
        setMore(hasMore); setInboxError(null); setLoadMoreError(null)
      } catch (e) {
        const message = await readableChatError(e)
        if (active) {
          if (e instanceof ResponseError && [401, 403, 404].includes(e.response.status)) {
            setRows([]); setMore(false); hasMore = false; loadedPages = 1
            setLoadMoreError(null); setInboxError(message)
          } else if (append) setLoadMoreError(message)
          else setInboxError(message)
        }
      }
      finally { fetching = false; if (active) { setInboxLoading(false); setLoadingMore(false); if (pendingFetch) { pendingFetch = false; void fetchInbox() } } }
    }
    refreshInbox.current = () => void fetchInbox()
    loadMoreInbox.current = () => void fetchInbox(true)
    void fetchInbox()
    let stop: (() => void) | undefined
    let live = false
    let quiet = 0
    void watchConversation(null, () => void fetchInbox(), undefined, undefined, value => { live = value }).then(close => { if (active) stop = close; else close() })
    // Realtime pushes changes; poll every 4 seconds only while the socket is down, otherwise every 45.
    const timer = window.setInterval(() => { quiet += 1; if (document.visibilityState === 'visible' && (!live || quiet >= 11)) { quiet = 0; void fetchInbox() } }, 4000)
    const clearSession = () => {
      active = false
      refreshInbox.current = () => {}
      loadMoreInbox.current = () => {}
      stop?.(); window.clearInterval(timer)
      setRows([]); setMore(false); setSettingsOpen(false); setFulfillmentInquiryId(null)
      setInboxLoading(false); setLoadingMore(false); setInboxError(null); setLoadMoreError(null)
    }
    window.addEventListener('materyalph:session-cleared', clearSession)
    return () => { active = false; refreshInbox.current = () => {}; loadMoreInbox.current = () => {}; stop?.(); window.clearInterval(timer); window.removeEventListener('materyalph:session-cleared', clearSession) }
  }, [])

  useEffect(() => {
    if (selected) { autoSelected.current = true; return }
    if (autoSelected.current || inboxLoading || inboxError || !rows[0]) return
    autoSelected.current = true
    const first = rows[0]
    setSelectedBuyerThreadId(first.buyerThreadId)
    setParams(current => {
      if (current.has('conversation')) return current
      const next = new URLSearchParams(current)
      next.set('conversation', first.id)
      return next
    }, { replace: true })
  }, [selected, rows, inboxLoading, inboxError, setParams])

  return <div className="chat-workspace">
    <h1 className="sr-only">Messages</h1>
    <div className={`chat-layout ${selected ? 'has-selection' : ''}`}>
      <aside className="chat-sidebar" aria-label="Conversation inbox">
        <div className="chat-sidebar-heading"><h2>Inbox</h2>{canConfigureBot && <TooltipButton variant="quiet" label="Automated Response Settings" aria-haspopup="dialog" onClick={() => setSettingsOpen(true)}><Bot size={20} aria-hidden="true" /></TooltipButton>}</div>
        {inboxError && <div className="p-4"><StatusMessage tone="error">{inboxError}</StatusMessage><Button variant="quiet" onClick={() => refreshInbox.current()}>Retry inbox</Button></div>}
        {inboxLoading ? <div className="chat-sidebar-scroll"><LoadingState label="Loading inbox…" /></div> : (!inboxError || rows.length > 0) && <ConversationInbox loadAvatar={loadChatAvatar} rows={rows} selected={selected} selectedBuyerThreadId={selectedBuyerThreadId} disabled={busy} hasMore={more} loadingMore={loadingMore} loadMoreError={loadMoreError} onLoadMore={() => loadMoreInbox.current()} onSelect={id => { setSelectedBuyerThreadId(rows.find(row => row.id === id)?.buyerThreadId); setParams({ conversation: id }) }} />}
      </aside>
      <ConversationThread combined={role !== 'FULFILLMENT'} selected={selected} role={role} onBuyerThread={setSelectedBuyerThreadId} onBack={() => { setSelectedBuyerThreadId(undefined); setParams({}) }} obscured={Boolean(fulfillmentInquiryId) || settingsOpen} onBusyChange={setBusy}
        onRead={() => refreshInbox.current()}
        onMessage={() => refreshInbox.current()} onFulfillmentList={setFulfillmentInquiryId} />
    </div>
    {fulfillmentInquiryId && <FulfillmentConversationDialog inquiryId={fulfillmentInquiryId} onClose={() => setFulfillmentInquiryId(null)} />}
    {settingsOpen && <AutomatedResponseSettingsDialog load={loadBotSettings} save={saveBotSettings} onClose={() => setSettingsOpen(false)} />}
  </div>
}
