import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { ChatMessage, ChatQuotationVersion, ConversationDetail, FulfillmentConversationSummary } from '@materyalph/api-client-ts'
import { chatApi, watchConversation } from '../lib/messaging-api'
import { FulfillmentConversationDialog } from './FulfillmentConversationDialog'
import { MessagingWorkspace } from './MessagingPage'

vi.mock('../lib/messaging-api', async original => ({
  ...await original<typeof import('../lib/messaging-api')>(),
  chatApi: { get: vi.fn(), buyerThread: vi.fn(), buyerThreadContexts: vi.fn(), list: vi.fn(), fulfillmentConversations: vi.fn(), send: vi.fn(), read: vi.fn(), typing: vi.fn(), upload: vi.fn(), download: vi.fn(), handlers: vi.fn(), transfer: vi.fn() },
  watchConversation: vi.fn(),
}))

const message: ChatMessage = { id: 'm-2', clientMessageId: 'client-2', body: 'Pickup is ready', kind: 'TEXT', sender: { displayName: 'Buyer', role: 'BUYER' }, sentAt: '2026-10-07T08:00:00Z', mine: false, attachments: [], readByRecipient: false }
function detail(id = 'fulfillment-1', readOnly = false): ConversationDetail {
  return {
    conversation: { id, purpose: id === 'sales-1' ? 'SALES' : 'FULFILLMENT', contextType: 'ITEM_BASED', lockVersion: 1, store: { id: 'store-1', name: 'Supply', verified: true }, buyer: { displayName: 'Buyer One', role: 'BUYER' }, unreadCount: 1,
      channel: `channel-${id}`, lockedReference: {}, updatedAt: '2026-10-07T08:00:00Z', canTransfer: false, fulfillmentEntryEnabled: id !== 'sales-1', readOnly, ...(readOnly ? { readOnlyReason: 'ORDER_COMPLETED' } : {}),
      canListFulfillmentConversations: id === 'sales-1', ...(id === 'sales-1' ? {} : { orderId: 'order-1', orderReference: 'ORD-ONE' }) },
    messages: { items: [{ ...message, body: id === 'sales-1' ? 'Inquiry text' : message.body }], hasMore: false },
    quotations: { versions: [], hasMore: false },
  }
}
const row: FulfillmentConversationSummary = { conversationId: 'fulfillment-1', orderId: 'order-1', orderReference: 'ORD-ONE', orderState: 'READY_FOR_PICKUP', fulfillmentMethod: 'PICKUP', unreadCount: 1, updatedAt: new Date('2026-10-07T08:00:00Z'), readOnly: false }
const stop = vi.fn()
function quotation(version = 1): ChatQuotationVersion {
  return { id: `quote-${version}`, version, latest: true, state: 'PUBLISHED', publishedAt: '2026-10-07T07:00:00Z', expiresAt: '2099-10-08T07:00:00Z', contentHash: 'hash', viewed: false, actions: ['withdraw'],
    content: { lines: [{ variantId: 'cement', description: 'Portland Cement', quantity: '4', unitPriceCentavos: 1700, unitCode: 'bag', taxCategory: 'VAT_12', sourcePriceVersionId: 'price', sourceTaxVersionId: 'tax' }], fulfillmentMethod: 'PICKUP', fulfillmentDate: '2099-10-09', priceSource: 'PRIVATE_TRANSACTION', processingFeeStatus: 'PENDING_PAYMENT_CHANNEL', changes: [], originalChanges: [], commercial: { materialsPayableCentavos: 6800, materialsVatCentavos: 729, vendorDiscountCentavos: 0, deliveryCentavos: 0, nrpcCentavos: 0, commercialTotalCentavos: 6800 } } }
}
beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(watchConversation).mockResolvedValue(stop)
  vi.mocked(chatApi.get).mockImplementation(async id => detail(id))
  vi.mocked(chatApi.buyerThread).mockImplementation((...args) => chatApi.get(...args))
  vi.mocked(chatApi.buyerThreadContexts).mockResolvedValue({ items: [detail('sales-1').conversation], page: 1, hasMore: false })
  vi.mocked(chatApi.list).mockResolvedValue({ items: [detail('sales-1').conversation], page: 1, hasMore: false })
  vi.mocked(chatApi.fulfillmentConversations).mockResolvedValue({ items: [row], page: 1, hasMore: false })
  vi.mocked(chatApi.read).mockResolvedValue({ data: {}, meta: {}, errors: [] })
  vi.mocked(chatApi.typing).mockResolvedValue({ data: {}, meta: {}, errors: [] })
})
afterEach(cleanup)
test('legacy inspection data does not render inspection controls in the Buyer chat', async () => {
  const sales = detail('sales-1')
  sales.messages.items = [{ ...message, body: 'Site inspection requested.', kind: 'SYSTEM' }]
  Object.assign(sales, { siteInspections: [{ id: 'retired-inspection', status: 'REQUESTED', lockVersion: 1,
    listing: { id: 'concrete', displayName: 'Ready-mixed concrete' }, variant: null,
    site: { locationId: 'site', label: 'Slab', kind: 'PROJECT_SITE', formattedAddress: 'Manila' },
    preferredDate: '2026-11-24', buyerNotes: null, scheduledFor: null, vendorNote: null,
    measuredVolumeM3: null, requestedAt: '2026-11-23T00:00:00Z', closedAt: null, free: true,
    actions: { cancel: false, schedule: true, decline: true, complete: false } }] })
  vi.mocked(chatApi.get).mockResolvedValue(sales)
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  expect(await screen.findByText('Site inspection requested.')).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Message' })).toBeEnabled()
  expect(screen.queryByText('Free site inspection')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Schedule visit' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Decline' })).not.toBeInTheDocument()
})

