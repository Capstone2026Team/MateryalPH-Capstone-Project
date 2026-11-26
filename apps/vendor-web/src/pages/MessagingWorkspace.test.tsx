import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { ResponseError, type ConversationView } from '@materyalph/api-client-ts'
import { chatApi, watchConversation } from '../lib/messaging-api'
import { MessagingWorkspace } from './MessagingPage'

vi.mock('../lib/messaging-api', () => ({ chatApi: { list: vi.fn() }, loadChatAvatar: vi.fn(), readableChatError: async () => 'Inbox unavailable', watchConversation: vi.fn(async () => () => {}) }))
vi.mock('./ConversationThread', () => ({ ConversationThread: ({ selected, onBack }: { selected: string | null; onBack: () => void }) => <section aria-label="Selected thread"><p>{selected ?? 'No thread selected'}</p><button onClick={onBack}>Back to inbox</button></section> }))

const rows = [{ id: 'first', purpose: 'SALES', contextType: 'ITEM_BASED', buyerThreadId: 'buyer-first', unreadCount: 0, store: { name: 'Sample' } }, { id: 'second', purpose: 'SALES', contextType: 'ITEM_BASED', unreadCount: 0, store: { name: 'Sample' } }] as ConversationView[]
function Address() { return <output aria-label="Current URL">{useLocation().search}</output> }
function open(path = '/messages?source=menu') { render(<MemoryRouter initialEntries={[path]}><MessagingWorkspace role="PUBLISHER" /><Address /></MemoryRouter>) }
beforeEach(() => {
  vi.mocked(chatApi.list).mockReset().mockResolvedValue({ items: rows, hasMore: false, page: 1 })
  vi.mocked(watchConversation).mockClear()
})

function scrollToBottom() {
  const list = screen.getByRole('region', { name: 'Conversation list' })
  Object.defineProperties(list, {
    clientHeight: { configurable: true, value: 400 },
    scrollHeight: { configurable: true, value: 1200 },
    scrollTop: { configurable: true, value: 800 },
  })
  fireEvent.scroll(list)
  return list
}

const third = { ...rows[0], id: 'third', buyerThreadId: 'buyer-third' } as ConversationView

test('opening Messages selects the first available thread and retains unrelated URL context', async () => {
  open()
  await waitFor(() => expect(screen.getByLabelText('Current URL')).toHaveTextContent('conversation=first'))
  expect(screen.getByLabelText('Current URL')).toHaveTextContent('source=menu')
  expect(screen.getByRole('region', { name: 'Selected thread' })).toHaveTextContent('first')
})

test('an explicit linked conversation is retained', async () => {
  open('/messages?conversation=second')
  await waitFor(() => expect(chatApi.list).toHaveBeenCalled())
  expect(screen.getByRole('region', { name: 'Selected thread' })).toHaveTextContent('second')
})

test('Back to inbox remains usable after the initial automatic selection', async () => {
  open()
  await waitFor(() => expect(screen.getByLabelText('Current URL')).toHaveTextContent('conversation=first'))
  fireEvent.click(screen.getByRole('button', { name: 'Back to inbox' }))
  await waitFor(() => expect(screen.getByRole('region', { name: 'Selected thread' })).toHaveTextContent('No thread selected'))
})

test('a failed inbox does not fabricate a selection; retry selects the first returned thread', async () => {
  vi.mocked(chatApi.list).mockRejectedValueOnce(new Error('offline'))
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Retry inbox' }))
  await waitFor(() => expect(screen.getByLabelText('Current URL')).toHaveTextContent('conversation=first'))
})

test('an empty inbox leaves the selection empty', async () => {
  vi.mocked(chatApi.list).mockResolvedValueOnce({ items: [], hasMore: false, page: 1 })
  open()
  await screen.findByText('No conversations yet. Buyer inquiries will appear here.')
  expect(screen.getByRole('region', { name: 'Selected thread' })).toHaveTextContent('No thread selected')
  expect(screen.getByLabelText('Current URL')).not.toHaveTextContent('conversation=')
})

