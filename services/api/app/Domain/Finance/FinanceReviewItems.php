<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Payment, refund and commission exceptions retain their deduplicated review trail. */
final class FinanceReviewItems
{
    public const ACTIVE_KINDS = ['FEE_OVERPAYMENT', 'LATE_CAPTURE_COMPENSATION', 'PAYMENT_MISMATCH', 'REFUND_MISMATCH', 'REFUND_EXCEPTION', 'PAID_FEE_CREDIT_PAYABLE', 'STATEMENT_OVERDUE', 'FEE_CREDIT_PROPOSAL'];

    /**
     * @param  array<string, mixed>  $expected
     * @param  array<string, mixed>  $reported
     */
    public function reviewItem(string $environment, ?string $organizationId, string $kind, string $sourceId, string $reason, string $summary, array $expected = [], array $reported = [], string $sourceType = 'PAYMENT'): void
    {
        DB::table('finance_review_items')->insertOrIgnore(['id' => (string) Str::uuid7(), 'environment' => $environment, 'kind' => $kind, 'vendor_organization_id' => $organizationId,
            'source_type' => $sourceType, 'source_id' => $sourceId, 'reason_code' => $reason, 'summary' => $summary, 'expected' => json_encode($expected, JSON_THROW_ON_ERROR),
            'reported' => json_encode($reported, JSON_THROW_ON_ERROR), 'state' => 'OPEN', 'dedupe_key' => $kind.':'.$sourceType.':'.$sourceId.':'.$reason, 'created_at' => now(), 'updated_at' => now()]);
    }

    public static function pesos(int $centavos): string
    {
        return number_format(intdiv($centavos, 100)).'.'.str_pad((string) ($centavos % 100), 2, '0', STR_PAD_LEFT);
    }
}
