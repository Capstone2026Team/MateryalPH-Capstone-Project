<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

use App\Domain\Geography\GeographyProviderUnavailable;
use App\Domain\Geography\PhilippineBounds;
use App\Domain\Geography\PlacesProvider;
use App\Domain\Identity\AuthenticationException;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\ValidationException;

final class VendorAddressResolver
{
    private const ADDRESS_FIELDS = ['province', 'city_municipality', 'barangay', 'street', 'unit', 'postal_code'];

    public function __construct(private readonly PsgcDirectory $directory, private readonly AddressGeocoder $geocoder, private readonly PlacesProvider $places) {}

    /** @return list<array{place_id: string, title: string, subtitle: ?string}> */
    public function autocomplete(string $query, string $sessionToken): array
    {
        try {
            return $this->places->autocomplete($query, $sessionToken);
        } catch (GeographyProviderUnavailable) {
            throw new AuthenticationException('PLACES_UNAVAILABLE', 'Google Maps suggestions are temporarily unavailable. Retry or choose on the map.', 503);
        }
    }

    /** @return array{latitude: float, longitude: float} */
    public function locatePlace(string $placeId, string $sessionToken): array
    {
        try {
            $place = $this->places->locate($placeId, $sessionToken);
        } catch (GeographyProviderUnavailable) {
            throw new AuthenticationException('PLACES_UNAVAILABLE', 'Google Maps could not open this result. Retry or choose on the map.', 503);
        }
        if ($place === null || ! PhilippineBounds::contains($place['latitude'], $place['longitude'])) {
            throw new AuthenticationException('ADDRESS_NOT_LOCATED', 'Choose another suggestion or search for a nearby landmark.', 422);
        }

        return ['latitude' => $place['latitude'], 'longitude' => $place['longitude']];
    }

    /** @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function resolve(string $organizationId, array $input): array
    {
        $address = $this->canonical($input);
        $query = implode(', ', array_filter([$address['unit'], $address['street'], $address['barangay'], $address['city_municipality'], $address['province'], $address['postal_code'], 'Philippines']));
        try {
            $pin = isset($input['pin_token']) ? $this->readToken($organizationId, (string) $input['pin_token'], 'pin') : null;
            if ($pin !== null && ! $this->matchesPin($pin, $address)) {
                throw ValidationException::withMessages(['address' => 'The selected locations do not match this pin. Select the pin again or resolve the updated address.']);
            }
            $location = $pin === null ? $this->geocoder->forward($query) : array_intersect_key($pin, array_flip(['latitude', 'longitude', 'formatted_address', 'place_id']));
        } catch (AddressProviderUnavailable) {
            $location = null;
        }
        if ($location === null) {
            throw ValidationException::withMessages(['address' => 'We could not locate this address. Check the detailed address and retry. No coordinates have been saved.']);
        }
        $address += ['formatted_address' => $query] + $location + ['provider' => 'GOOGLE_MAPS', 'source' => 'MAP'];
        $address['provider_place_id'] = $address['place_id'];
        unset($address['place_id']);

        return ['address' => $address, 'resolution_token' => $this->token($organizationId, 'address', $address)];
    }

    /** @return array<string, mixed> */
    public function pin(string $organizationId, float $latitude, float $longitude): array
    {
        PhilippineBounds::assert($latitude, $longitude);
        try {
            $result = $this->geocoder->reverse($latitude, $longitude);
        } catch (AddressProviderUnavailable) {
            throw new AuthenticationException('ADDRESS_PROVIDER_UNAVAILABLE', 'Google Maps could not check your pin right now. Try again in a moment.', 503);
        }
        if ($result === null) {
            throw new AuthenticationException('ADDRESS_NOT_LOCATED', 'Google Maps found no address at this pin. Move it closer to the building or street, or search for a nearby landmark.', 422);
        }
        $matched = $this->match($result);
        $address = array_merge($result, $matched, ['latitude' => $latitude, 'longitude' => $longitude]);
        $location = ['latitude' => $latitude, 'longitude' => $longitude, 'formatted_address' => $result['formatted_address'], 'place_id' => $result['place_id']] + array_intersect_key($address, array_flip(['province', 'city_municipality', 'barangay', 'province_code', 'city_code', 'psgc_code']));

        return ['address' => $address, 'pin_token' => $this->token($organizationId, 'pin', $location),
            'message' => 'Review the address from Google Maps and fill in any missing details.'];
    }

    /** @param array<string, mixed> $data */
    private function token(string $organizationId, string $kind, array $data): string
    {
        return Crypt::encryptString(json_encode(['organization_id' => $organizationId, 'expires_at' => now()->addMinutes(30)->timestamp, $kind => $data], JSON_THROW_ON_ERROR));
    }

    /** @return array<string, mixed> */
    private function readToken(string $organizationId, string $token, string $kind): array
    {
        try {
            $result = json_decode(Crypt::decryptString($token), true, 32, JSON_THROW_ON_ERROR);
        } catch (DecryptException|\JsonException) {
            $result = null;
        }
        if (! is_array($result) || ($result['organization_id'] ?? null) !== $organizationId || ($result['expires_at'] ?? 0) < now()->timestamp || ! is_array($result[$kind] ?? null)) {
            throw ValidationException::withMessages(['address' => 'This map location has expired. Select the pin again or retry the address lookup.']);
        }

        return $result[$kind];
    }

