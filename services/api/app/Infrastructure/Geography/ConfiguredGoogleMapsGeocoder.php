<?php

declare(strict_types=1);

namespace App\Infrastructure\Geography;

use App\Domain\Vendors\AddressGeocoder;
use App\Domain\Vendors\AddressProviderUnavailable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

final class ConfiguredGoogleMapsGeocoder implements AddressGeocoder
{
    public function forward(string $address): ?array
    {
        $key = config('services.google_maps.server_api_key');
        if (! is_string($key) || trim($key) === '') {
            throw new AddressProviderUnavailable('Address lookup is temporarily unavailable.');
        }
        try {
            $response = Http::acceptJson()->timeout((int) config('services.google_maps.timeout_seconds', 5))
                ->get('https://maps.googleapis.com/maps/api/geocode/json', ['address' => $address, 'components' => 'country:PH', 'key' => $key]);
        } catch (ConnectionException) {
            throw new AddressProviderUnavailable('Address lookup is temporarily unavailable.');
        }
        $status = $response->json('status');
        if ($response->failed() || ! in_array($status, ['OK', 'ZERO_RESULTS'], true)) {
            throw new AddressProviderUnavailable('The address provider is unavailable.');
        }
        if ($status === 'ZERO_RESULTS') {
            return null;
        }
        $result = $response->json('results.0');
        if (! is_array($result) || ($result['partial_match'] ?? false)) {
            return null;
        }
        $location = $result['geometry']['location'] ?? [];
        if (! is_numeric($location['lat'] ?? null) || ! is_numeric($location['lng'] ?? null)) {
            return null;
        }

        return ['latitude' => (float) $location['lat'], 'longitude' => (float) $location['lng'],
            'formatted_address' => (string) ($result['formatted_address'] ?? $address), 'place_id' => $result['place_id'] ?? null];
    }

    public function reverse(float $latitude, float $longitude): ?array
    {
        $key = config('services.google_maps.server_api_key');
        if (! is_string($key) || trim($key) === '') {
            throw new AddressProviderUnavailable('Address lookup is temporarily unavailable.');
        }

        try {
            $response = Http::acceptJson()
                ->timeout((int) config('services.google_maps.timeout_seconds', 5))
                ->get('https://maps.googleapis.com/maps/api/geocode/json', [
                    'latlng' => $latitude.','.$longitude,
                    'key' => $key,
                ]);
        } catch (ConnectionException) {
            throw new AddressProviderUnavailable('Address lookup is temporarily unavailable.');
        }
        $status = $response->json('status');
        if ($response->failed() || ! in_array($status, ['OK', 'ZERO_RESULTS'], true)) {
            throw new AddressProviderUnavailable('The address provider is unavailable.');
        }
        $results = $response->json('results');
        if ($status === 'ZERO_RESULTS' || ! is_array($results)) {
            return null;
        }
        foreach ($results as $result) {
            if (is_array($result) && is_string($result['formatted_address'] ?? null)) {
                $address = $this->philippineAddress($result);
                if ($address !== null) {
                    return $address;
                }
            }
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array{formatted_address: string, place_id: ?string, street: ?string, unit: ?string, barangay: ?string, city_municipality: ?string, province: ?string, postal_code: ?string}|null
     */
    private function philippineAddress(array $result): ?array
    {
        $components = [];
        $countryCode = null;
        foreach (is_array($result['address_components'] ?? null) ? $result['address_components'] : [] as $component) {
            if (! is_array($component) || ! is_array($component['types'] ?? null) || ! is_string($component['long_name'] ?? null)) {
                continue;
            }
            if (in_array('country', $component['types'], true)) {
                $countryCode = $component['short_name'] ?? null;
            }
            foreach ($component['types'] as $type) {
                if (is_string($type)) {
                    $components[$type] = $component['long_name'];
                }
            }
        }

        if ($countryCode !== 'PH') {
            return null;
        }

        $region = $components['administrative_area_level_1'] ?? null;
        $area = $components['administrative_area_level_2'] ?? null;
        $city = $components['locality'] ?? $components['administrative_area_level_3'] ?? $area;
        $metroManila = in_array(mb_strtolower($region ?? ''), ['metro manila', 'national capital region', 'national capital region (ncr)', 'ncr'], true);

        return [
            'formatted_address' => (string) $result['formatted_address'],
            'place_id' => is_string($result['place_id'] ?? null) ? $result['place_id'] : null,
            'street' => trim(implode(' ', array_filter([$components['street_number'] ?? null, $components['route'] ?? null]))) ?: null,
            'unit' => $components['subpremise'] ?? null,
            'barangay' => $components['sublocality_level_1'] ?? $components['sublocality'] ?? null,
            'city_municipality' => $city,
            'province' => $metroManila ? 'Metro Manila' : ($area !== $city ? $area : null) ?? $region,
            'postal_code' => $components['postal_code'] ?? null,
        ];
    }
}