test('handler transfer opens a modal and retains the inquiry composer', async () => {
  const sales = detail('sales-1')
  sales.conversation.canTransfer = true
  vi.mocked(chatApi.get).mockResolvedValue(sales)
  vi.mocked(chatApi.handlers).mockResolvedValue({ data: [{ id: 2, displayName: 'Sam', role: 'STORE_STAFF' }], meta: { page: 1, has_more: false }, errors: [] })
  vi.mocked(chatApi.transfer).mockResolvedValue({ data: {}, meta: {}, errors: [] })
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Keep this reply' } })
  fireEvent.click(screen.getByRole('button', { name: 'Transfer handler' }))
  const modal = await screen.findByRole('dialog', { name: 'Transfer handler' })
  fireEvent.change(within(modal).getByRole('combobox', { name: 'New handler' }), { target: { value: '2' } })
  fireEvent.change(within(modal).getByRole('textbox', { name: 'Transfer reason' }), { target: { value: 'Shift handover' } })
  fireEvent.submit(within(modal).getByRole('combobox').closest('form')!)
  await waitFor(() => expect(chatApi.transfer).toHaveBeenCalledWith('sales-1', 2, sales.conversation.lockVersion, 'Shift handover'))
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Transfer handler' })).not.toBeInTheDocument())
  expect(composer).toHaveValue('Keep this reply')
})
function Location() { return <output aria-label="Location">{useLocation().search}</output> }

test('Vendor timeline opens published terms and shows an incoming Buyer change request without losing the draft', async () => {
  const sales = detail('sales-1')
  sales.conversation.unreadCount = 0
  sales.quotations = { quotation: { id: 'quotation', state: 'PUBLISHED', lockVersion: 3, canDraft: true, canPublish: true }, versions: [quotation()], hasMore: false }
  vi.mocked(chatApi.get).mockResolvedValue(sales)
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Unsent reply' } })
  fireEvent.click(screen.getByRole('button', { name: 'View quotation v1' }))
  const dialog = await screen.findByRole('dialog', { name: 'Quotation v1' })
  expect(within(dialog).getByText('Portland Cement')).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close quotation v1' }))
  expect(composer).toHaveValue('Unsent reply')
  const request = { ...quotation(), state: 'COUNTERED', actions: [], requestedChanges: 'Please change to 3 bags.', changeRequestedAt: '2026-10-07T08:00:00Z', vendorResponseDueAt: '2099-10-08T08:00:00Z' }
  vi.mocked(chatApi.get).mockResolvedValue({ ...sales, quotations: { ...sales.quotations, quotation: { ...sales.quotations.quotation!, state: 'COUNTERED' }, versions: [request] } })
  await act(async () => { vi.mocked(watchConversation).mock.calls.at(-1)![1]() })
  const changes = await screen.findByLabelText('Buyer change request for quotation v1')
  expect(changes).toHaveTextContent('Please change to 3 bags.')
  expect(changes).toHaveTextContent('Vendor response due')
  expect(composer).toHaveValue('Unsent reply')
  expect(screen.getAllByRole('button', { name: 'Revise quotation' })).toHaveLength(2)
})

