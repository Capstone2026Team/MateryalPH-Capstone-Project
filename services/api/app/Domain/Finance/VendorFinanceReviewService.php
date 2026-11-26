<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * The Vendor Owner's view of FIN-10 reviews that concern the store: commission statement approval and payment status
 * (including overdue debt) and open payment, refund or commission reviews. Owner-only (finance.view); a Store
 * Manager or other staff receive 403. Internal reviewer
 * notes, other Vendors and taxpayer identifiers are never included.
 */
final class VendorFinanceReviewService
{
    public function __construct(private readonly FinanceAccess $access) {}

    /** @return array<string, mixed> */
    public function reviews(Request $request): array
    {
        $scope = $this->access->owner($request);
        $organization = $scope['organization_id'];
        $today = CarbonImmutable::now('Asia/Manila')->toDateString();

        return [
            'label' => 'DEMO — No real funds or BIR filing',
            'statements' => DB::table('fee_statements')->where('vendor_organization_id', $organization)->whereIn('state', ['ISSUED', 'PARTIALLY_PAID', 'PAID'])->orderByDesc('period_start')->limit(12)
                ->get(['id', 'statement_reference', 'period_start', 'period_end', 'due_on', 'state', 'charges_centavos', 'credits_centavos', 'paid_centavos', 'outstanding_centavos', 'approved_at'])
                ->map(static fn (object $row): array => ['id' => (string) $row->id, 'reference' => $row->statement_reference, 'period_start' => (string) $row->period_start, 'period_end' => (string) $row->period_end,
                    'due_on' => (string) $row->due_on, 'state' => (string) $row->state, 'charges_centavos' => (int) $row->charges_centavos, 'credits_centavos' => (int) $row->credits_centavos,
                    'paid_centavos' => (int) $row->paid_centavos, 'outstanding_centavos' => (int) $row->outstanding_centavos, 'overdue' => (int) $row->outstanding_centavos > 0 && (string) $row->due_on < $today,
                    'approved' => $row->approved_at !== null])->all(),
            'open_reviews' => DB::table('finance_review_items')->whereIn('kind', FinanceReviewItems::ACTIVE_KINDS)->where('vendor_organization_id', $organization)->where('state', 'OPEN')->orderBy('created_at')->limit(25)->get(['id', 'kind', 'created_at'])
                ->map(static fn (object $row): array => ['id' => (string) $row->id, 'kind' => (string) $row->kind, 'label' => self::label((string) $row->kind),
                    'created_at' => CarbonImmutable::parse((string) $row->created_at)->toIso8601String()])->all(),
        ];
    }

    private static function label(string $kind): string
    {
        return match ($kind) {
            'STATEMENT_OVERDUE' => 'A commission statement is overdue.',
            'FEE_CREDIT_PROPOSAL', 'PAID_FEE_CREDIT_PAYABLE' => 'A commission fee credit is being reviewed.',
            default => 'A platform finance review is in progress.',
        };
    }
}
