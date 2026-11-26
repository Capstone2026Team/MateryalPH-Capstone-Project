<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Finance\CommissionStatementTax;
use PHPUnit\Framework\TestCase;

final class CommissionStatementTaxTest extends TestCase
{
    public function test_vat_is_included_and_credit_tax_uses_the_original_rounded_postings(): void
    {
        $lines = [
            ['type' => 'EARNED_COMMISSION', 'amount' => 20000, 'posted' => 20000, 'vat' => 2143],
            ['type' => 'CREDIT', 'amount' => 4000, 'posted' => 4000, 'vat' => 429],
        ];
        self::assertSame(['commission_exclusive_centavos' => 14286, 'vat_centavos' => 1714, 'total_inclusive_centavos' => 16000], CommissionStatementTax::summarize(20000, 4000, $lines));
        $lines[] = ['type' => 'CREDIT_TRANSFER', 'amount' => 16000, 'posted' => 16000, 'vat' => 1714];
        self::assertSame(['commission_exclusive_centavos' => 0, 'vat_centavos' => 0, 'total_inclusive_centavos' => 0], CommissionStatementTax::summarize(20000, 20000, $lines));
    }

    public function test_mixed_tax_treatments_and_per_order_rounding_are_not_recomputed_from_the_bill_total(): void
    {
        $lines = array_fill(0, 3, ['type' => 'EARNED_COMMISSION', 'amount' => 5, 'posted' => 5, 'vat' => 1]);
        $lines[] = ['type' => 'EARNED_COMMISSION', 'amount' => 20000, 'posted' => 20000, 'vat' => 0];
        self::assertSame(['commission_exclusive_centavos' => 20012, 'vat_centavos' => 3, 'total_inclusive_centavos' => 20015], CommissionStatementTax::summarize(20015, 0, $lines));
    }

    public function test_recorded_non_vat_and_relocated_credits_preserve_the_source_tax(): void
    {
        $lines = [
            ['type' => 'EARNED_COMMISSION', 'amount' => 20000, 'posted' => 20000, 'vat' => 0],
            ['type' => 'CREDIT', 'amount' => 4000, 'posted' => 4000, 'vat' => 429],
            ['type' => 'CREDIT_REVERSAL', 'amount' => 4000, 'posted' => 4000, 'vat' => 429],
        ];
        self::assertSame(['commission_exclusive_centavos' => 20000, 'vat_centavos' => 0, 'total_inclusive_centavos' => 20000], CommissionStatementTax::summarize(20000, 0, $lines));
    }

    public function test_missing_or_inconsistent_history_is_unavailable_instead_of_zero_vat(): void
    {
        self::assertNull(CommissionStatementTax::summarize(20000, 0, []));
        self::assertNull(CommissionStatementTax::summarize(20000, 0, [['type' => 'EARNED_COMMISSION', 'amount' => 20000, 'posted' => 0, 'vat' => 0]]));
        self::assertNull(CommissionStatementTax::summarize(20000, 0, [['type' => 'EARNED_COMMISSION', 'amount' => 20000, 'posted' => 20000, 'vat' => 20001]]));
    }
}
