<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Payments\PaymentProviderException;
use App\Domain\Payments\RefundService;
use App\Domain\Payments\XenditBalanceGateway;
use App\Domain\Vendors\XenditAccountVerificationGateway;
use App\Domain\Vendors\XenditProviderUnavailable;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Owner-scoped provider balance and a bounded calendar year of recorded online earnings. */
final class VendorXenditWallet
{
    public function __construct(private readonly FinanceAccess $access, private readonly XenditBalanceGateway $gateway, private readonly XenditAccountVerificationGateway $accounts) {}

    /** @return array<string, mixed> */
    public function show(Request $request, ?int $year): array
    {
        $scope = $this->access->owner($request);
        $now = CarbonImmutable::now('Asia/Manila');
        $year ??= $now->year;
        $account = DB::table('vendor_payment_accounts')->where('vendor_organization_id', $scope['organization_id'])->first();
        $connected = $account !== null && $account->connection_status === 'CONNECTED_TEST'
            && $account->environment === 'TEST' && $account->provider_associated_at !== null
            && is_string($account->provider_account_id) && $account->provider_account_id !== '';

        $start = CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'Asia/Manila')->utc();
        $payments = DB::table('payments as p')->where('p.vendor_organization_id', $scope['organization_id'])
            ->where('p.account_scope', 'VENDOR_SUB_ACCOUNT')->where('p.environment', 'TEST')
            ->where('p.purpose', '<>', 'PLATFORM_FEE_PAYMENT')->where('p.state', 'PAID')->where('p.late_capture', false)
            ->whereNotNull('p.paid_at');
        $earliest = (clone $payments)->min('p.paid_at');
        // Reuse the Finance overview's net principal definition, independently of the selected calendar year.
        $recordedCollections = DB::table('payments as p')->where('p.vendor_organization_id', $scope['organization_id'])
            ->where('p.purpose', '<>', 'PLATFORM_FEE_PAYMENT')->where('p.state', 'PAID')->where('p.late_capture', false)
            ->leftJoinSub(RefundService::paymentTotals($scope['organization_id']), 'r', 'r.source_payment_id', '=', 'p.id')
            ->selectRaw('COALESCE(SUM(GREATEST(0, p.principal_centavos - COALESCE(r.principal_refunded_centavos, 0))), 0) AS collected')->first();
        $totals = (clone $payments)->where('p.paid_at', '>=', $start)->where('p.paid_at', '<', $start->setTimezone('Asia/Manila')->addYear()->utc())
            ->leftJoinSub(RefundService::paymentTotals($scope['organization_id']), 'r', 'r.source_payment_id', '=', 'p.id')
            ->selectRaw("EXTRACT(MONTH FROM p.paid_at AT TIME ZONE 'Asia/Manila')::integer AS month, SUM(GREATEST(0, p.principal_centavos - COALESCE(r.principal_refunded_centavos, 0))) AS earned, COUNT(*) AS payments")
            ->groupByRaw("EXTRACT(MONTH FROM p.paid_at AT TIME ZONE 'Asia/Manila')")->get()->keyBy('month');
        $months = [];
        for ($month = 1; $month <= 12; $month++) {
            $row = $totals->get($month);
            $months[] = ['month' => sprintf('%04d-%02d', $year, $month), 'earnings_centavos' => (int) ($row->earned ?? 0), 'payment_count' => (int) ($row->payments ?? 0)];
        }

        $balance = null;
        $checkedAt = null;
        $balanceError = null;
        $status = 'NOT_CONNECTED';
        $details = ['status' => 'NOT_CONNECTED', 'account_id' => null, 'business_name' => null, 'email' => null,
            'type' => null, 'country' => null, 'provider_status' => null, 'created_at' => null, 'connected_at' => null, 'verified_at' => null];
        if ($connected) {
            $details['status'] = 'UNAVAILABLE';
            $details['account_id'] = $account->provider_account_id;
            $details['connected_at'] = CarbonImmutable::parse($account->provider_associated_at)->utc()->toIso8601String();
            try {
                $verified = $this->accounts->reconcile($account->provider_account_id);
                if ($verified['provider_account_id'] === $account->provider_account_id && isset($verified['profile'])) {
                    $details = array_replace($details, $verified['profile'], ['status' => 'AVAILABLE', 'provider_status' => $verified['status'],
                        'verified_at' => CarbonImmutable::now()->utc()->toIso8601String()]);
                }
            } catch (XenditProviderUnavailable) {
                // Metadata failure does not hide earnings, disconnect the saved account or invent account details.
            }
            try {
                // Authorization and database reads finish before the network call; no transaction or lock is held.
                $balance = $this->gateway->balance($account->provider_account_id);
                $checkedAt = CarbonImmutable::now()->utc()->toIso8601String();
                $status = 'AVAILABLE';
            } catch (PaymentProviderException $error) {
                $status = 'UNAVAILABLE';
                $balanceError = in_array($error->safeCode, ['XENDIT_BALANCE_ACCESS_REQUIRED', 'XENDIT_BALANCE_NOT_CONFIGURED', 'XENDIT_BALANCE_INVALID'], true)
                    ? $error->safeCode : 'XENDIT_BALANCE_UNAVAILABLE';
            }
        }

        return [
            'environment' => 'TEST', 'currency' => 'PHP', 'balance_status' => $status,
            'balance_centavos' => $balance, 'balance_checked_at' => $checkedAt,
            'balance_error_code' => $balanceError,
            'recorded_online_collections_centavos' => (int) $recordedCollections->collected,
            'account_suffix' => $connected ? substr($account->provider_account_id, -6) : null,
            'account_details' => $details,
            'year' => $year, 'current_year' => $now->year,
            'earliest_year' => $earliest === null ? $now->year : min($now->year, CarbonImmutable::parse($earliest)->setTimezone('Asia/Manila')->year),
            'months' => $months, 'annual_earnings_centavos' => array_sum(array_column($months, 'earnings_centavos')),
        ];
    }
}
