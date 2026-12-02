import { AsyncLoading } from './async-state'
import { useEffect, useId, useRef, useState } from 'react'
import { loadGoogleMaps, watchGoogleMapsAuthorizationFailure, watchGoogleMapTheme } from './google-maps'

export type LocationCoordinates = {
  latitude: number
  longitude: number
}

type GoogleMapMouseEvent = {
  latLng: {
    lat: () => number
    lng: () => number
  } | null
}

type GoogleListener = {
  remove?: () => void
}

type GoogleMap = {
  getZoom?: () => number | undefined
  setOptions?: (options: Record<string, unknown>) => void
  setCenter: (position: { lat: number; lng: number }) => void
  setZoom: (zoom: number) => void
}

type GoogleMarker = {
  getPosition: () => { lat: () => number; lng: () => number } | null
  setPosition: (position: { lat: number; lng: number }) => void
  setVisible?: (visible: boolean) => void
}

type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: { center: { lat: number; lng: number }; zoom: number; gestureHandling: string }) => GoogleMap
    Marker: new (options: { map: GoogleMap; position: { lat: number; lng: number }; draggable: boolean; visible: boolean }) => GoogleMarker
    event: {
      addListener: (target: unknown, eventName: string, handler: (event: GoogleMapMouseEvent) => void) => GoogleListener
    }
  }
}

const DEFAULT_CENTER = { lat: 14.5995, lng: 120.9842 }

function validCoordinates(latitude: number | undefined, longitude: number | undefined): LocationCoordinates | null {
  if (latitude === undefined || longitude === undefined || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null
  return { latitude, longitude }
}

export function LocationPinMap({ latitude, longitude, onCoordinatesChange, browserKey, label = 'Interactive location map', instructions, unavailableMessage = 'Interactive map is unavailable. You can still use address search.', className = 'h-72 sm:h-96', emptyViewport }: { latitude?: number | undefined; longitude?: number | undefined; onCoordinatesChange?: (coordinates: LocationCoordinates) => void; browserKey?: string | undefined; label?: string; instructions: string; unavailableMessage?: string; className?: string; emptyViewport?: { center: { lat: number; lng: number }; zoom: number } | undefined }) {
  const helpId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onCoordinatesChange)
  const mapRef = useRef<GoogleMap | null>(null)
  const markerRef = useRef<GoogleMarker | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'authorization-failed'>('loading')

  useEffect(() => {
    callbackRef.current = onCoordinatesChange
  }, [onCoordinatesChange])

  useEffect(() => {
    if (!browserKey) {
      setState('unavailable')
      return
    }

    setState('loading')
    let mounted = true
    let authorizationFailed = false
    let map: GoogleMap | undefined
    let marker: GoogleMarker | undefined
    const listeners: GoogleListener[] = []
    const selected = validCoordinates(latitude, longitude)
    const center = selected === null ? emptyViewport?.center ?? DEFAULT_CENTER : { lat: selected.latitude, lng: selected.longitude }

    let stopTheme: (() => void) | undefined
    const stopWatchingAuthorization = watchGoogleMapsAuthorizationFailure(() => {
      authorizationFailed = true
      stopTheme?.()
      setState('authorization-failed')
    })
    void loadGoogleMaps<GoogleMapsApi>(browserKey).then((google) => {
      if (!mounted || authorizationFailed || !containerRef.current) return
      map = new google.maps.Map(containerRef.current, { center, zoom: selected === null ? emptyViewport?.zoom ?? 15 : 15, gestureHandling: 'cooperative' })
      if (authorizationFailed) return
      stopTheme = watchGoogleMapTheme(map)
      marker = new google.maps.Marker({ map, position: center, draggable: Boolean(callbackRef.current), visible: selected !== null || !emptyViewport })
      mapRef.current = map
      markerRef.current = marker
      const select = (coordinates: LocationCoordinates) => {
        if (authorizationFailed) return
        marker?.setPosition({ lat: coordinates.latitude, lng: coordinates.longitude })
        marker?.setVisible?.(true)
        map?.setCenter({ lat: coordinates.latitude, lng: coordinates.longitude })
        map?.setZoom(Math.max(15, map.getZoom?.() ?? 15))
        callbackRef.current?.(coordinates)
      }
      listeners.push(google.maps.event.addListener(map, 'click', (event) => {
        if (callbackRef.current && event.latLng) select({ latitude: event.latLng.lat(), longitude: event.latLng.lng() })
      }))
      listeners.push(google.maps.event.addListener(marker, 'dragend', () => {
        const position = marker?.getPosition()
        if (position) select({ latitude: position.lat(), longitude: position.lng() })
      }))
      if (!authorizationFailed) setState('ready')
    }).catch(() => {
      if (mounted && !authorizationFailed) setState('unavailable')
    })

    return () => {
      mounted = false
      stopTheme?.()
      mapRef.current = null
      markerRef.current = null
      stopWatchingAuthorization()
      listeners.forEach((listener) => listener.remove?.())
    }
  // Coordinates update the existing map in the effect below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, browserKey, emptyViewport])

  useEffect(() => {
    const position = validCoordinates(latitude, longitude)
    if (position && state === 'ready') {
      const center = { lat: position.latitude, lng: position.longitude }
      mapRef.current?.setCenter(center)
      if (emptyViewport && (mapRef.current?.getZoom?.() ?? emptyViewport.zoom) < 15) mapRef.current?.setZoom(15)
      markerRef.current?.setPosition(center)
      markerRef.current?.setVisible?.(true)
    }
  }, [emptyViewport, latitude, longitude, state])

  const unavailable = state === 'unavailable' || state === 'authorization-failed'
  return <div className="grid gap-3" aria-describedby={state === 'ready' ? helpId : undefined}>
    {state !== 'authorization-failed' && <div ref={containerRef} hidden={unavailable} className={`w-full overflow-hidden rounded-control border border-border-default ${className}`} aria-label={label} />}
    {state === 'loading' && <AsyncLoading compact label="Loading Google Maps…" />}
    {unavailable && <div className="grid justify-items-start gap-2 rounded-control border border-border-default p-3"><p role="status" className="text-sm text-text-secondary">{unavailableMessage}</p>{state === 'unavailable' && <button type="button" className="min-h-11 text-text-action underline" onClick={() => setAttempt(value => value + 1)}>Retry map</button>}</div>}
    {state === 'ready' && <p id={helpId} className="text-xs text-text-secondary">{instructions}</p>}
  </div>
}
