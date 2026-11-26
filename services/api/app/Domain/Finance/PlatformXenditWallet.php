<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Payments\PaymentProviderException;
use App\Domain\Payments\XenditBalanceGateway;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

/** Authorized provider balance only; local commission collections never stand in for available funds. */
final class PlatformXenditWallet
{
    public function __construct(private readonly FinanceAccess $access, private readonly XenditBalanceGateway $gateway) {}

    /** @return array<string, mixed> */
    public function show(Request $request): array
    {
        $this->access->admin($request, 'finance.view');
        $balance = null;
        $checkedAt = null;
        $errorCode = null;
        $status = 'UNAVAILABLE';
        try {
            // No caller-supplied account, transaction, database lock or payment mutation.
            $balance = $this->gateway->platformBalance();
            $checkedAt = CarbonImmutable::now()->utc()->toIso8601String();
            $status = 'AVAILABLE';
        } catch (PaymentProviderException $error) {
            $errorCode = in_array($error->safeCode, ['XENDIT_BALANCE_ACCESS_REQUIRED', 'XENDIT_BALANCE_NOT_CONFIGURED', 'XENDIT_BALANCE_INVALID'], true)
                ? $error->safeCode : 'XENDIT_BALANCE_UNAVAILABLE';
        }

        return ['environment' => 'TEST', 'currency' => 'PHP', 'balance_status' => $status,
            'balance_centavos' => $balance, 'balance_checked_at' => $checkedAt, 'balance_error_code' => $errorCode];
    }
}
