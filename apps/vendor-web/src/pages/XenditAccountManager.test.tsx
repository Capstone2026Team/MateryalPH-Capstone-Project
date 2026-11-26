import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { XenditAccountManager, type XenditAccountProfile } from '@materyalph/web-ui'

const current: XenditAccountProfile = { status: 'AVAILABLE', accountId: 'business_original_123', businessName: 'Current Supply', email: 'owner@example.test', type: 'OWNED', country: 'PH', providerStatus: 'LIVE', createdAt: new Date('2026-09-25T00:00:00Z'), connectedAt: new Date('2026-09-25T00:00:00Z'), verifiedAt: new Date('2026-11-24T00:00:00Z') }
const replacement: XenditAccountProfile = { ...current, accountId: 'business_replacement_456', businessName: 'Vendor Independent Account', type: 'MANAGED', connectedAt: null }
function props() {
  return { currentAccount: current, verifyAccount: vi.fn().mockResolvedValue({ account: replacement, lockVersion: 7 }), saveAccount: vi.fn().mockResolvedValue(undefined), authorizeChange: vi.fn().mockResolvedValue(true), explainError: vi.fn(async () => 'Xendit could not verify this account.'), onClose: vi.fn(), onChanged: vi.fn() }
}

test('account manager explains provider linking and shows full connected account details', () => {
  const actions = props()
  render(<XenditAccountManager {...actions} />)
  const dialog = within(screen.getByRole('dialog', { name: 'Manage Xendit account' }))
  expect(dialog.getByText('business_original_123')).toBeInTheDocument()
  expect(dialog.getByText('owner@example.test')).toBeInTheDocument()
  expect(dialog.queryByRole('link', { name: /Open Xendit dashboard/ })).not.toBeInTheDocument()
  expect(dialog.queryByText(/TEST sub-accounts cannot log in directly/)).not.toBeInTheDocument()
  expect(dialog.getByRole('button', { name: 'Verify account' })).toBeDisabled()
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
  expect(actions.onClose).toHaveBeenCalledOnce()
  expect(actions.saveAccount).not.toHaveBeenCalled()
})

test('verified account is reviewed before identity verification and explicit save', async () => {
  const actions = props()
  render(<XenditAccountManager {...actions} />)
  fireEvent.change(screen.getByLabelText(/New Xendit account ID/), { target: { value: 'business_replacement_456' } })
  fireEvent.click(screen.getByRole('button', { name: 'Verify account' }))
  expect(await screen.findByText('Vendor Independent Account')).toBeInTheDocument()
  expect(actions.verifyAccount).toHaveBeenCalledWith('business_replacement_456')
  expect(actions.saveAccount).not.toHaveBeenCalled()
  expect(screen.getByText(/Balances are not transferred/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Confirm account change' }))
  await vi.waitFor(() => expect(actions.onChanged).toHaveBeenCalledOnce())
  expect(actions.authorizeChange).toHaveBeenCalledOnce()
  expect(actions.saveAccount).toHaveBeenCalledWith('business_replacement_456', 7)
  expect(actions.authorizeChange.mock.invocationCallOrder[0]).toBeLessThan(actions.saveAccount.mock.invocationCallOrder[0]!)
})

test('cancelled identity verification never changes the account', async () => {
  const actions = props()
  actions.authorizeChange.mockResolvedValue(false)
  render(<XenditAccountManager {...actions} />)
  fireEvent.change(screen.getByLabelText(/New Xendit account ID/), { target: { value: 'business_replacement_456' } })
  fireEvent.click(screen.getByRole('button', { name: 'Verify account' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm account change' }))
  await vi.waitFor(() => expect(actions.authorizeChange).toHaveBeenCalledOnce())
  expect(actions.saveAccount).not.toHaveBeenCalled()
  expect(actions.onChanged).not.toHaveBeenCalled()
})

test('provider rejection retains the current account and allows verification retry', async () => {
  const actions = props()
  actions.verifyAccount.mockRejectedValueOnce(new Error('denied'))
  render(<XenditAccountManager {...actions} />)
  fireEvent.change(screen.getByLabelText(/New Xendit account ID/), { target: { value: 'business_replacement_456' } })
  fireEvent.click(screen.getByRole('button', { name: 'Verify account' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Xendit could not verify this account.')
  expect(screen.getByText('Current Supply')).toBeInTheDocument()
  expect(actions.saveAccount).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Verify account' }))
  expect(await screen.findByText('Vendor Independent Account')).toBeInTheDocument()
})