test('loaded quotation pages and an open historical quotation survive realtime refresh', async () => {
  const sales = detail('sales-1')
  sales.conversation.unreadCount = 0
  const newer = { ...quotation(2), publishedAt: '2026-10-07T07:30:00Z' }
  const older = { ...quotation(), latest: false, state: 'ACCEPTED', actions: [], acceptedOrderId: 'accepted-order' }
  vi.mocked(chatApi.get).mockImplementation(async (_id, _before, page) => ({ ...sales, quotations: { versions: page === 2 ? [older] : [newer], page: page ?? 1, hasMore: page !== 2 } }))
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Earlier quotations' }))
  fireEvent.click(await screen.findByRole('button', { name: 'View quotation v1' }))
  const dialog = await screen.findByRole('dialog', { name: 'Quotation v1' })
  expect(within(dialog).getByRole('link', { name: 'Open accepted order' })).toHaveAttribute('href', '/orders/accepted-order')
  const count = vi.mocked(chatApi.get).mock.calls.length
  await act(async () => { vi.mocked(watchConversation).mock.calls.at(-1)![1]() })
  await waitFor(() => expect(vi.mocked(chatApi.get).mock.calls.length).toBeGreaterThan(count + 1))
  expect(within(dialog).getByText('Portland Cement')).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close quotation v1' }))
  expect(screen.getByRole('button', { name: 'View quotation v1' })).toBeInTheDocument()
})

