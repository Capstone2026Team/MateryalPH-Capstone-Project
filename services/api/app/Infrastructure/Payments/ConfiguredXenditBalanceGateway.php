<?php

declare(strict_types=1);

namespace App\Infrastructure\Payments;

use App\Domain\Payments\PaymentProviderException;
use App\Domain\Payments\ProviderAmount;
use App\Domain\Payments\XenditBalanceGateway;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

/** Explicit, read-only platform and Vendor balance lookups; no account or calculated-balance fallback. */
final class ConfiguredXenditBalanceGateway implements XenditBalanceGateway
{
    public function balance(string $providerAccountId): int
    {
        if (preg_match('/^[A-Za-z0-9_-]{3,128}$/D', $providerAccountId) !== 1) {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE, 'XENDIT_BALANCE_NOT_CONFIGURED');
        }

        return $this->readBalance($providerAccountId);
    }

    public function platformBalance(): int
    {
        return $this->readBalance(null);
    }

    private function readBalance(?string $providerAccountId): int
    {
        $key = config('services.xendit.secret_key');
        if (! is_string($key) || ! str_starts_with($key, 'xnd_development_')
            || config('services.xendit.mode') !== 'TEST'
            || rtrim((string) config('services.xendit.base_url', 'https://api.xendit.co'), '/') !== 'https://api.xendit.co') {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE, 'XENDIT_BALANCE_NOT_CONFIGURED');
        }

        try {
            $response = Http::withBasicAuth($key, '')->acceptJson()->withoutRedirecting()
                ->withHeaders($providerAccountId === null ? [] : ['for-user-id' => $providerAccountId])
                ->connectTimeout((int) config('services.xendit.timeout_seconds', 5))
                ->timeout((int) config('services.xendit.timeout_seconds', 5))
                ->get('https://api.xendit.co/balance', ['account_type' => 'CASH', 'currency' => 'PHP']);
        } catch (ConnectionException) {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE, 'XENDIT_BALANCE_UNAVAILABLE');
        }
        if (! $response->successful()) {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE,
                in_array($response->status(), [401, 403], true) ? 'XENDIT_BALANCE_ACCESS_REQUIRED' : 'XENDIT_BALANCE_UNAVAILABLE',
                $response->status());
        }

        $amount = $response->json('balance');
        // Provider balances may be negative. Convert the magnitude with the existing exact-money boundary.
        $negative = is_numeric($amount) && str_starts_with((string) $amount, '-');
        $magnitude = $negative ? substr((string) $amount, 1) : $amount;
        if ((! is_int($magnitude) && ! is_float($magnitude) && ! is_string($magnitude))
            || preg_match('/^\d{1,12}(?:\.\d{1,2})?$/D', (string) $magnitude) !== 1) {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE, 'XENDIT_BALANCE_INVALID');
        }
        $centavos = ProviderAmount::toCentavos($magnitude);
        if ($centavos === null) {
            throw new PaymentProviderException(PaymentProviderException::UNAVAILABLE, 'XENDIT_BALANCE_INVALID');
        }

        return $negative ? -$centavos : $centavos;
    }
}
