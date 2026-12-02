import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Check, MapPin } from 'lucide-react'
import { AsyncLoading, Button, Field, SearchableCombobox, StatusMessage, type ComboboxOption } from '@materyalph/web-ui'
import { autocompleteBusinessAddress, locateBusinessAddress, readableOnboardingError, resolveAddressPin, resolveAddressSelection } from '../lib/onboarding-api'
import { VendorAddressMapSelector, type VendorAddressCoordinates } from './VendorAddressMapSelector'

type Address = Record<string, unknown>
type Details = { street: string; unit: string; barangay: string; city_municipality: string; province: string; postal_code: string }
type Stage = 'find' | 'review'
type Lookup = 'place' | 'pin'

const stages = [
  { key: 'find', label: 'Find location' },
  { key: 'review', label: 'Review address' },
] as const

function text(address: Address, camel: string, snake = camel): string { return String(address[camel] ?? address[snake] ?? '') }

function details(address: Address): Details {
  return { street: text(address, 'street'), unit: text(address, 'unit'), barangay: text(address, 'barangay'), city_municipality: text(address, 'cityMunicipality', 'city_municipality'), province: text(address, 'province'), postal_code: text(address, 'postalCode', 'postal_code') }
}

function trimDetails(fields: Details): Details {
  return { street: fields.street.trim(), unit: fields.unit.trim(), barangay: fields.barangay.trim(), city_municipality: fields.city_municipality.trim(), province: fields.province.trim(), postal_code: fields.postal_code.trim() }
}

function mapPoint(value: unknown): VendorAddressCoordinates | undefined {
  if (!value || typeof value !== 'object' || !('latitude' in value) || !('longitude' in value)) return
  const { latitude, longitude } = value
  if (typeof latitude === 'number' && typeof longitude === 'number' && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) return { latitude, longitude }
}

function draftMapPreview(value: string): { point?: VendorAddressCoordinates | undefined; resolutionExpired?: boolean } {
  try {
    const preview: unknown = JSON.parse(value)
    return { point: mapPoint(preview), resolutionExpired: Boolean(preview && typeof preview === 'object' && 'resolution_expired' in preview && preview.resolution_expired === true) }
  } catch { return {} }
}