test('quotation revision follows the current server capability', async () => {
  const sales = detail('sales-1')
  sales.quotations = { quotation: { id: 'quotation', state: 'COUNTERED', lockVersion: 3, canDraft: false, canPublish: false }, versions: [{ ...quotation(), state: 'COUNTERED', actions: [], requestedChanges: 'Please reduce quantity.' }], hasMore: false }
  vi.mocked(chatApi.get).mockResolvedValue(sales)
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  await screen.findByLabelText('Buyer change request for quotation v1')
  expect(screen.queryByRole('button', { name: 'Revise quotation' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Prepare quotation' })).not.toBeInTheDocument()
})

test('quotation history opens in a modal without moving the thread or clearing its draft', async () => {
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Keep this draft' } })
  const body = screen.getByText('Inquiry text').closest('.chat-thread-body')!
  body.scrollTop = 35
  const trigger = screen.getByRole('button', { name: 'Quotation history' })
  trigger.focus(); fireEvent.click(trigger)
  const dialog = await screen.findByRole('dialog', { name: 'Quotation history' })
  expect(within(dialog).getByText('Published quotations and their changes appear here.')).toBeInTheDocument()
  expect(body.contains(dialog)).toBe(false)
  expect(composer).toHaveValue('Keep this draft')
  expect(body.scrollTop).toBe(35)
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close quotation history' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
  expect(body.scrollTop).toBe(35)
  expect(composer).toHaveValue('Keep this draft')
})

test('buyer inquiry retains draft, selection and scroll while its fulfillment popup opens and closes', async () => {
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><Location /><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Unsent inquiry draft' } })
  const body = screen.getByText('Inquiry text').closest('.chat-thread-body')!
  body.scrollTop = 35
  const trigger = screen.getByRole('button', { name: 'Fulfillment conversations' })
  trigger.focus(); fireEvent.click(trigger)
  const dialog = await screen.findByRole('dialog', { name: 'Fulfillment conversations' })
  fireEvent.click(await within(dialog).findByRole('button', { name: /ORD-ONE/ }))
  await within(dialog).findByText('Pickup is ready')
  expect(within(dialog).queryByRole('button', { name: 'Quotation history' })).not.toBeInTheDocument()
  expect(within(dialog).queryByRole('button', { name: 'Attach product' })).not.toBeInTheDocument()
  expect(screen.getByLabelText('Location')).toHaveTextContent('?conversation=sales-1')
  expect(composer).toHaveValue('Unsent inquiry draft')
  expect(body.scrollTop).toBe(35)
  fireEvent.click(within(dialog).getByRole('button', { name: 'Back to conversations' }))
  await within(dialog).findByRole('button', { name: /ORD-ONE/ })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close fulfillment conversations' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
  expect(composer).toHaveValue('Unsent inquiry draft')
  expect(stop).toHaveBeenCalled()
})

test('list supports pagination, empty and retry states; completed history has no composer', async () => {
  vi.mocked(chatApi.fulfillmentConversations).mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce({ items: [row], page: 1, hasMore: true })
    .mockResolvedValueOnce({ items: [], page: 2, hasMore: false })
    .mockResolvedValue({ items: [{ ...row, readOnly: true, orderState: 'COMPLETED' }], page: 1, hasMore: false })
  vi.mocked(chatApi.get).mockResolvedValue(detail('fulfillment-1', true))
  render(<MemoryRouter><FulfillmentConversationDialog inquiryId="sales-1" onClose={vi.fn()} /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  await screen.findByRole('button', { name: /ORD-ONE/ })
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  await screen.findByText(/No fulfillment conversations yet/)
  expect(chatApi.fulfillmentConversations).toHaveBeenLastCalledWith('sales-1', 2)
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  fireEvent.click(await screen.findByRole('button', { name: /ORD-ONE/ }))
  await screen.findByText(/Fulfillment messages are read-only/)
  expect(screen.queryByRole('textbox', { name: 'Message' })).not.toBeInTheDocument()
})

test('an old fulfillment link opens history inside the writable Buyer chat and preserves its reply', async () => {
  const sales = detail('sales-1')
  sales.conversation.buyerThreadId = 'buyer-one'
  vi.mocked(chatApi.list).mockResolvedValue({ items: [sales.conversation], page: 1, hasMore: false })
  vi.mocked(chatApi.buyerThread).mockResolvedValue(sales)
  vi.mocked(chatApi.get).mockResolvedValue(detail('fulfillment-1', true))
  vi.mocked(chatApi.fulfillmentConversations).mockResolvedValue({ items: [{ ...row, readOnly: true, orderState: 'COMPLETED' }], page: 1, hasMore: false })
  vi.mocked(chatApi.send).mockResolvedValue({ data: { id: 'saved' }, meta: {}, errors: [] })
  render(<MemoryRouter initialEntries={['/messages?conversation=old-fulfillment-link']}><Location /><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'About your next order' } })
  fireEvent.click(screen.getByRole('button', { name: 'Fulfillment conversations' }))
  const dialog = await screen.findByRole('dialog', { name: 'Fulfillment conversations' })
  fireEvent.click(await within(dialog).findByRole('button', { name: /ORD-ONE/ }))
  expect(chatApi.fulfillmentConversations).toHaveBeenCalledWith('sales-1', 1)
  await within(dialog).findByText(/Fulfillment messages are read-only/)
  expect(within(dialog).queryByRole('textbox', { name: 'Message' })).not.toBeInTheDocument()
  expect(composer).toHaveValue('About your next order')
  expect(screen.getByLabelText('Location')).toHaveTextContent('?conversation=old-fulfillment-link')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close fulfillment conversations' }))
  expect(screen.getByRole('textbox', { name: 'Message' })).toBe(composer)
  expect(screen.getByText('All inquiries & orders')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
  await waitFor(() => expect(chatApi.send).toHaveBeenCalledWith('sales-1', 'About your next order', expect.any(String), undefined))
})

test('Fulfillment Staff open their assigned order directly without a combined sales chat', async () => {
  const fulfillment = detail()
  fulfillment.conversation.buyerThreadId = 'buyer-one'
  const second = { ...fulfillment.conversation, id: 'fulfillment-2', orderId: 'order-2', orderReference: 'ORD-TWO' }
  vi.mocked(chatApi.list).mockResolvedValue({ items: [fulfillment.conversation, second], page: 1, hasMore: false })
  render(<MemoryRouter initialEntries={['/messages?conversation=fulfillment-1']}><MessagingWorkspace role="FULFILLMENT" /></MemoryRouter>)
  await screen.findByRole('textbox', { name: 'Message' })
  expect(screen.getByText('Order · ORD-ONE')).toBeInTheDocument()
  expect(screen.queryByText('All inquiries & orders')).not.toBeInTheDocument()
  const inboxRows = within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')
  expect(inboxRows.filter(button => button.getAttribute('aria-current') === 'true')).toHaveLength(1)
  expect(chatApi.buyerThread).not.toHaveBeenCalled()
  expect(chatApi.get).toHaveBeenCalledWith('fulfillment-1', undefined, 1)
})

test('thread reuses retry keys, read receipts, history paging, image uploads and realtime cleanup', async () => {
  vi.mocked(chatApi.get).mockResolvedValue({ ...detail(), messages: { items: [message], hasMore: true, nextBefore: 'm-2' } })
  vi.mocked(chatApi.send).mockRejectedValueOnce(new Error('Offline')).mockResolvedValue({ data: { id: 'saved' }, meta: {}, errors: [] })
  const { unmount } = render(<MemoryRouter><FulfillmentConversationDialog conversationId="fulfillment-1" onClose={vi.fn()} /></MemoryRouter>)
  await screen.findByText('Pickup is ready')
  await waitFor(() => expect(chatApi.read).toHaveBeenCalledWith('fulfillment-1', 'm-2'))
  vi.mocked(chatApi.get).mockResolvedValue({ ...detail(), messages: { items: [{ ...message, id: 'm-1', body: 'Earlier pickup instructions' }], hasMore: false } })
  fireEvent.click(screen.getByRole('button', { name: 'Earlier messages' }))
  await screen.findByText('Earlier pickup instructions')
  expect(chatApi.get).toHaveBeenCalledWith('fulfillment-1', 'm-2', 1)
  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: 'I am coming' } })
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Failed to send · Retry' }))
  await waitFor(() => expect(chatApi.send).toHaveBeenCalledTimes(2))
  expect(vi.mocked(chatApi.send).mock.calls[0]).toEqual(vi.mocked(chatApi.send).mock.calls[1])
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!
  expect(input.accept).toBe('image/png,image/jpeg')
  const file = new File(['image'], 'pickup.png', { type: 'image/png' })
  await act(async () => { fireEvent.change(input, { target: { files: [file] } }) })
  expect(chatApi.upload).toHaveBeenCalledWith('fulfillment-1', file, expect.any(String))
  await waitFor(() => expect(watchConversation).toHaveBeenCalled())
  unmount()
  expect(stop).toHaveBeenCalled()
})

