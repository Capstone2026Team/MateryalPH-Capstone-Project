import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { VendorBusinessAddress } from './VendorBusinessAddress'
import * as api from '../lib/onboarding-api'

vi.mock('../lib/onboarding-api', () => ({
  autocompleteBusinessAddress: vi.fn(), locateBusinessAddress: vi.fn(), resolveAddressSelection: vi.fn(), resolveAddressPin: vi.fn(),
  readableOnboardingError: async (cause: Error) => cause.message,
}))
vi.mock('./VendorAddressMapSelector', () => ({ VendorAddressMapSelector: ({ latitude, longitude, onCoordinatesChange }: { latitude?: number; longitude?: number; onCoordinatesChange?: (point: { latitude: number; longitude: number }) => void }) => onCoordinatesChange ? <>
  <button type="button" onClick={() => onCoordinatesChange({ latitude: 14.65, longitude: 121.02 })}>Select test pin</button>
  <button type="button" onClick={() => onCoordinatesChange({ latitude: 14.66, longitude: 121.03 })}>Move test pin</button>
</> : <div aria-label="Business address map preview" data-latitude={latitude} data-longitude={longitude} /> }))

const point = { latitude: 14.65, longitude: 121.02 }
const address = { ...point, province: 'Metro Manila', city_municipality: 'Quezon City', barangay: 'Alicia', street: '1 Test Street', unit: '', postal_code: '1100' }
const option = { placeId: 'test-place', title: 'Test Hardware', subtitle: 'Quezon City, Metro Manila' }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.autocompleteBusinessAddress).mockResolvedValue([option])
  vi.mocked(api.locateBusinessAddress).mockResolvedValue(point)
  vi.mocked(api.resolveAddressPin).mockResolvedValue({ address, pin_token: 'test-pin' })
  vi.mocked(api.resolveAddressSelection).mockResolvedValue({ address, resolution_token: 'test-resolution' })
})

