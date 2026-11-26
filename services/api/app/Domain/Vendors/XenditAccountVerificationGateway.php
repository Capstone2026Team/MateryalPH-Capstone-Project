<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

interface XenditAccountVerificationGateway
{
    /** @return array{provider_account_id: string, status: string, provider_created_at: ?string} */
    public function initiate(string $email, string $businessName): array;

    /** @return array{provider_account_id: string, status: string, capabilities: array<string, mixed>, profile?: array{business_name: ?string, email: ?string, type: string, country: ?string, created_at: ?string}} */
    public function reconcile(string $providerAccountId): array;
}