test('realtime reload applies closure and a revoked conversation stops exposing its content', async () => {
  render(<MemoryRouter><FulfillmentConversationDialog conversationId="fulfillment-1" onClose={vi.fn()} /></MemoryRouter>)
  await screen.findByRole('textbox', { name: 'Message' })
  await waitFor(() => expect(watchConversation).toHaveBeenCalled())
  const refresh = vi.mocked(watchConversation).mock.calls[0]![1]
  vi.mocked(chatApi.get).mockResolvedValue(detail('fulfillment-1', true))
  act(() => refresh())
  await screen.findByText(/Fulfillment messages are read-only/)
  expect(screen.queryByRole('textbox', { name: 'Message' })).not.toBeInTheDocument()
  vi.mocked(chatApi.get).mockRejectedValue(new Error('Conversation access revoked'))
  act(() => refresh())
  await screen.findByText('Conversation access revoked')
  expect(screen.queryByText('Pickup is ready')).not.toBeInTheDocument()
  await waitFor(() => expect(stop).toHaveBeenCalled())
})

test('the inquiry fulfillment badge refreshes received and read counts while retaining its draft', async () => {
  vi.mocked(chatApi.get).mockImplementation(async id => {
    const value = detail(id)
    return { ...value, conversation: { ...value.conversation, fulfillmentUnreadCount: 120 } }
  })
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: 'Fulfillment conversations' })
  expect(within(button).getByText('99+')).toBeInTheDocument()
  expect(button).toHaveAccessibleDescription('120 unread fulfillment messages')
  const composer = screen.getByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Keep this unsent inquiry' } })
  vi.mocked(chatApi.get).mockImplementation(async id => {
    const value = detail(id)
    return { ...value, conversation: { ...value.conversation, fulfillmentUnreadCount: 2 } }
  })
  act(() => window.dispatchEvent(new Event('materyalph:domain-refresh')))
  await within(button).findByText('2')
  expect(composer).toHaveValue('Keep this unsent inquiry')
  vi.mocked(chatApi.get).mockImplementation(async id => {
    const value = detail(id)
    return { ...value, conversation: { ...value.conversation, fulfillmentUnreadCount: 0 } }
  })
  act(() => window.dispatchEvent(new Event('materyalph:navigation-updates')))
  await waitFor(() => expect(button.querySelector('.portal-count-badge')).toBeNull())
  expect(composer).toHaveValue('Keep this unsent inquiry')
})