function chooseOnMap() {
  expect(screen.getByRole('button', { name: 'Use this location' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Select test pin' }))
  fireEvent.click(screen.getByRole('button', { name: 'Use this location' }))
}

function payload(container: HTMLElement) {
  return JSON.parse(container.querySelector<HTMLInputElement>('[name=address_payload]')!.value)
}

test('keyboard-selects a Google Maps suggestion, confirms the pin and reviews the structured address', async () => {
  const { container } = render(<VendorBusinessAddress initial={{}} active onDirty={vi.fn()} />)
  const steps = within(screen.getByRole('list', { name: 'Address steps' }))
  expect(steps.getAllByRole('listitem')).toHaveLength(2)
  expect(steps.getByText('Find location').closest('li')).toHaveAttribute('aria-current', 'step')
  const search = screen.getByRole('combobox', { name: 'Search Google Maps' })
  expect(search).toHaveAttribute('placeholder', 'Business name, street or landmark')
  expect(screen.getByRole('button', { name: 'Select test pin' })).toBeVisible()
  expect(screen.queryByRole('textbox', { name: 'Street address' })).not.toBeInTheDocument()
  fireEvent.change(search, { target: { value: 'Test Hardware Quezon City' } })
  expect(await screen.findByRole('option', { name: /Test Hardware/ })).toBeVisible()
  expect(screen.getByText('Google Maps', { exact: true })).toBeVisible()
  fireEvent.keyDown(search, { key: 'ArrowDown' })
  fireEvent.keyDown(search, { key: 'Enter' })
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Map pin' })).toHaveFocus())
  expect(search).toBeVisible()
  expect(steps.getByText('Find location').closest('li')).toHaveAttribute('aria-current', 'step')
  expect(api.locateBusinessAddress).toHaveBeenCalledWith(option.placeId, vi.mocked(api.autocompleteBusinessAddress).mock.calls[0]?.[1])
  expect(api.resolveAddressPin).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Use this location' }))
  expect(await screen.findByRole('textbox', { name: 'Street address' })).toHaveValue('1 Test Street')
  expect(steps.getByText('Review address').closest('li')).toHaveAttribute('aria-current', 'step')
  expect(screen.getByLabelText('Business address map preview')).toHaveAttribute('data-latitude', '14.65')
  expect(screen.queryByRole('button', { name: 'Move test pin' })).not.toBeInTheDocument()
  await screen.findByText(/Location confirmed/)
  expect(api.resolveAddressSelection).toHaveBeenCalledWith(expect.objectContaining({ pinToken: 'test-pin' }))
  expect(payload(container)).toEqual({ source: 'MAP', resolution_token: 'test-resolution', province: 'Metro Manila', city_municipality: 'Quezon City', barangay: 'Alicia', street: '1 Test Street', unit: '', postal_code: '1100' })
})

test('an empty or unavailable dropdown explains how to recover', async () => {
  vi.mocked(api.autocompleteBusinessAddress).mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValueOnce([])
  render(<VendorBusinessAddress initial={{}} active onDirty={vi.fn()} />)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Unknown place' } })
  await screen.findByText('Location suggestions could not be loaded.')
  fireEvent.click(screen.getByRole('button', { name: 'Retry locations' }))
  await screen.findByText(/No matching places/)
  expect(screen.getByRole('button', { name: 'Select test pin' })).toBeVisible()
})

test('a failed pin can be retried at the same point without replacing saved details', async () => {
  vi.mocked(api.resolveAddressPin).mockRejectedValueOnce(new Error('Google Maps found no address at this pin.'))
  const { container } = render(<VendorBusinessAddress initial={{}} active onDirty={vi.fn()} />)
  chooseOnMap()
  await screen.findByText('Google Maps found no address at this pin.')
  expect(container.querySelector('[name=address_payload]')).toHaveValue('')
  fireEvent.click(screen.getByRole('button', { name: 'Retry pin lookup' }))
  await screen.findByText(/Location confirmed/)
  expect(vi.mocked(api.resolveAddressPin).mock.calls).toEqual([[point], [point]])
})

test('a late pin result cannot overwrite the newly confirmed pin', async () => {
  let first!: (value: Record<string, unknown>) => void
  vi.mocked(api.resolveAddressPin).mockImplementationOnce(() => new Promise(resolve => { first = resolve }))
  render(<VendorBusinessAddress initial={{}} active onDirty={vi.fn()} />)
  chooseOnMap()
  fireEvent.click(screen.getByRole('button', { name: 'Move test pin' }))
  fireEvent.click(screen.getByRole('button', { name: 'Use this location' }))
  await screen.findByDisplayValue('1 Test Street')
  await act(async () => first({ address: { ...address, street: 'Stale street' }, pin_token: 'stale' }))
  expect(screen.getByRole('textbox', { name: 'Street address' })).toHaveValue('1 Test Street')
})

test('vendors can complete missing reverse geocode fields while keeping the confirmed pin', async () => {
  vi.mocked(api.resolveAddressPin).mockResolvedValue({ address: { ...address, barangay: '', postal_code: '' }, pin_token: 'partial' })
  const { container } = render(<VendorBusinessAddress initial={{}} active onDirty={vi.fn()} />)
  chooseOnMap()
  await screen.findByDisplayValue('Quezon City')
  expect(screen.getByRole('textbox', { name: 'Barangay' })).toHaveValue('')
  expect(api.resolveAddressSelection).not.toHaveBeenCalled()
  fireEvent.change(screen.getByRole('textbox', { name: 'Barangay' }), { target: { value: 'Alicia' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Postal code' }), { target: { value: '1100' } })
  await screen.findByText(/Location confirmed/)
  expect(api.resolveAddressSelection).toHaveBeenCalledWith(expect.objectContaining({ pinToken: 'partial', barangay: 'Alicia' }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Street address' }), { target: { value: '7 Test Street' } })
  expect(payload(container).resolution_token).toBe('')
  await waitFor(() => expect(api.resolveAddressSelection).toHaveBeenLastCalledWith(expect.objectContaining({ pinToken: 'partial', street: '7 Test Street' })))
})

test('an existing legacy address remains on file and can be changed through search', () => {
  const { container } = render(<VendorBusinessAddress initial={{ ...address, source: 'MANUAL', latitude: null, longitude: null }} active onDirty={vi.fn()} />)
  expect(screen.getByRole('heading', { name: 'Address on file' })).toBeVisible()
  expect(screen.getByText(/1 Test Street, Alicia/)).toBeVisible()
  expect(screen.getByText('No map pin is available for this address.')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Change location' }))
  expect(screen.getByRole('combobox', { name: 'Search Google Maps' })).toBeVisible()
  expect(container.querySelector('[name=address_payload]')).toHaveValue('')
})

test('a restored review shows the confirmed draft pin after cancelling an unconfirmed move', () => {
  const { latitude: _latitude, longitude: _longitude, ...fields } = address
  const { container } = render(<VendorBusinessAddress initial={{ ...fields, source: 'MAP', resolution_token: 'test-resolution' }} restoreDraft initialMapPreview={JSON.stringify(point)} active onDirty={vi.fn()} />)
  expect(screen.getByLabelText('Business address map preview')).toHaveAttribute('data-longitude', '121.02')
  fireEvent.click(screen.getByRole('button', { name: 'Change location' }))
  fireEvent.click(screen.getByRole('button', { name: 'Move test pin' }))
  fireEvent.click(screen.getByRole('button', { name: 'Back to address details' }))
  expect(screen.getByLabelText('Business address map preview')).toHaveAttribute('data-longitude', '121.02')
  expect(payload(container)).toMatchObject({ street: '1 Test Street', resolution_token: 'test-resolution' })
  expect(payload(container)).not.toHaveProperty('latitude')
  expect(api.resolveAddressPin).not.toHaveBeenCalled()
})

test('an expired draft displays its recovered pin and keeps edited details when the vendor confirms it again', async () => {
  const { container } = render(<VendorBusinessAddress
    initial={{ ...address, street: 'Corrected street', source: 'MAP', resolution_token: 'expired-resolution' }}
    initialMapPreview={JSON.stringify({ ...point, resolution_expired: true })}
    restoreDraft active onDirty={vi.fn()}
  />)
  expect(screen.getByLabelText('Business address map preview')).toHaveAttribute('data-latitude', '14.65')
  expect(screen.getByText(/confirm your saved pin before submitting/i)).toBeVisible()
  expect(screen.queryByText(/Location confirmed/)).not.toBeInTheDocument()
  expect(payload(container)).toMatchObject({ street: 'Corrected street', resolution_token: '' })
  expect(api.resolveAddressPin).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Confirm saved pin' }))
  await screen.findByText(/Location confirmed/)
  expect(api.resolveAddressPin).toHaveBeenCalledWith(point)
  expect(api.resolveAddressSelection).toHaveBeenCalledWith(expect.objectContaining({ street: 'Corrected street', pinToken: 'test-pin' }))
})
