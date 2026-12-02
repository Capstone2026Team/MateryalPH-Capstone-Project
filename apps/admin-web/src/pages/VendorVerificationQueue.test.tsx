import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import * as verification from '../lib/vendor-verification-api'
import { AdminVendorVerificationQueuePage } from './PhaseThreeAdminPages'

vi.mock('../lib/vendor-verification-api', async original => ({ ...await original<typeof import('../lib/vendor-verification-api')>(), listVendorVerificationQueue: vi.fn() }))
vi.mock('./PhaseThreeAdminPages', async original => ({ ...await original<typeof import('./PhaseThreeAdminPages')>(), AdminShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }))

beforeEach(() => vi.clearAllMocks())

test('review status is a tab row with a count per status, no All tab, and a tab applies immediately', async () => {
  vi.mocked(verification.listVendorVerificationQueue).mockResolvedValue({ items: [], meta: { total: 0, last_page: 1, status_counts: { PENDING_VERIFICATION: 4, CHANGES_REQUIRED: 2, REJECTED: 0, APPROVED: 9, EXPIRED: 1 } } })
  render(<MemoryRouter><AdminVendorVerificationQueuePage /></MemoryRouter>)
  const tabs = await screen.findAllByRole('tab')
  expect(tabs.map(tab => tab.textContent)).toEqual(['Pending Verification4', 'Changes Required2', 'Rejected0', 'Approved9', 'Expired1'])
  expect(screen.getByRole('tab', { name: /Pending Verification/ })).toHaveAttribute('aria-selected', 'true')
  expect(vi.mocked(verification.listVendorVerificationQueue).mock.calls[0]?.[0]).toMatchObject({ status: 'PENDING_VERIFICATION' })
  fireEvent.click(screen.getByRole('tab', { name: /Approved/ }))
  await waitFor(() => expect(vi.mocked(verification.listVendorVerificationQueue).mock.calls.at(-1)?.[0]).toMatchObject({ status: 'APPROVED', page: 1 }))
  expect(screen.queryByRole('button', { name: 'Apply filters' })).not.toBeInTheDocument()
})

test('Approved starts with all submissions even when analytics has a saved date range', async () => {
  window.localStorage.setItem('materyalph:date-filter:v1', JSON.stringify({ label: 'Last 30 days', from: '2026-10-29', to: '2026-11-27' }))
  const row = { id: 'older-store', storeName: 'Earlier Approved Supply', verificationStatus: 'APPROVED', activationStatus: 'ACTIVE', progress: {}, submittedAt: new Date('2026-09-17T10:00:00Z') }
  vi.mocked(verification.listVendorVerificationQueue).mockResolvedValue({ items: [row], meta: { total: 24, last_page: 2, status_counts: { APPROVED: 24 } } })
  render(<MemoryRouter initialEntries={['/vendor-verification?status=APPROVED']}><AdminVendorVerificationQueuePage /></MemoryRouter>)

  expect(await screen.findByText('24 records')).toBeVisible()
  expect(screen.getByRole('button', { name: 'All dates' })).toBeVisible()
  expect(screen.getByRole('tab', { name: /Approved.*24/ })).toHaveAttribute('aria-selected', 'true')
  expect(verification.listVendorVerificationQueue).toHaveBeenCalledExactlyOnceWith({ status: 'APPROVED', sort: 'submitted_desc', page: 1 })
})

test.each(['Clear submission dates', 'Reset filters'])('%s removes an explicit submission range', async action => {
  vi.mocked(verification.listVendorVerificationQueue).mockResolvedValue({ items: [], meta: { total: 0, last_page: 1 } })
  render(<MemoryRouter initialEntries={['/vendor-verification?status=APPROVED&from=2026-10-29&to=2026-11-27&activation=ACTIVE']}><AdminVendorVerificationQueuePage /></MemoryRouter>)

  expect(await screen.findByText('No cases match this view.')).toBeVisible()
  expect(vi.mocked(verification.listVendorVerificationQueue).mock.calls[0]?.[0]).toMatchObject({ status: 'APPROVED', activation: 'ACTIVE', submittedFrom: expect.any(Date), submittedTo: expect.any(Date) })
  fireEvent.click(screen.getByRole('button', { name: action }))
  await waitFor(() => expect(verification.listVendorVerificationQueue).toHaveBeenLastCalledWith({ status: 'APPROVED', sort: 'submitted_desc', page: 1, ...(action === 'Clear submission dates' ? { activation: 'ACTIVE' } : {}) }))
  expect(screen.getByRole('button', { name: 'All dates' })).toBeVisible()
})
