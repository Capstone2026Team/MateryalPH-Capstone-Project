import { LocationPinMap, type LocationCoordinates } from '@materyalph/web-ui'

export type VendorAddressCoordinates = LocationCoordinates
const philippines = { center: { lat: 12.3, lng: 122 }, zoom: 6 }

export function VendorAddressMapSelector({ latitude, longitude, onCoordinatesChange, preview = false }: { latitude?: number | undefined; longitude?: number | undefined; onCoordinatesChange?: (coordinates: VendorAddressCoordinates) => void; preview?: boolean }) {
  return <LocationPinMap
    browserKey={import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim()}
    latitude={latitude}
    longitude={longitude}
    {...(onCoordinatesChange ? { onCoordinatesChange, emptyViewport: philippines } : {})}
    {...(preview ? { className: 'h-72 sm:h-96 lg:h-[28rem]' } : onCoordinatesChange ? { className: 'h-80 sm:h-[26rem] lg:h-[30rem]' } : {})}
    label={preview ? 'Business address map preview' : 'Interactive business address map'}
    unavailableMessage={onCoordinatesChange ? 'The interactive map is unavailable. You can still search for your business and select a suggestion.' : 'Interactive map is unavailable. You can still review the address details below.'}
    instructions={onCoordinatesChange ? 'Zoom in and click the building or drag the pin to your business.' : preview ? 'The pin marks the location selected for this address.' : 'The pin marks your registered store location. Pan or zoom to explore the map.'}
  />
}
