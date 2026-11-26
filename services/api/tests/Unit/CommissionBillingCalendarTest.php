<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Finance\CommissionBillingCalendar;
use App\Domain\Identity\AuthenticationException;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class CommissionBillingCalendarTest extends TestCase
{
    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    /** @return iterable<string, array{string, string, bool}> */
    public static function boundaries(): iterable
    {
        yield 'last second in Manila' => ['2026-11-30', '2026-11-30T15:59:59.999999Z', false];
        yield 'midnight in Manila' => ['2026-11-30', '2026-11-30T16:00:00Z', true];
        yield 'year end before midnight' => ['2026-12-31', '2026-12-31T15:59:59Z', false];
        yield 'new year in Manila' => ['2026-12-31', '2026-12-31T16:00:00Z', true];
        yield 'leap day before midnight' => ['2028-02-29', '2028-02-29T15:59:59Z', false];
        yield 'leap month closed' => ['2028-02-29', '2028-02-29T16:00:00Z', true];
        yield 'future bill' => ['2026-12-31', '2026-11-24T00:00:00Z', false];
        yield 'partial legacy period still waits for month end' => ['2026-11-15', '2026-11-24T00:00:00Z', false];
        yield 'earlier unpaid bill' => ['2026-10-31', '2026-11-24T00:00:00Z', true];
    }

    #[DataProvider('boundaries')]
    public function test_only_closed_philippine_billing_periods_can_be_collected(string $periodEnd, string $now, bool $closed): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse($now));
        self::assertSame($closed, CommissionBillingCalendar::isClosed($periodEnd));
        if ($closed) {
            CommissionBillingCalendar::assertClosed($periodEnd);
        } else {
            try {
                CommissionBillingCalendar::assertClosed($periodEnd);
                self::fail('An unfinished billing month must reject collection.');
            } catch (AuthenticationException $exception) {
                self::assertSame('COMMISSION_MONTH_NOT_ENDED', $exception->errorCode);
                self::assertSame(409, $exception->httpStatus);
            }
        }
    }
}