test('fulfillment list badges update without navigating and disappear when read', async () => {
  render(<MemoryRouter><FulfillmentConversationDialog inquiryId="sales-1" onClose={vi.fn()} /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: /ORD-ONE/ })
  expect(within(button).getByText('1')).toHaveClass('portal-count-badge')
  vi.mocked(chatApi.fulfillmentConversations).mockResolvedValue({ items: [{ ...row, unreadCount: 3 }], page: 1, hasMore: false })
  act(() => window.dispatchEvent(new Event('materyalph:domain-refresh')))
  await within(button).findByText('3')
  vi.mocked(chatApi.fulfillmentConversations).mockResolvedValue({ items: [{ ...row, unreadCount: 0 }], page: 1, hasMore: false })
  act(() => window.dispatchEvent(new Event('materyalph:navigation-updates')))
  await waitFor(() => expect(button.querySelector('.portal-count-badge')).toBeNull())
  expect(chatApi.read).not.toHaveBeenCalled()
})

test('an inquiry without the server capability does not offer the fulfillment list', async () => {
  const restricted = detail('sales-1')
  restricted.conversation.canListFulfillmentConversations = false
  vi.mocked(chatApi.get).mockResolvedValue(restricted)
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="CUSTOMER_SERVICE" /></MemoryRouter>)
  await screen.findByText('Inquiry text')
  expect(screen.queryByRole('button', { name: 'Fulfillment conversations' })).not.toBeInTheDocument()
  expect(chatApi.fulfillmentConversations).not.toHaveBeenCalled()
})

