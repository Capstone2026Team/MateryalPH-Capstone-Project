<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Authorization\RecentAuthentication;
use App\Domain\Identity\AuditRecorder;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Vendors\VendorAuthorityService;
use App\Domain\Vendors\XenditAccountVerificationGateway;
use App\Domain\Vendors\XenditProviderUnavailable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** A platform-authorized account change; no vendor secret key, login token or provider mutation. */
final class VendorXenditAccountManager
{
    private const ENDPOINT = 'VENDOR_XENDIT_ACCOUNT_CHANGE';

    public function __construct(private readonly FinanceAccess $access, private readonly VendorAuthorityService $authority,
        private readonly XenditAccountVerificationGateway $gateway, private readonly RecentAuthentication $authentication,
        private readonly AuditRecorder $audit, private readonly FinanceNotifier $notifier) {}

    /** @return array<string, mixed> */
    public function verify(Request $request, string $accountId): array
    {
        $scope = $this->access->owner($request, 'vendor.payment.configure');
        $this->authority->assertAttestation($request, $scope['organization_id'], 'PAYMENT_CONFIGURATION');
        $current = $this->current($scope['organization_id']);
        if ($current->provider_account_id === $accountId) {
            throw new AuthenticationException('XENDIT_ACCOUNT_UNCHANGED', 'This account is already connected. Enter a different account ID.', 422);
        }
        $this->assertUnclaimed($accountId, $scope['organization_id']);
        try {
            // Only the server's TEST platform key is used. An arbitrary standalone account is inaccessible here.
            $verified = $this->gateway->reconcile($accountId);
        } catch (XenditProviderUnavailable) {
            throw new AuthenticationException('XENDIT_ACCOUNT_NOT_VERIFIED', 'Xendit could not verify access to this TEST account. Complete account linking with Xendit first, or try again later.', 422);
        }
        $organization = DB::table('vendor_organizations')->where('id', $scope['organization_id'])->firstOrFail();
        $emails = [];
        if ($request->user()->email_verified_at !== null) {
            $emails[] = (string) $request->user()->email;
        }
        if ($organization->store_email_verified_at !== null && is_string($organization->store_email)) {
            $emails[] = $organization->store_email;
        }
        XenditAccountEligibility::assert($verified, $accountId, $emails);

        return ['account' => $verified['profile'] + ['status' => 'AVAILABLE', 'account_id' => $accountId, 'provider_status' => $verified['status'],
            'connected_at' => null, 'verified_at' => now()->toIso8601String()], 'lock_version' => (int) $current->lock_version];
    }