export function VendorBusinessAddress({ initial, active, onDirty, restoreDraft = false, initialMapPreview = '', readOnly = false, savedResolutionToken = '', savedResolutionExpired = false, saving = false, onSave }: { initial: Address; active: boolean; onDirty: () => void; restoreDraft?: boolean; initialMapPreview?: string; readOnly?: boolean; savedResolutionToken?: string; savedResolutionExpired?: boolean; saving?: boolean; onSave?: () => void }) {
  const [fields, setFields] = useState(() => details(initial))
  const [changed, setChanged] = useState(restoreDraft)
  const [pinToken, setPinToken] = useState('')
  const [savedPreview] = useState(() => restoreDraft ? draftMapPreview(initialMapPreview) : {})
  const [resolution, setResolution] = useState(() => restoreDraft && initial.source === 'MAP' ? { fields, token: text(initial, 'resolutionToken', 'resolution_token') } : null)
  const [stage, setStage] = useState<Stage>(() => initial.street || readOnly || restoreDraft ? 'review' : 'find')
  const [confirmedPoint, setConfirmedPoint] = useState(() => restoreDraft ? savedPreview.point : mapPoint(initial))
  const [point, setPoint] = useState(confirmedPoint)
  const [place, setPlace] = useState<ComboboxOption | null>(null)
  const [lookup, setLookup] = useState<Lookup | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<{ kind: Lookup | 'review'; message: string } | null>(null)
  const [retry, setRetry] = useState(0)
  const sequence = useRef(0)
  const session = useRef<string | null>(null)
  const placeRequest = useRef<{ option: ComboboxOption; token: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const pinHeading = useRef<HTMLHeadingElement>(null)
  const previousStage = useRef(stage)
  const saved = !changed && Boolean(initial.street)
  const matchingToken = resolution?.fields === fields ? resolution.token : ''
  const expiredDraftToken = savedPreview.resolutionExpired ? text(initial, 'resolutionToken', 'resolution_token') : ''
  const needsConfirmation = Boolean(matchingToken && (matchingToken === expiredDraftToken || (matchingToken === savedResolutionToken && savedResolutionExpired)))
  const resolutionToken = needsConfirmation ? '' : matchingToken
  const draftComplete = Boolean(matchingToken && matchingToken === savedResolutionToken)
  const complete = fields.street.trim().length >= 2 && fields.province.trim() && fields.city_municipality.trim() && fields.barangay.trim() && /^[0-9]{4}$/.test(fields.postal_code.trim())

  useLayoutEffect(() => {
    if (previousStage.current !== stage && active) heading.current?.focus()
    previousStage.current = stage
  }, [active, stage])

  useEffect(() => () => { sequence.current++ }, [])

  function clearLookup() {
    sequence.current++
    setLookup(null)
    setError(null)
    placeRequest.current = null
  }

  function navigate(next: Stage) {
    clearLookup()
    setPlace(null)
    setPoint(confirmedPoint)
    setStage(next)
  }

  async function loadPlaces(query: string) {
    const token = session.current ??= crypto.randomUUID()
    const items = await autocompleteBusinessAddress(query.trim(), token)
    return { items: items.map(item => ({ code: item.placeId, name: item.title, description: item.subtitle })), hasMore: false }
  }

  async function openPlace(option: ComboboxOption, token: string) {
    const current = ++sequence.current
    setPlace(option)
    setLookup('place')
    setError(null)
    placeRequest.current = { option, token }
    try {
      const selected = await locateBusinessAddress(option.code, token)
      if (sequence.current !== current) return
      setPoint(selected)
      pinHeading.current?.focus()
    } catch (cause) {
      const message = await readableOnboardingError(cause)
      if (sequence.current === current) setError({ kind: 'place', message })
    } finally {
      if (sequence.current === current) setLookup(null)
    }
  }

  function selectPlace(option: ComboboxOption | null) {
    if (option && session.current) {
      const token = session.current
      session.current = null
      void openPlace(option, token)
      return
    }
    clearLookup()
    setPlace(null)
  }

  async function confirmPin(selectedPoint = point) {
    if (!selectedPoint) return
    const current = ++sequence.current
    setLookup('pin')
    setError(null)
    try {
      const result = await resolveAddressPin(selectedPoint)
      if (sequence.current !== current) return
      if (!result.address || typeof result.address !== 'object' || typeof result.pin_token !== 'string') throw new Error('Invalid map response')
      const resolved = details(result.address as Address)
      const checkedPoint = mapPoint(result.address) ?? selectedPoint
      const sameDraftPin = changed && confirmedPoint && checkedPoint.latitude === confirmedPoint.latitude && checkedPoint.longitude === confirmedPoint.longitude
      if (!sameDraftPin) setFields(currentFields => ({ ...resolved, unit: currentFields.unit || resolved.unit }))
      setConfirmedPoint(checkedPoint)
      setPinToken(result.pin_token)
      setResolution(null)
      setChanged(true)
      setStage('review')
      onDirty()
    } catch (cause) {
      const message = await readableOnboardingError(cause)
      if (sequence.current === current) setError({ kind: 'pin', message })
    } finally {
      if (sequence.current === current) setLookup(null)
    }
  }

  useEffect(() => {
    if (stage !== 'review' || !pinToken || !complete || resolutionToken) { setChecking(false); return }
    let current = true
    setChecking(true)
    setError(null)
    const timer = window.setTimeout(() => {
      const { province, city_municipality, barangay, street, unit, postal_code } = trimDetails(fields)
      void resolveAddressSelection({ province, cityMunicipality: city_municipality, barangay, street, unit, postalCode: postal_code, pinToken }).then(result => {
        if (!current) return
        if (typeof result.resolution_token !== 'string') throw new Error('Invalid address response')
        setConfirmedPoint(previous => mapPoint(result.address) ?? previous)
        setResolution({ fields, token: result.resolution_token })
        onDirty()
      }).catch(async cause => {
        const message = await readableOnboardingError(cause)
        if (current) setError({ kind: 'review', message })
      }).finally(() => { if (current) setChecking(false) })
    }, 400)
    return () => { current = false; window.clearTimeout(timer) }
  }, [complete, fields, onDirty, pinToken, resolutionToken, retry, stage])

  function update(field: keyof Details, value: string) {
    setError(null)
    setFields(previous => ({ ...previous, [field]: value }))
    onDirty()
  }

  // Retain the fields paired with a restored token until the Vendor revalidates them.
  const payload = changed ? { ...(matchingToken && !pinToken ? fields : trimDetails(fields)), source: 'MAP', resolution_token: matchingToken } : null
  const stageIndex = stages.findIndex(item => item.key === stage)
  const headingClass = 'text-lg font-semibold tracking-tight text-text-strong'
  const addressSummary = [fields.unit, fields.street, fields.barangay, fields.city_municipality, fields.province, fields.postal_code].filter(Boolean).join(', ')

  return <div className="grid min-w-0 gap-5">
    <input type="hidden" name="address_payload" value={payload ? JSON.stringify(payload) : ''} />
    {/* The draft preview restores the map. Submission uses the server-issued resolution token. */}
    <input type="hidden" name="address_map_preview" value={changed && confirmedPoint ? JSON.stringify(confirmedPoint) : ''} />
    {!readOnly && <ol aria-label="Address steps" className="grid grid-cols-2 gap-1 rounded-control border border-border-default bg-surface-canvas p-1">
      {stages.map(({ key, label }, index) => <li key={key} aria-current={stage === key ? 'step' : undefined} className={`flex min-w-0 items-center gap-2 rounded-control px-2 py-2 text-sm leading-5 sm:px-3 ${stage === key ? 'bg-surface-primary font-semibold text-text-strong' : 'text-text-secondary'}`}>
        <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border font-semibold ${stage === key ? 'border-action-primary bg-action-primary text-white' : 'border-border-default'}`}>{index < stageIndex ? <Check size={14} /> : index + 1}</span>
        <span>{label}</span>
      </li>)}
    </ol>}

    {stage === 'find' && <div className="grid min-w-0 gap-4">
      <h3 ref={heading} tabIndex={-1} className={headingClass}>Find your business</h3>
      <SearchableCombobox label="Search Google Maps" value={place} onChange={selectPlace} load={loadPlaces} disabled={!active} search={{
        placeholder: 'Business name, street or landmark',
        hint: 'Add the city or municipality to narrow the suggestions.',
        emptyMessage: 'No matching places. Try a nearby landmark or place a pin on the map.',
        attribution: <span translate="no" className="whitespace-nowrap text-xs font-normal text-text-secondary">Google Maps</span>,
      }}>
        {lookup === 'place' && <AsyncLoading compact label="Opening your selected location…" />}
        {error?.kind === 'place' && <StatusMessage tone="error"><p>{error.message}</p><Button className="mt-2" variant="secondary" onClick={() => { const request = placeRequest.current; if (request) void openPlace(request.option, request.token) }}>Retry selected location</Button></StatusMessage>}
        <div className="mt-3 grid min-w-0 gap-3 border-t border-border-default pt-4">
          <h4 ref={pinHeading} tabIndex={-1} className="text-sm font-semibold text-text-strong">Map pin</h4>
          {active && <VendorAddressMapSelector latitude={point?.latitude} longitude={point?.longitude} onCoordinatesChange={coordinates => { clearLookup(); setPoint(coordinates); setPlace(null) }} />}
          {error?.kind === 'pin' && <StatusMessage tone="error">{error.message}</StatusMessage>}
          {lookup === 'pin' && <AsyncLoading compact label="Looking up the address at your pin…" />}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div aria-live="polite" className="min-w-0 grow basis-40 break-words text-sm text-text-secondary">
              {lookup !== 'place' && error?.kind !== 'place' && (place ? <>
                <p>{[place.name, place.description].filter(Boolean).join(', ')}</p>
                <p translate="no" className="whitespace-nowrap text-xs">Google Maps</p>
              </> : <p>{point ? 'Pin selected' : 'Select a search result or place a pin.'}</p>)}
            </div>
            <div className="ml-auto flex flex-wrap justify-end gap-2">
              {addressSummary && <Button variant="quiet" onClick={() => navigate('review')}>Back to address details</Button>}
              <Button disabled={!point || lookup !== null || error?.kind === 'place'} onClick={() => void confirmPin()}>{error?.kind === 'pin' ? 'Retry pin lookup' : 'Use this location'}<ArrowRight size={16} aria-hidden="true" /></Button>
            </div>
          </div>
        </div>
      </SearchableCombobox>
    </div>}

    {stage === 'review' && <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 ref={heading} tabIndex={-1} className={headingClass}>{saved || readOnly ? 'Address on file' : 'Review address details'}</h3>
          {!saved && !readOnly && <p className="mt-1 text-sm text-text-secondary">Check the details against your business documents and fill in any missing fields.</p>}
        </div>
        {!readOnly && <Button variant="secondary" onClick={() => navigate('find')}><MapPin size={16} aria-hidden="true" />Change location</Button>}
      </div>
      <div className="grid min-w-0 gap-5">
        <section aria-label="Location preview" data-review-action className="grid min-w-0 gap-3">
          <h4 className="text-sm font-semibold text-text-strong">Location preview</h4>
          {confirmedPoint ? active && <VendorAddressMapSelector latitude={confirmedPoint.latitude} longitude={confirmedPoint.longitude} preview /> : <p className="rounded-control border border-border-default bg-surface-canvas px-4 py-3 text-sm text-text-secondary">{resolutionToken ? 'The saved map pin could not be displayed.' : 'No map pin is available for this address.'}</p>}
        </section>
        <div className="grid min-w-0 gap-4 border-t border-border-default pt-5">
          {saved || readOnly ? <p className="break-words rounded-control border border-border-default bg-surface-canvas p-4 text-sm leading-6">{addressSummary || 'No registered address on file.'}</p> : <>
            <Field label="Street address" id="vendor-address-street" value={fields.street} required minLength={2} maxLength={200} placeholder="House or building number and street" onChange={event => update('street', event.target.value)} />
            <Field label="Unit, floor or building (optional)" id="vendor-address-unit" value={fields.unit} maxLength={120} onChange={event => update('unit', event.target.value)} />
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <Field label="Barangay" id="vendor-address-barangay" value={fields.barangay} required maxLength={120} onChange={event => update('barangay', event.target.value)} />
              <Field label="City / Municipality" id="vendor-address-city" value={fields.city_municipality} required maxLength={120} onChange={event => update('city_municipality', event.target.value)} />
              <Field label="Province / Metro Manila" id="vendor-address-province" value={fields.province} required maxLength={120} onChange={event => update('province', event.target.value)} />
              <Field label="Postal code" id="vendor-address-postal" value={fields.postal_code} required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} onChange={event => update('postal_code', event.target.value)} />
            </div>
            {checking && <AsyncLoading compact label="Checking your address details…" />}
            {error?.kind === 'review' && <StatusMessage tone="error"><p>{error.message}</p><Button className="mt-2" variant="secondary" onClick={() => setRetry(value => value + 1)}>Retry address check</Button></StatusMessage>}
            {confirmedPoint && (draftComplete || resolutionToken) && <StatusMessage tone="success">{draftComplete ? 'Registered business address saved.' : 'Location confirmed. Save the address when it matches your documents.'}</StatusMessage>}
            {resolutionToken && confirmedPoint && !draftComplete && onSave && <Button className="justify-self-start" disabled={saving} onClick={onSave}>{saving ? 'Saving address…' : 'Save address'}</Button>}
            {!pinToken && !resolutionToken && <StatusMessage tone="info">{confirmedPoint ? 'Confirm your saved pin before submitting.' : 'Your draft details are here. Choose your location on Google Maps to finish this address.'}</StatusMessage>}
            {!resolutionToken && confirmedPoint && (!pinToken || error?.kind === 'review' || lookup === 'pin') && <Button className="justify-self-start" variant="secondary" disabled={lookup === 'pin'} onClick={() => void confirmPin(confirmedPoint)}>{lookup === 'pin' ? 'Checking saved location…' : 'Confirm saved pin'}</Button>}
            {error?.kind === 'pin' && <StatusMessage tone="error">{error.message}</StatusMessage>}
          </>}
        </div>
      </div>
    </div>}
  </div>
}
