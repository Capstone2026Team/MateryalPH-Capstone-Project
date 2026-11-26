<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Finance\CommissionService;
use App\Domain\Finance\FinancialCalculator;
use App\Domain\Finance\Money;
use App\Domain\Payments\ProcessingFeeCalculator;
use App\Domain\Payments\ProviderAmount;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * FIN-06 worked demo amounts and the FIN-04A pure fixtures, in exact centavos (pesos × 100). Database-backed
 * fixtures (locking, rollover, concurrency) live in the feature suites.
 */
final class PhaseElevenFinanceRulesTest extends TestCase
{
    public function test_fin06_direct_cod_and_mixed_cod_nrpc(): void
    {
        $commercial = FinancialCalculator::commercial([['line_id' => 'a', 'quantity' => '1', 'unit_price_centavos' => 1000000, 'tax_category' => 'NON_VAT']], 0, 50000);
        $direct = FinancialCalculator::paymentMatrix($commercial, 'CASH_ON_DELIVERY', null);
        self::assertSame([null, 0, 1050000, 'NOT_APPLICABLE'], [$direct['purpose'], $direct['online_principal_centavos'], $direct['physical_balance_centavos'], $direct['processing_fee']['status']]);
        self::assertSame(20000, Money::commission($commercial['materials_exclusive_centavos']), 'One completion fee; no platform CWT event for direct cash.');

        $withNrpc = FinancialCalculator::commercial([['line_id' => 'a', 'quantity' => '1', 'unit_price_centavos' => 1000000, 'tax_category' => 'NON_VAT']], 0, 50000, ['amount_centavos' => 100000, 'allocations' => ['a' => 100000]]);
        $mixed = FinancialCalculator::paymentMatrix($withNrpc, 'CASH_ON_DELIVERY', 2000);
        self::assertSame(['NRPC_ASSURANCE_PAYMENT', 102000, 950000], [$mixed['purpose'], $mixed['amount_due_online_centavos'], $mixed['physical_balance_centavos']],
            'The ₱20 fee is not credited as material principal: the balance drops by ₱1,000 only.');
        self::assertSame(20000, Money::commission($withNrpc['materials_exclusive_centavos']), 'NRPC is counted once inside one completion fee.');
    }

    public function test_fin06_partial_return_credit_and_vat_registered_platform_fee(): void
    {
        self::assertSame(['target_centavos' => 16000, 'credit_centavos' => 4000], CommissionService::creditTarget(1000000, 20000, 0, 200000));
        self::assertSame(['target_centavos' => 0, 'credit_centavos' => 16000], CommissionService::creditTarget(1000000, 20000, 4000, 1000000), 'The final reversal consumes every remaining fee centavo.');
        self::assertSame(['fee_centavos' => 20000, 'vat_centavos' => 2143, 'revenue_centavos' => 17857], CommissionService::feeVat(20000, 'DEMO_VAT_12'));
        self::assertSame(['fee_centavos' => 20000, 'vat_centavos' => 0, 'revenue_centavos' => 20000], CommissionService::feeVat(20000, 'DEMO_NONVAT'));
    }

    public function test_successive_credits_preserve_original_vat_and_reverse_every_centavo_exactly(): void
    {
        $first = CommissionService::creditSplit(20000, 2143, 0, 0, 4000);
        $last = CommissionService::creditSplit(20000, 2143, 4000, $first['vat_centavos'], 16000);
        self::assertSame(2143, $first['vat_centavos'] + $last['vat_centavos']);
        self::assertSame(17857, $first['revenue_centavos'] + $last['revenue_centavos']);
        self::assertSame(['vat_centavos' => 0, 'revenue_centavos' => 4000], CommissionService::creditSplit(20000, 0, 0, 0, 4000));
        self::assertSame(['vat_centavos' => 1, 'revenue_centavos' => 4], CommissionService::creditSplit(5, 1, 0, 0, 5));
    }

    public function test_return_credits_use_the_original_order_rate_and_full_returns_consume_the_remainder(): void
    {
        self::assertSame(['target_centavos' => 26000, 'credit_centavos' => 6500], CommissionService::creditTarget(1000000, 32500, 0, 200000, 325));
        self::assertSame(['target_centavos' => 0, 'credit_centavos' => 26000], CommissionService::creditTarget(1000000, 32500, 6500, 1000000, 325));
        self::assertSame(['target_centavos' => 0, 'credit_centavos' => 0], CommissionService::creditTarget(1000000, 0, 0, 200000, 0));
    }

    /** @return iterable<string, array{0: int, 1: array{rate_ppm: int, fixed_centavos: int, fee_vat_basis_points: int, rate_includes_vat: bool}}> */
    public static function feeCases(): iterable
    {
        $gcash = ['rate_ppm' => 23000, 'fixed_centavos' => 0, 'fee_vat_basis_points' => 1200, 'rate_includes_vat' => false];
        $card = ['rate_ppm' => 32000, 'fixed_centavos' => 1000, 'fee_vat_basis_points' => 1200, 'rate_includes_vat' => false];
        foreach ([1, 99, 10000, 1000000, 1050000, 123456789] as $principal) {
            yield 'gcash '.$principal => [$principal, $gcash];
            yield 'card '.$principal => [$principal, $card];
        }
    }

    #[DataProvider('feeCases')]
    public function test_processing_fee_gross_up_covers_exactly_the_provider_charge_on_the_fee_inclusive_total(int $principal, array $quote): void
    {
        $result = ProcessingFeeCalculator::grossUp($principal, $quote);
        self::assertSame($result['fee_centavos'], ProcessingFeeCalculator::charge($principal + $result['fee_centavos'], $quote)['charge_centavos']);
        self::assertSame($principal + $result['fee_centavos'], $result['total_centavos']);
        self::assertGreaterThanOrEqual(ProcessingFeeCalculator::charge($principal, $quote)['charge_centavos'], $result['fee_centavos'], 'No undercharge from multiplying only the principal.');
    }

    public function test_provider_amounts_round_trip_without_float_drift(): void
    {
        self::assertSame(10600, ProviderAmount::toCentavos(106));
        self::assertSame(10601, ProviderAmount::toCentavos(106.01));
        self::assertSame(1, ProviderAmount::toCentavos('0.01'));
        self::assertNull(ProviderAmount::toCentavos(1.001));
        self::assertNull(ProviderAmount::toCentavos(-1));
        self::assertSame(106.01, ProviderAmount::toProvider(10601));
        self::assertSame(106, ProviderAmount::toProvider(10600));
    }
}
