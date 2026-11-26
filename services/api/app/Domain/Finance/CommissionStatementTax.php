<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;

/** FIN-03: disclose included service VAT from postings, never from today's tax configuration. */
final class CommissionStatementTax
{
    /** @return array{commission_exclusive_centavos: int, vat_centavos: int, total_inclusive_centavos: int}|null */
    public static function forStatement(object $statement): ?array
    {
        $lines = DB::table('fee_statement_lines as l')
            ->leftJoin('fee_statement_lines as corrected', 'corrected.id', '=', 'l.corrects_line_id')
            ->leftJoin('financial_ledger_entries as e', function (JoinClause $join) use ($statement): void {
                $join->whereRaw('e.source_id = COALESCE(l.fee_assessment_id, l.fee_adjustment_id, corrected.fee_adjustment_id)')
                    ->whereRaw("e.source_type = CASE WHEN l.fee_assessment_id IS NOT NULL THEN 'FEE_ASSESSMENT' ELSE 'FEE_ADJUSTMENT' END")
                    ->where('e.environment', $statement->environment)->where('e.ledger', FinancialLedgerService::PLATFORM_FEE)
                    ->whereIn('e.account_code', ['FEE_REVENUE', 'OUTPUT_VAT']);
            })
            ->where('l.fee_statement_id', $statement->id)
            ->groupBy('l.id', 'l.line_type', 'l.amount_centavos')
            ->selectRaw("l.line_type, l.amount_centavos,
                COALESCE(SUM(CASE WHEN (l.line_type = 'EARNED_COMMISSION' AND e.direction = 'CREDIT') OR (l.line_type <> 'EARNED_COMMISSION' AND e.direction = 'DEBIT') THEN e.amount_centavos ELSE -e.amount_centavos END), 0) AS posted,
                COALESCE(SUM(CASE WHEN e.account_code = 'OUTPUT_VAT' THEN CASE WHEN (l.line_type = 'EARNED_COMMISSION' AND e.direction = 'CREDIT') OR (l.line_type <> 'EARNED_COMMISSION' AND e.direction = 'DEBIT') THEN e.amount_centavos ELSE -e.amount_centavos END ELSE 0 END), 0) AS vat")
            ->get()->map(static fn (object $line): array => ['type' => (string) $line->line_type, 'amount' => (int) $line->amount_centavos, 'posted' => (int) $line->posted, 'vat' => (int) $line->vat])->all();

        return self::summarize((int) $statement->charges_centavos, (int) $statement->credits_centavos, $lines);
    }

    /**
     * Missing or inconsistent legacy evidence is unavailable, never an invented zero-VAT assessment.
     * Credit transfers/reversals follow the original adjustment's posted VAT, including rounding corrections.
     *
     * @param  list<array{type: string, amount: int, posted: int, vat: int}>  $lines
     * @return array{commission_exclusive_centavos: int, vat_centavos: int, total_inclusive_centavos: int}|null
     */
    public static function summarize(int $charges, int $credits, array $lines): ?array
    {
        $recordedCharges = $recordedCredits = $vat = 0;
        foreach ($lines as $line) {
            if ($line['posted'] !== $line['amount'] || $line['vat'] < 0 || $line['vat'] > $line['amount']) {
                return null;
            }
            switch ($line['type']) {
                case 'EARNED_COMMISSION':
                    $recordedCharges += $line['amount'];
                    $vat += $line['vat'];
                    break;
                case 'CREDIT':
                case 'CREDIT_TRANSFER':
                    $recordedCredits += $line['amount'];
                    $vat -= $line['vat'];
                    break;
                case 'CREDIT_REVERSAL':
                    $recordedCredits -= $line['amount'];
                    $vat += $line['vat'];
                    break;
                default:
                    return null;
            }
        }
        $total = max(0, $charges - $credits);
        if ($recordedCharges !== $charges || $recordedCredits !== $credits || $vat < 0 || $vat > $total) {
            return null;
        }

        return ['commission_exclusive_centavos' => $total - $vat, 'vat_centavos' => $vat, 'total_inclusive_centavos' => $total];
    }
}
