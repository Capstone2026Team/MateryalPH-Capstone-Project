<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Identity\AuthenticationException;
use Carbon\CarbonImmutable;

/** Monthly commission becomes collectible only after its Philippine billing period closes. */
final class CommissionBillingCalendar
{
    public static function closesAt(string $periodEnd): CarbonImmutable
    {
        return CarbonImmutable::parse($periodEnd, 'Asia/Manila')->startOfMonth()->addMonth();
    }

    public static function isClosed(string $periodEnd): bool
    {
        return CarbonImmutable::now()->greaterThanOrEqualTo(self::closesAt($periodEnd));
    }

    public static function assertClosed(string $periodEnd): void
    {
        if (! self::isClosed($periodEnd)) {
            throw new AuthenticationException('COMMISSION_MONTH_NOT_ENDED', 'This month has not ended yet. You can pay after the month ends and the commission bill is issued.', 409);
        }
    }
}