test('scrolling appends distinct conversations once and stops at the final batch', async () => {
  let finish!: (value: Awaited<ReturnType<typeof chatApi.list>>) => void
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: rows, hasMore: true, page: 1 })
    .mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  open()
  await screen.findByRole('list', { name: 'Conversations' })
  expect(screen.queryByText(/^Page \d/)).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
  const list = scrollToBottom()
  fireEvent.scroll(list)
  expect(chatApi.list).toHaveBeenCalledTimes(2)
  expect(chatApi.list).toHaveBeenLastCalledWith(2)
  expect(screen.getByText('Loading more conversations…')).toBeInTheDocument()
  await act(async () => finish({ items: [rows[1]!, third], page: 2, hasMore: false }))
  expect(within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')).toHaveLength(3)
  expect(screen.getByLabelText('Current URL')).toHaveTextContent('conversation=first')
  expect(screen.getByRole('region', { name: 'Conversation list' })).toBe(list)
  expect(list.scrollTop).toBe(800)
  fireEvent.scroll(list)
  expect(chatApi.list).toHaveBeenCalledTimes(2)
})

test('a later batch can be retried without losing the loaded rows, search or selection', async () => {
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: rows, hasMore: true, page: 1 })
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ items: [third], hasMore: false, page: 2 })
  open()
  const search = await screen.findByRole('searchbox')
  fireEvent.change(search, { target: { value: 'first' } })
  scrollToBottom()
  await screen.findByRole('button', { name: 'Retry loading conversations' })
  expect(within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')).toHaveLength(1)
  fireEvent.scroll(screen.getByRole('region', { name: 'Conversation list' }))
  expect(chatApi.list).toHaveBeenCalledTimes(2)
  fireEvent.click(screen.getByRole('button', { name: 'Retry loading conversations' }))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Retry loading conversations' })).not.toBeInTheDocument())
  expect(search).toHaveValue('first')
  expect(screen.getByLabelText('Current URL')).toHaveTextContent('conversation=first')
  fireEvent.change(search, { target: { value: '' } })
  expect(within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')).toHaveLength(3)
  expect(vi.mocked(chatApi.list).mock.calls.map(([page]) => page)).toEqual([1, 2, 2])
})

test('realtime refresh replaces the whole loaded range without dropping older conversations', async () => {
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: rows, hasMore: true, page: 1 })
    .mockResolvedValueOnce({ items: [third], hasMore: false, page: 2 })
  open()
  const search = await screen.findByRole('searchbox')
  scrollToBottom()
  await waitFor(() => expect(within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')).toHaveLength(3))
  fireEvent.change(search, { target: { value: 'first' } })
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: [rows[0]!], hasMore: true, page: 1 })
    .mockResolvedValueOnce({ items: [rows[1]!, { ...third, lastMessagePreview: 'Updated reply' }], hasMore: false, page: 2 })
  act(() => vi.mocked(watchConversation).mock.calls[0]![1]())
  await waitFor(() => expect(chatApi.list).toHaveBeenCalledTimes(4))
  expect(search).toHaveValue('first')
  fireEvent.change(search, { target: { value: '' } })
  await screen.findByText('Updated reply')
  expect(within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('button')).toHaveLength(3)
  expect(vi.mocked(chatApi.list).mock.calls.map(([page]) => page)).toEqual([1, 2, 1, 2])
})

test('session end clears the entire inbox and ignores a pending batch', async () => {
  let finish!: (value: Awaited<ReturnType<typeof chatApi.list>>) => void
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: rows, hasMore: true, page: 1 })
    .mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  open()
  await screen.findByRole('list', { name: 'Conversations' })
  scrollToBottom()
  act(() => window.dispatchEvent(new Event('materyalph:session-cleared')))
  await act(async () => finish({ items: [third], page: 2, hasMore: true }))
  expect(within(screen.getByRole('list', { name: 'Conversations' })).queryAllByRole('button')).toHaveLength(0)
  expect(screen.queryByText('Loading more conversations…')).not.toBeInTheDocument()
  scrollToBottom()
  expect(chatApi.list).toHaveBeenCalledTimes(2)
})

test('revoked access while loading more clears previously loaded conversations', async () => {
  vi.mocked(chatApi.list)
    .mockResolvedValueOnce({ items: rows, hasMore: true, page: 1 })
    .mockRejectedValueOnce(new ResponseError(new Response(null, { status: 403 })))
  open()
  await screen.findByRole('list', { name: 'Conversations' })
  scrollToBottom()
  await screen.findByRole('button', { name: 'Retry inbox' })
  expect(screen.queryByRole('list', { name: 'Conversations' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Retry loading conversations' })).not.toBeInTheDocument()
})
