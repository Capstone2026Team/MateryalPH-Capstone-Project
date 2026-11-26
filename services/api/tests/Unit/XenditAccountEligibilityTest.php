<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Finance\XenditAccountEligibility;
use App\Domain\Identity\AuthenticationException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class XenditAccountEligibilityTest extends TestCase
{
    /** @return array<string, mixed> */
    private function account(): array
    {
        return ['provider_account_id' => 'business_test_123', 'status' => 'LIVE', 'profile' => ['type' => 'MANAGED', 'country' => 'PH', 'email' => 'Owner@example.test', 'business_name' => 'Vendor Hardware']];
    }

    public function test_only_ready_platform_accessible_managed_accounts_with_verified_email_are_eligible(): void
    {
        XenditAccountEligibility::assert($this->account(), 'business_test_123', ['owner@example.test']);
        $this->addToAssertionCount(1);
    }

    /** @return array<string, array{string, mixed}> */
    public static function invalid(): array
    {
        return ['wrong reference' => ['provider_account_id', 'another_account'], 'not ready' => ['status', 'REGISTERED'],
            'platform owned' => ['type', 'OWNED'], 'foreign account' => ['country', 'ID'],
            'unverified email' => ['email', 'another@example.test'], 'missing email' => ['email', null], 'missing name' => ['business_name', '']];
    }

    #[DataProvider('invalid')]
    public function test_rejects_unproven_or_wrong_accounts(string $field, mixed $value): void
    {
        $account = $this->account();
        if (in_array($field, ['status', 'provider_account_id'], true)) {
            $account[$field] = $value;
        } else {
            $account['profile'][$field] = $value;
        }
        $this->expectException(AuthenticationException::class);
        XenditAccountEligibility::assert($account, 'business_test_123', ['owner@example.test']);
    }

    public function test_no_verified_email_cannot_claim_an_account(): void
    {
        $this->expectException(AuthenticationException::class);
        XenditAccountEligibility::assert($this->account(), 'business_test_123', []);
    }
}