test('inbox badges identify each buyer and synchronize sales and fulfillment counts without resetting search', async () => {
  const first = { ...detail('sales-1').conversation, unreadCount: 1, fulfillmentUnreadCount: 120 }
  const second = { ...first, id: 'sales-2', buyer: { displayName: 'Buyer Two', role: 'BUYER' }, unreadCount: 0, fulfillmentUnreadCount: 0 }
  vi.mocked(chatApi.list).mockResolvedValue({ items: [first, second], page: 1, hasMore: false })
  render(<MemoryRouter initialEntries={['/messages']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const inbox = within(screen.getByRole('complementary', { name: 'Conversation inbox' }))
  const firstButton = await inbox.findByRole('button', { name: /Buyer One/ })
  expect(within(firstButton).getByText('99+')).toHaveClass('portal-count-badge')
  expect(firstButton).toHaveAccessibleName(/121 unread messages/)
  expect(inbox.getByRole('button', { name: /Buyer Two/ }).querySelector('.portal-count-badge')).toBeNull()
  const search = inbox.getByRole('searchbox')
  fireEvent.change(search, { target: { value: 'Buyer One' } })
  vi.mocked(chatApi.list).mockResolvedValue({ items: [{ ...first, unreadCount: 0, fulfillmentUnreadCount: 2 }, { ...second, unreadCount: 3 }], page: 1, hasMore: false })
  act(() => window.dispatchEvent(new Event('materyalph:domain-refresh')))
  await within(firstButton).findByText('2')
  expect(firstButton).toHaveAccessibleName(/2 unread messages/)
  expect(search).toHaveValue('Buyer One')
  expect(inbox.queryByRole('button', { name: /Buyer Two/ })).not.toBeInTheDocument()
  fireEvent.change(search, { target: { value: '' } })
  expect(within(inbox.getByRole('button', { name: /Buyer Two/ })).getByText('3')).toHaveClass('portal-count-badge')
  vi.mocked(chatApi.list).mockResolvedValue({ items: [{ ...first, unreadCount: 0, fulfillmentUnreadCount: 0 }, { ...second, unreadCount: 3 }], page: 1, hasMore: false })
  act(() => window.dispatchEvent(new Event('materyalph:navigation-updates')))
  await waitFor(() => expect(firstButton.querySelector('.portal-count-badge')).toBeNull())
  expect(firstButton).not.toHaveAccessibleName(/unread messages/)
  // Opening Messages now reads the automatically selected sales thread; changing inbox filters reads no others.
  expect(chatApi.read).toHaveBeenCalledExactlyOnceWith('sales-1', 'm-2')
})

test('inbox only includes fulfillment aggregates allowed by the server capability', async () => {
  const restricted = { ...detail('sales-1').conversation, canListFulfillmentConversations: false, fulfillmentUnreadCount: 120 }
  const fulfillment = { ...detail('fulfillment-1').conversation, unreadCount: 2, fulfillmentUnreadCount: 120 }
  vi.mocked(chatApi.list).mockResolvedValue({ items: [restricted, fulfillment], page: 1, hasMore: false })
  render(<MemoryRouter initialEntries={['/messages']}><MessagingWorkspace role="CUSTOMER_SERVICE" /></MemoryRouter>)
  const inbox = within(screen.getByRole('complementary', { name: 'Conversation inbox' }))
  const buttons = await inbox.findAllByRole('button', { name: /Buyer One/ })
  expect(buttons[0]).toHaveAccessibleName(/1 unread messages/)
  expect(within(buttons[0]!).getByText('1')).toHaveClass('portal-count-badge')
  expect(buttons[1]).toHaveAccessibleName(/2 unread messages/)
  expect(within(buttons[1]!).getByText('2')).toHaveClass('portal-count-badge')
  expect(inbox.queryByText('99+')).not.toBeInTheDocument()
})

test('reading an inquiry retains its buyer fulfillment badge until those messages are read', async () => {
  const inquiry = { ...detail('sales-1').conversation, fulfillmentUnreadCount: 3 }
  vi.mocked(chatApi.list).mockResolvedValue({ items: [inquiry], page: 1, hasMore: false })
  vi.mocked(chatApi.read).mockImplementation(async () => {
    vi.mocked(chatApi.list).mockResolvedValue({ items: [{ ...inquiry, unreadCount: 0 }], page: 1, hasMore: false })
    return { data: {}, meta: {}, errors: [] }
  })
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><Location /><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const inbox = within(screen.getByRole('complementary', { name: 'Conversation inbox' }))
  const buyer = await inbox.findByRole('button', { name: /Buyer One/ })
  await within(buyer).findByText('3')
  expect(chatApi.read).toHaveBeenCalledWith('sales-1', 'm-2')
  const composer = screen.getByRole('textbox', { name: 'Message' })
  fireEvent.change(composer, { target: { value: 'Keep this draft' } })
  vi.mocked(chatApi.list).mockResolvedValue({ items: [{ ...inquiry, unreadCount: 0, fulfillmentUnreadCount: 0 }], page: 1, hasMore: false })
  act(() => window.dispatchEvent(new Event('materyalph:navigation-updates')))
  await waitFor(() => expect(buyer.querySelector('.portal-count-badge')).toBeNull())
  expect(screen.getByLabelText('Location')).toHaveTextContent('?conversation=sales-1')
  expect(composer).toHaveValue('Keep this draft')
})

test('inbox clears private badges on session end and ignores late responses', async () => {
  render(<MemoryRouter initialEntries={['/messages']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const inbox = within(screen.getByRole('complementary', { name: 'Conversation inbox' }))
  await inbox.findByRole('button', { name: /Buyer One/ })
  let resolve!: (value: Awaited<ReturnType<typeof chatApi.list>>) => void
  vi.mocked(chatApi.list).mockReturnValueOnce(new Promise(value => { resolve = value }))
  act(() => window.dispatchEvent(new Event('materyalph:domain-refresh')))
  await waitFor(() => expect(chatApi.list).toHaveBeenCalledTimes(2))
  act(() => window.dispatchEvent(new Event('materyalph:session-cleared')))
  expect(inbox.queryByRole('button', { name: /Buyer One/ })).not.toBeInTheDocument()
  await act(async () => { resolve({ items: [detail('sales-1').conversation], page: 1, hasMore: false }) })
  expect(inbox.queryByRole('button', { name: /Buyer One/ })).not.toBeInTheDocument()
  expect(stop).toHaveBeenCalled()
})


test('one Buyer chat uses Work Package message attachments without choosing a reply subject', async () => {
  const main = detail('sales-1')
  main.conversation = { ...main.conversation, buyerThreadId: 'buyer-one', conversationCount: 2 }
  main.messages.items = [
    { ...message, conversationId: 'sales-1', body: 'General inquiry text' },
    { ...message, id: 'package-message', conversationId: 'sales-1', kind: 'WORK_PACKAGE', body: 'Work Package: Foundation',
      workPackageAttachment: { inquiryId: 'project-1', reference: { work_package: { name: 'Foundation', lines: [] } }, canPrepareQuotation: true } },
  ]
  vi.mocked(chatApi.buyerThread).mockResolvedValue(main)
  vi.mocked(chatApi.list).mockResolvedValue({ items: [main.conversation], page: 1, hasMore: false })
  vi.mocked(chatApi.send).mockResolvedValue({ data: { id: 'saved' }, meta: {}, errors: [] })
  render(<MemoryRouter initialEntries={['/messages?conversation=old-package-link']}><Location /><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  const composer = await screen.findByRole('textbox', { name: 'Message' })
  const inbox = within(screen.getByRole('complementary', { name: 'Conversation inbox' }))
  expect(await inbox.findAllByRole('button', { name: /Buyer One/ })).toHaveLength(1)
  expect(screen.queryByRole('button', { name: /Reply about/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog', { name: 'Choose reply subject' })).not.toBeInTheDocument()
  expect(chatApi.buyerThreadContexts).not.toHaveBeenCalled()
  fireEvent.change(composer, { target: { value: 'We can help with this package' } })
  fireEvent.click(within(screen.getByRole('complementary', { name: 'Attached Work Package' })).getByRole('button'))
  const attachment = await screen.findByRole('dialog', { name: 'Work Package' })
  expect(attachment).toHaveTextContent('Foundation')
  fireEvent.click(screen.getByRole('button', { name: /Close work package/i }))
  expect(composer).toHaveValue('We can help with this package')
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
  await waitFor(() => expect(chatApi.send).toHaveBeenCalledWith('sales-1', 'We can help with this package', expect.any(String), undefined))
  expect(screen.getByText('General inquiry text')).toBeInTheDocument()
})

test('combined refresh removes retained messages when a staff transfer changes the authorized contexts', async () => {
  const sales = detail('sales-1')
  const project = { ...sales.conversation, id: 'project-1', contextType: 'PROJECT_BASED' as const, inquiryLabel: 'Foundation' }
  const older = { ...message, id: 'm-1', conversationId: 'project-1', body: 'Previously authorized package history' }
  vi.mocked(chatApi.buyerThread).mockImplementation(async (_id, before) => ({ ...sales, threadAuthority: 'before-transfer', threadContexts: [sales.conversation, project],
    messages: { items: before ? [older] : [{ ...message, conversationId: 'sales-1' }], hasMore: !before, ...(before ? {} : { nextBefore: 'm-2' }) } }))
  render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Earlier messages' }))
  await screen.findByText('Previously authorized package history')
  vi.mocked(chatApi.buyerThread).mockResolvedValue({ ...sales, threadAuthority: 'after-transfer', threadContexts: [sales.conversation] })
  await act(async () => { vi.mocked(watchConversation).mock.calls.at(-1)![1]() })
  await waitFor(() => expect(screen.queryByText('Previously authorized package history')).not.toBeInTheDocument())
  expect(screen.getByText('Inquiry text')).toBeInTheDocument()
})

test('a combined timeline downloads an attachment from its original Work Package context', async () => {
  const sales = detail('sales-1')
  sales.messages.items = [{ ...message, conversationId: 'project-1', attachments: [{ id: 'package-pdf', displayName: 'Foundation plan.pdf', mediaType: 'application/pdf', sizeBytes: 1024, scanState: 'CLEAN' }] }]
  vi.mocked(chatApi.buyerThread).mockResolvedValue(sales)
  vi.mocked(chatApi.download).mockResolvedValue(new Blob(['sample'], { type: 'application/pdf' }))
  const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:package-fixture')
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  try {
    render(<MemoryRouter initialEntries={['/messages?conversation=sales-1']}><MessagingWorkspace role="PUBLISHER" /></MemoryRouter>)
    fireEvent.click(await screen.findByRole('button', { name: /Foundation plan.pdf/ }))
    await waitFor(() => expect(chatApi.download).toHaveBeenCalledWith('project-1', 'package-pdf'))
    expect(chatApi.download).not.toHaveBeenCalledWith('sales-1', 'package-pdf')
  } finally { create.mockRestore(); revoke.mockRestore(); click.mockRestore() }
})
