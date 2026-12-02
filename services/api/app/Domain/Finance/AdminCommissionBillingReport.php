<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class AdminCommissionBillingReport
{
    public function __construct(private readonly FinanceAccess $access) {}

    /** @return array<string, mixed> */
    public function forYear(Request $request, int $year): array
    {
        $this->access->admin($request, 'finance.view');

        $start = sprintf('%04d-01-01', $year);
        $end = sprintf('%04d-12-31', $year);
        $today = CarbonImmutable::now('Asia/Manila')->toDateString();
        $statements = DB::table('fee_statements as s')
            ->where('s.environment', FinancialSnapshotService::ENVIRONMENT)
            ->whereIn('s.state', ['ISSUED', 'PARTIALLY_PAID', 'PAID'])
            ->whereBetween('s.period_start', [$start, $end])
            ->selectRaw("s.period_start, GREATEST(0, s.charges_centavos - s.credits_centavos) AS billed_centavos,
                s.credits_centavos, s.outstanding_centavos,
                CASE WHEN s.state IN ('ISSUED', 'PARTIALLY_PAID') AND s.due_on < ? THEN s.outstanding_centavos ELSE 0 END AS overdue_centavos,
                0::bigint AS collected_centavos, 0::bigint AS refunded_centavos", [$today]);
        $collections = CommissionService::collections()
            ->join('fee_statements as s', 's.id', '=', 'a.fee_statement_id')
            ->whereBetween('s.period_start', [$start, $end])
            ->selectRaw('s.period_start, 0, 0, 0, 0, a.amount_centavos, 0');
        $refunds = CommissionService::feeRefunds()
            ->join('fee_statements as s', 's.id', '=', 'r.fee_statement_id')
            ->whereBetween('s.period_start', [$start, $end])
            ->selectRaw('s.period_start, 0, 0, 0, 0, 0, r.amount_centavos');
        $metrics = DB::query()->fromSub($statements->unionAll($collections)->unionAll($refunds), 'billing_movements')
            ->selectRaw('EXTRACT(MONTH FROM period_start)::int AS month, SUM(billed_centavos) AS billed_centavos,
                SUM(credits_centavos) AS credits_centavos, SUM(outstanding_centavos) AS outstanding_centavos,
                SUM(overdue_centavos) AS overdue_centavos, SUM(collected_centavos) AS collected_centavos,
                SUM(refunded_centavos) AS refunded_centavos')
            ->groupBy('month')->get()->keyBy('month');

        $months = [];
        for ($month = 1; $month <= 12; $month++) {
            $row = $metrics->get($month);
            $months[] = [
                'month' => sprintf('%04d-%02d', $year, $month),
                'billed_centavos' => (int) ($row->billed_centavos ?? 0),
                'credits_centavos' => (int) ($row->credits_centavos ?? 0),
                'outstanding_centavos' => (int) ($row->outstanding_centavos ?? 0),
                'overdue_centavos' => (int) ($row->overdue_centavos ?? 0),
                'collected_centavos' => (int) ($row->collected_centavos ?? 0),
                'refunded_centavos' => (int) ($row->refunded_centavos ?? 0),
            ];
        }

        $refundPayable = DB::table('financial_ledger_entries')->where('ledger', FinancialLedgerService::PLATFORM_FEE)
            ->where('account_code', 'FEE_REFUND_PAYABLE')
            ->selectRaw("COALESCE(SUM(CASE WHEN direction = 'CREDIT' THEN amount_centavos ELSE -amount_centavos END), 0) AS amount")
            ->value('amount');

        return [
            'year' => $year,
            'months' => $months,
            'refunds_owed_centavos' => max(0, (int) $refundPayable),
            'pending_credit_count' => DB::table('finance_review_items')->where('kind', 'FEE_CREDIT_PROPOSAL')->where('state', 'OPEN')->count(),
        ];
    }
}