    /** @param array{provider_account_id: string, lock_version: int, confirmed: bool} $input
     * @return array{changed: bool, replayed: bool}
     */
    public function change(Request $request, array $input): array
    {
        $scope = $this->access->owner($request, 'vendor.payment.configure');
        $this->authentication->require($request);
        if (! $input['confirmed']) {
            throw new AuthenticationException('XENDIT_CONFIRMATION_REQUIRED', 'Confirm the verified account change before saving.', 422);
        }
        $this->authority->assertAttestation($request, $scope['organization_id'], 'PAYMENT_CONFIGURATION');
        $key = $request->header('Idempotency-Key');
        if (! is_string($key) || ! Str::isUuid($key)) {
            throw new AuthenticationException('IDEMPOTENCY_KEY_REQUIRED', 'A unique request identifier is required.', 422);
        }
        $hash = hash_hmac('sha256', json_encode([$scope['organization_id'], $input], JSON_THROW_ON_ERROR), (string) config('app.key'));
        if ($this->replay($scope['user_id'], $key, $hash)) {
            return ['changed' => true, 'replayed' => true];
        }
        // Revalidate provider access, readiness and ownership immediately before taking any database lock.
        try {
            $verified = $this->verify($request, $input['provider_account_id']);
        } catch (AuthenticationException $error) {
            if ($this->replay($scope['user_id'], $key, $hash)) {
                return ['changed' => true, 'replayed' => true];
            }
            throw $error;
        }

        return DB::transaction(function () use ($request, $scope, $input, $key, $hash, $verified): array {
            DB::table('vendor_organizations')->where('id', $scope['organization_id'])->lockForUpdate()->firstOrFail();
            if ($this->replay($scope['user_id'], $key, $hash)) {
                return ['changed' => true, 'replayed' => true];
            }
            $this->access->owner($request, 'vendor.payment.configure');
            $this->authority->assertAttestation($request, $scope['organization_id'], 'PAYMENT_CONFIGURATION');
            $current = $this->current($scope['organization_id']);
            if ((int) $current->lock_version !== $input['lock_version']) {
                throw new AuthenticationException('XENDIT_CONNECTION_CHANGED', 'The connected account changed. Refresh and verify the account again.', 409);
            }
            foreach ([(string) $current->provider_account_id, $input['provider_account_id']] as $providerId) {
                // The permanent unique claim also closes simultaneous cross-store account-change races.
                DB::table('vendor_xendit_account_claims')->insertOrIgnore(['id' => (string) Str::uuid7(),
                    'vendor_organization_id' => $scope['organization_id'], 'provider_account_id' => $providerId, 'created_at' => now()]);
                $this->assertUnclaimed($providerId, $scope['organization_id']);
            }
            DB::table('vendor_payment_accounts')->where('id', $current->id)->update([
                'provider_account_id' => $input['provider_account_id'], 'provider_status' => $verified['account']['provider_status'],
                'provider_associated_at' => now(), 'last_reconciled_at' => now(), 'last_provider_event_at' => null, 'capabilities' => json_encode([]),
                'invitation_url_encrypted' => null, 'invitation_url_hash' => null, 'invitation_url_masked' => null, 'last_error_code' => null,
                'lock_version' => (int) $current->lock_version + 1, 'updated_at' => now(),
            ]);
            DB::table('idempotency_records')->insert(['id' => (string) Str::uuid7(), 'actor_user_id' => $scope['user_id'], 'endpoint' => self::ENDPOINT,
                'idempotency_key' => $key, 'request_hash' => $hash, 'response_status' => 200, 'expires_at' => now()->addDay(), 'created_at' => now(), 'updated_at' => now()]);
            $this->audit->account($request, 'VENDOR_XENDIT_ACCOUNT_CHANGED', 'VENDOR_PAYMENT_ACCOUNT', (string) $current->id,
                before: ['account_suffix' => substr((string) $current->provider_account_id, -6)], after: ['account_suffix' => substr($input['provider_account_id'], -6), 'environment' => 'TEST']);
            $this->notifier->owner($scope['organization_id'], 'Xendit account changed', 'The connected TEST Xendit account was changed. Existing payments and refunds remain with their original account.', true, 'VENDOR_PAYMENT_ACCOUNT', (string) $current->id);

            return ['changed' => true, 'replayed' => false];
        });
    }

    private function current(string $organizationId): object
    {
        $account = DB::table('vendor_payment_accounts')->where('vendor_organization_id', $organizationId)->first();
        if ($account === null || $account->environment !== 'TEST' || $account->provider !== 'XENDIT'
            || $account->connection_status !== 'CONNECTED_TEST' || $account->provider_associated_at === null || empty($account->provider_account_id)) {
            throw new AuthenticationException('PAYMENT_CONNECTION_REQUIRED', 'Complete your store’s TEST payment connection before changing accounts.', 422);
        }

        return $account;
    }

    private function assertUnclaimed(string $accountId, string $organizationId): void
    {
        $other = DB::table('vendor_xendit_account_claims')->where('provider_account_id', $accountId)->where('vendor_organization_id', '<>', $organizationId)->exists()
            || DB::table('vendor_payment_accounts')->where('provider_account_id', $accountId)->whereNotNull('provider_associated_at')->where('vendor_organization_id', '<>', $organizationId)->exists()
            || DB::table('payments')->where('account_scope', 'VENDOR_SUB_ACCOUNT')->where('provider_account_id', $accountId)->where('vendor_organization_id', '<>', $organizationId)->exists();
        if ($other) {
            throw new AuthenticationException('XENDIT_ACCOUNT_NOT_ELIGIBLE', 'This account cannot be connected to this store.', 422);
        }
    }

    /** Reads records another request can commit between calls.
     * @phpstan-impure
     */
    private function replay(int $actorId, string $key, string $hash): bool
    {
        $record = DB::table('idempotency_records')->where('actor_user_id', $actorId)->where('endpoint', self::ENDPOINT)->where('idempotency_key', $key)->first();
        if ($record === null) {
            return false;
        }
        if (! hash_equals($record->request_hash, $hash) || now()->greaterThanOrEqualTo($record->expires_at)) {
            throw new AuthenticationException('IDEMPOTENCY_CONFLICT', 'Use a new request identifier for this change.', 409);
        }

        return true;
    }
}
