<?php

declare(strict_types=1);

namespace App\Domain\Identity;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

final class AccountEmail
{
    /** @return Builder<User> */
    public static function conflicts(string $email, string $accountType): Builder
    {
        $query = User::query()->whereRaw('LOWER(email) = ?', [mb_strtolower(trim($email))]);

        // Buyer and Vendor identities may share a mailbox; Admin addresses stay reserved.
        return $accountType === 'ADMIN' ? $query : $query->whereIn('account_type', [$accountType, 'ADMIN']);
    }
}
