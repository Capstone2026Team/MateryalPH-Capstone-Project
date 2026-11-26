<?php

declare(strict_types=1);

namespace App\Domain\Payments;

interface XenditBalanceGateway
{
    /** Current provider CASH balance in PHP centavos for an already associated TEST sub-account. */
    public function balance(string $providerAccountId): int;

    /** Current PHP CASH balance of the configured TEST platform account, without a sub-account header. */
    public function platformBalance(): int;
}