    /** @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function validated(string $organizationId, array $input): array
    {
        if (($input['source'] ?? null) === 'MANUAL') {
            $canonical = $this->canonical($input);

            return $canonical + [
                'source' => 'MANUAL', 'provider' => null, 'provider_place_id' => null,
                'latitude' => null, 'longitude' => null,
                'formatted_address' => implode(', ', array_filter([$canonical['unit'], $canonical['street'], $canonical['barangay'], $canonical['city_municipality'], $canonical['province'], $canonical['postal_code'], 'Philippines'])),
            ];
        }
        $canonical = $this->hasCodes($input) ? $this->canonical($input) : self::fields($input);
        $resolution = $this->readResolution($organizationId, $input['resolution_token'] ?? null);
        if ($resolution === null || $resolution['expires_at'] < now()->timestamp
            || array_intersect_key($resolution['address'], $canonical) !== $canonical) {
            throw ValidationException::withMessages(['address' => 'Resolve the current address on the map before saving. The previous location is missing, expired, or belongs to a different address.']);
        }

        return $resolution['address'];
    }

    /**
     * @param  array<string, mixed>  $draft
     * @return array{latitude: float, longitude: float, resolution_expired: bool}|null
     */
    public function draftPreview(string $organizationId, array $draft): ?array
    {
        if (($draft['source'] ?? null) !== 'MAP') {
            return null;
        }
        foreach (self::ADDRESS_FIELDS as $field) {
            if (isset($draft[$field]) && ! is_string($draft[$field])) {
                return null;
            }
        }
        $resolution = $this->readResolution($organizationId, $draft['resolution_token'] ?? null);
        $fields = self::fields($draft);
        if ($resolution === null || array_intersect_key($resolution['address'], $fields) !== $fields) {
            return null;
        }
        $latitude = $resolution['address']['latitude'] ?? null;
        $longitude = $resolution['address']['longitude'] ?? null;
        if (! is_numeric($latitude) || ! is_numeric($longitude) || ! PhilippineBounds::contains((float) $latitude, (float) $longitude)) {
            return null;
        }

        // A saved pin can still be displayed after its submission authorization expires.
        return ['latitude' => (float) $latitude, 'longitude' => (float) $longitude, 'resolution_expired' => $resolution['expires_at'] < now()->timestamp];
    }

    /** @return array{address: array<string, mixed>, expires_at: int}|null */
    private function readResolution(string $organizationId, mixed $token): ?array
    {
        if (! is_string($token) || $token === '' || strlen($token) > 8192) {
            return null;
        }
        try {
            $resolution = json_decode(Crypt::decryptString($token), true, 32, JSON_THROW_ON_ERROR);
        } catch (DecryptException|\JsonException) {
            return null;
        }
        if (! is_array($resolution) || ($resolution['organization_id'] ?? null) !== $organizationId
            || ! is_int($resolution['expires_at'] ?? null) || ! is_array($resolution['address'] ?? null)) {
            return null;
        }

        return ['address' => $resolution['address'], 'expires_at' => $resolution['expires_at']];
    }

    /** @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function canonical(array $input): array
    {
        if ($this->hasCodes($input)) {
            return $this->directory->validateAddress($input) + array_intersect_key(self::fields($input), array_flip(['street', 'unit', 'postal_code']));
        }
        $fields = self::fields($input);

        return $fields + array_intersect_key($this->match($fields), array_flip(['province_code', 'city_code', 'psgc_code', 'psgc_source']));
    }

    /** @param array<string, mixed> $input */
    private function hasCodes(array $input): bool
    {
        return isset($input['province_code']) || isset($input['city_code']) || isset($input['psgc_code']);
    }

    /** @param array<string, mixed> $input
     * @return array<string, string>
     */
    public static function fields(array $input): array
    {
        $fields = [];
        foreach (self::ADDRESS_FIELDS as $field) {
            $fields[$field] = trim((string) ($input[$field] ?? ''));
        }

        return $fields;
    }

    /** @param array<string, mixed> $address
     * @return array<string, mixed>
     */
    private function match(array $address): array
    {
        try {
            $matched = $this->directory->match($address);
        } catch (ValidationException) {
            return [];
        }

        return $matched + (isset($matched['city_code']) ? ['psgc_source' => 'PSGC_CLOUD_V2'] : []);
    }

    /** @param array<string, mixed> $pin
     * @param  array<string, mixed>  $address
     */
    private function matchesPin(array $pin, array $address): bool
    {
        foreach (['province' => 'province_code', 'city_municipality' => 'city_code', 'barangay' => 'psgc_code'] as $name => $code) {
            if (! empty($pin[$code]) && ! empty($address[$code])) {
                if ($pin[$code] !== $address[$code]) {
                    return false;
                }

                continue;
            }
            // Google can label a district or subdivision as a sublocality. Only compare a confirmed barangay.
            if ($name === 'barangay' && empty($pin[$code])) {
                continue;
            }
            if (! empty($pin[$name]) && ! empty($address[$name]) && mb_strtolower((string) $pin[$name]) !== mb_strtolower((string) $address[$name])) {
                return false;
            }
        }

        return true;
    }
}
