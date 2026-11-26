<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Identity\AuthenticationException;

final class XenditAccountEligibility
{
    /** @param array<string, mixed> $verified
     * @param  list<string>  $verifiedEmails
     */
    public static function assert(array $verified, string $requestedId, array $verifiedEmails): void
    {
        $profile = $verified['profile'] ?? [];
        $email = is_string($profile['email'] ?? null) ? strtolower($profile['email']) : '';
        if (($verified['provider_account_id'] ?? null) !== $requestedId || ($verified['status'] ?? null) !== 'LIVE'
            || ($profile['type'] ?? null) !== 'MANAGED' || ($profile['country'] ?? null) !== 'PH'
            || ! is_string($profile['business_name'] ?? null) || trim($profile['business_name']) === ''
            || $email === '' || ! in_array($email, array_map(strtolower(...), $verifiedEmails), true)) {
            throw new AuthenticationException('XENDIT_ACCOUNT_NOT_ELIGIBLE', 'Use a ready Philippine account linked to this platform with your verified Owner or store email. Complete Xendit’s account-linking process first.', 422);
        }
    }
}
