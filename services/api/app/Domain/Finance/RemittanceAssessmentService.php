<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Compatibility for the immutable 2026-10-18 migration. Withholding has no runtime entry point. */
final class RemittanceAssessmentService
{
    public function __construct(private readonly FinancialLedgerService $ledger) {}

    public function voidAllFullyRefundedCollections(string $correlationId): void
    {
        DB::transaction(function () use ($correlationId): void {
            // In a fresh migration run, the later migration adds NOT_REQUIRED and closes these cases.
            $canCloseAdjustments = DB::table('migrations')
                ->where('migration', '2026_10_21_000000_add_tax_adjustment_not_required_state')->exists();

            $assessments = DB::table('remittance_assessments as assessments')
                ->join('payments', 'payments.id', '=', 'assessments.payment_id')
                ->where('assessments.obligation_type', 'MERCHANT_CWT')
                ->where('assessments.calculation_state', 'POSTED')
                ->whereNotNull('assessments.accumulator_id')
                ->where('payments.purpose', '<>', 'PLATFORM_FEE_PAYMENT')
                ->whereRaw("(SELECT SUM(refunds.amount_centavos) FROM refunds WHERE refunds.source_payment_id = payments.id AND refunds.target_type = 'ORDER' AND refunds.state = 'REFUNDED') >= payments.total_centavos")
                ->select(['assessments.id', 'assessments.accumulator_id'])
                ->lazyById(200, 'assessments.id', 'id');

            foreach ($assessments as $candidate) {
                $accumulator = DB::table('vendor_withholding_accumulators')->where('id', $candidate->accumulator_id)->lockForUpdate()->first();
                if ($accumulator === null || $accumulator->crossed_at !== null) {
                    continue;
                }
                $assessment = DB::table('remittance_assessments')->where('id', $candidate->id)
                    ->where('calculation_state', 'POSTED')->lockForUpdate()->first();
                if ($assessment === null) {
                    continue;
                }

                $gross = min((int) $assessment->gross_basis_centavos, (int) $accumulator->g_accumulated_centavos);
                $before = (int) $accumulator->g_effective_centavos;
                DB::table('remittance_assessments')->where('id', $assessment->id)->update([
                    'calculation_state' => 'VOIDED', 'updated_at' => now(),
                ]);
                DB::table('vendor_withholding_accumulators')->where('id', $accumulator->id)->update([
                    'g_accumulated_centavos' => (int) $accumulator->g_accumulated_centavos - $gross,
                    'lock_version' => (int) $accumulator->lock_version + 1, 'updated_at' => now(),
                ]);
                DB::table('vendor_withholding_status_events')->insert([
                    'id' => (string) Str::uuid7(), 'accumulator_id' => $accumulator->id, 'from_status' => $accumulator->withholding_status,
                    'to_status' => $accumulator->withholding_status, 'reason_code' => 'COLLECTION_REFUNDED_VOIDED',
                    'g_before_centavos' => $before, 'g_after_centavos' => $before - $gross,
                    'assessment_id' => $assessment->id, 'actor_type' => 'SYSTEM', 'correlation_id' => $correlationId, 'occurred_at' => now(),
                ]);

                $reversal = DB::table('financial_ledger_entries')->where('ledger', FinancialLedgerService::DEMO_FLOW)
                    ->where('source_type', 'ASSESSMENT')->where('source_id', $assessment->id)->orderBy('id')
                    ->get(['account_code', 'direction', 'amount_centavos'])->map(static fn (object $entry): array => [
                        'account' => (string) $entry->account_code, 'direction' => $entry->direction === 'DEBIT' ? 'CREDIT' : 'DEBIT',
                        'amount' => (int) $entry->amount_centavos, 'source_type' => 'ASSESSMENT_VOID', 'source_id' => (string) $assessment->id,
                    ])->all();
                $this->ledger->post(FinancialLedgerService::DEMO_FLOW, 'SIMULATED_VOID', 'DEMO_FLOW:VOID:'.$assessment->id, $reversal, $correlationId);

                if ($canCloseAdjustments) {
                    $this->closeUnstartedAdjustments((string) $assessment->id, (string) $accumulator->organization_id, $correlationId);
                }
            }
        });
    }

    private function closeUnstartedAdjustments(string $assessmentId, string $organizationId, string $correlationId): void
    {
        $note = 'The collection was fully refunded and voided before the taxable year crossed the threshold; no withholding remains to review.';
        $adjustments = DB::table('tax_adjustments')->where('remittance_assessment_id', $assessmentId)
            ->where('opened_by', 'SYSTEM')->where('state', 'ADJUSTMENT_REQUIRED')->whereNull('prepared_by_user_id')
            ->lockForUpdate()->pluck('id');

        foreach ($adjustments as $id) {
            DB::table('tax_adjustments')->where('id', $id)->update([
                'state' => 'NOT_REQUIRED', 'after_values' => json_encode(['closed_by' => 'SYSTEM', 'note' => $note], JSON_THROW_ON_ERROR), 'updated_at' => now(),
            ]);
            DB::table('audit_logs')->insert([
                'id' => (string) Str::uuid7(), 'actor_role' => 'SYSTEM', 'action' => 'TAX_ADJUSTMENT_NOT_REQUIRED', 'resource_type' => 'TAX_ADJUSTMENT',
                'resource_id' => $id, 'vendor_organization_id' => $organizationId, 'before' => json_encode(['state' => 'ADJUSTMENT_REQUIRED'], JSON_THROW_ON_ERROR),
                'after' => json_encode(['state' => 'NOT_REQUIRED'], JSON_THROW_ON_ERROR), 'reason' => $note, 'correlation_id' => $correlationId,
                'succeeded' => true, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }
}
