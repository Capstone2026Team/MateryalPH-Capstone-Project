<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Models\AdminInvitation;
use App\Models\PlatformRole;
use App\Models\User;
use Database\Seeders\SystemFoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

final class PhaseOneAuthAcceptanceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('materyalph.bot_protection.enabled', false);
        $this->seed(SystemFoundationSeeder::class);
    }

    public function test_buyer_email_can_register_a_separate_vendor_account(): void
    {
        User::factory()->create(['email' => 'one-identity@example.test', 'account_type' => 'BUYER']);

        $this->webPost('/api/v1/auth/register', [
            'full_name' => 'Duplicate Account',
            'email' => 'ONE-IDENTITY@example.test',
            'mobile_e164' => '+639171234567',
            'password' => 'StrongPassword123',
            'password_confirmation' => 'StrongPassword123',
            'business_name' => 'Duplicate Hardware',
            'terms_accepted' => true,
            'privacy_accepted' => true,
        ])->assertCreated()
            ->assertJsonPath('data.account_type', 'VENDOR')
            ->assertJsonPath('data.verification_required', true);

        self::assertSame(2, User::query()->whereRaw('LOWER(email) = ?', ['one-identity@example.test'])->count());
    }

    public function test_vendor_registration_does_not_require_a_store_name(): void
    {
        $this->webPost('/api/v1/auth/register', [
            'full_name' => 'Account Owner',
            'email' => 'no-store-name@example.test',
            'mobile_e164' => '+639171234567',
            'password' => 'StrongPassword123',
            'password_confirmation' => 'StrongPassword123',
            'terms_accepted' => true,
            'privacy_accepted' => true,
        ])->assertSuccessful();

        $organization = DB::table('vendor_organizations')
            ->join('vendor_memberships', 'vendor_memberships.vendor_organization_id', '=', 'vendor_organizations.id')
            ->join('users', 'users.id', '=', 'vendor_memberships.user_id')
            ->where('users.email', 'no-store-name@example.test')
            ->select('vendor_organizations.store_name', 'vendor_organizations.onboarding_status')
            ->sole();
        self::assertSame('', $organization->store_name);
        self::assertSame('NOT_STARTED', $organization->onboarding_status);
    }

    public function test_admin_access_requires_and_consumes_a_valid_invitation(): void
    {
        $this->webPost('/api/v1/auth/register', [
            'full_name' => 'Public Admin',
            'email' => 'public-admin@example.test',
            'mobile_e164' => '+639171234567',
            'password' => 'StrongPassword123',
            'password_confirmation' => 'StrongPassword123',
            'account_type' => 'ADMIN',
            'terms_accepted' => true,
            'privacy_accepted' => true,
        ])->assertUnprocessable();

        $token = 'single-use-admin-invitation-token';
        $role = PlatformRole::query()->where('code', 'ADMIN_SUPERADMIN')->sole();
        $invitation = AdminInvitation::query()->create([
            'normalized_email' => 'invited.admin@example.test',
            'platform_role_id' => $role->getKey(),
            'token_hash' => hash_hmac('sha256', $token, (string) config('app.key')),
            'expires_at' => now()->addHour(),
            'bootstrap' => true,
        ]);

        $payload = [
            'token' => $token,
            'full_name' => 'Invited Admin',
            'password' => 'StrongPassword123',
            'password_confirmation' => 'StrongPassword123',
            'terms_accepted' => true,
            'privacy_accepted' => true,
        ];

        $this->webPost('/api/v1/auth/admin-invitations/accept', $payload)
            ->assertCreated()
            ->assertJsonPath('data.next', 'SIGN_IN_AND_ENROLL_MFA');

        $admin = User::query()->where('email', 'invited.admin@example.test')->sole();
        self::assertSame('ADMIN', $admin->account_type);
        self::assertSame('ACTIVE', $admin->account_status);
        self::assertTrue(Hash::check('StrongPassword123', (string) $admin->password));
        self::assertNotNull($invitation->refresh()->accepted_at);
        $this->assertDatabaseHas('admin_memberships', [
            'user_id' => $admin->getKey(),
            'platform_role_id' => $role->getKey(),
            'status' => 'ACTIVE',
        ]);

        $this->webPost('/api/v1/auth/admin-invitations/accept', $payload)
            ->assertStatus(410)
            ->assertJsonPath('errors.0.code', 'ADMIN_INVITATION_INVALID');
    }

    /** @param array<string, mixed> $payload */
    private function webPost(string $uri, array $payload): TestResponse
    {
        return $this->withCredentials()
            ->withUnencryptedCookie('mp_csrf', 'test-csrf-token')
            ->withHeader('X-CSRF-Token', 'test-csrf-token')
            ->postJson($uri, $payload);
    }
}
