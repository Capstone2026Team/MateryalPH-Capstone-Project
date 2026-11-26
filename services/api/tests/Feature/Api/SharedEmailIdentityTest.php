<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Domain\Identity\AccessTokenIssuer;
use App\Domain\Identity\AuthenticateAccount;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Identity\IssuedAccessToken;
use App\Domain\Identity\OtpCodeGenerator;
use App\Domain\Identity\TokenSessionService;
use App\Mail\EmailOtpMail;
use App\Models\AuthSession;
use App\Models\EmailOtp;
use App\Models\User;
use Database\Seeders\SystemFoundationSeeder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class SharedEmailIdentityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['materyalph.bot_protection.enabled' => false]);
        $this->seed(SystemFoundationSeeder::class);
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn('123456', '654321', '234567');
        $this->app->instance(AccessTokenIssuer::class, new class implements AccessTokenIssuer
        {
            public function issue(User $user, string $clientKind): IssuedAccessToken
            {
                return new IssuedAccessToken('test-access', (string) Str::uuid7());
            }

            public function revoke(?string $identifier): void {}
        });
    }

    /** @return array<string, array{string, string}> */
    public static function registrationDirections(): array
    {
        return ['Buyer to Vendor' => ['BUYER', 'VENDOR'], 'active Vendor to Buyer mobile' => ['VENDOR', 'BUYER']];
    }

    #[DataProvider('registrationDirections')]
    public function test_registration_creates_an_independent_account_and_still_blocks_same_role_duplicates(string $existingType, string $newType): void
    {
        $existing = User::factory()->create(['email' => 'shared@example.test', 'account_type' => $existingType,
            'account_status' => 'ACTIVE', 'password' => Hash::make('ExistingPassword123')]);
        $before = $existing->refresh()->getRawOriginal();
        $payload = $this->registrationPayload();

        $response = $newType === 'BUYER' ? $this->postJson('/api/v1/mobile/auth/register', $payload) : $this->webPost('/auth/register', $payload);
        $response->assertCreated()->assertJsonPath('data.account_type', $newType)->assertJsonPath('data.email', 'shared@example.test')
            ->assertJsonPath('data.verification_required', true)->assertJsonPath('errors', []);
        $created = User::query()->where('account_type', $newType)->where('email', 'shared@example.test')->sole();
        self::assertNotSame($existing->id, $created->id);
        self::assertSame($before, $existing->refresh()->getRawOriginal());
        self::assertTrue(Hash::check('NewAccountPassword123', $created->password));
        self::assertSame('PENDING_VERIFICATION', $created->account_status);
        self::assertNull($created->email_verified_at);
        self::assertSame(2, DB::table('agreement_acceptances')->where('user_id', $created->id)->count());
        $this->assertDatabaseHas('user_profiles', ['user_id' => $created->id, 'mobile_e164' => '+639171234567']);
        $this->assertDatabaseHas('login_events', ['user_id' => $created->id, 'event_type' => 'ACCOUNT_REGISTERED', 'succeeded' => true]);
        if ($newType === 'BUYER') {
            $this->assertDatabaseHas('buyer_profiles', ['user_id' => $created->id]);
        } else {
            $this->assertDatabaseHas('vendor_memberships', ['user_id' => $created->id, 'role' => 'OWNER']);
        }
        $duplicate = $newType === 'BUYER' ? $this->postJson('/api/v1/mobile/auth/register', $payload) : $this->webPost('/auth/register', $payload);
        $duplicate->assertConflict()->assertJsonPath('errors.0.code', 'ACCOUNT_ALREADY_EXISTS');
        self::assertSame(2, User::query()->where('email', 'shared@example.test')->count());
    }

    public function test_both_pending_registrations_keep_their_own_verification_codes_and_resend_limits(): void
    {
        $payload = $this->registrationPayload();
        $this->postJson('/api/v1/mobile/auth/register', $payload)->assertCreated();
        $this->webPost('/auth/register', $payload)->assertCreated();
        $buyer = User::query()->where('account_type', 'BUYER')->where('email', 'shared@example.test')->sole();
        $vendor = User::query()->where('account_type', 'VENDOR')->where('email', 'shared@example.test')->sole();
        $this->postJson('/api/v1/mobile/auth/verify-email', ['email' => $buyer->email, 'code' => '654321'])
            ->assertUnprocessable()->assertJsonPath('errors.0.code', 'OTP_INVALID_OR_EXPIRED');
        self::assertSame(0, EmailOtp::query()->where('user_id', $vendor->id)->sole()->attempts);
        $this->postJson('/api/v1/mobile/auth/verify-email/resend', ['email' => $buyer->email])->assertStatus(429);
        $this->travel(61)->seconds();
        $this->postJson('/api/v1/mobile/auth/verify-email/resend', ['email' => $buyer->email])->assertOk();
        self::assertNull(EmailOtp::query()->where('user_id', $vendor->id)->sole()->invalidated_at);
        $this->webPost('/auth/verify-email', ['email' => $vendor->email, 'code' => '654321'])->assertOk();
        self::assertSame('PENDING_VERIFICATION', $buyer->refresh()->account_status);
        $this->postJson('/api/v1/mobile/auth/verify-email', ['email' => $buyer->email, 'code' => '234567'])->assertOk();
        self::assertSame('ACTIVE', $buyer->refresh()->account_status);
        self::assertSame('ACTIVE', $vendor->refresh()->account_status);
        self::assertSame($buyer->id, app(AuthenticateAccount::class)->handle(strtoupper($buyer->email), 'NewAccountPassword123', 'BUYER')->id);
        self::assertSame($vendor->id, app(AuthenticateAccount::class)->handle($vendor->email, 'NewAccountPassword123', 'VENDOR')->id);
        $this->travelBack();
    }

    public function test_login_selects_the_requested_account_before_checking_password_and_status(): void
    {
        $buyer = User::factory()->create(['email' => 'shared@example.test', 'account_type' => 'BUYER', 'account_status' => 'ACTIVE', 'password' => Hash::make('BuyerPassword123')]);
        $vendor = User::factory()->create(['email' => $buyer->email, 'account_type' => 'VENDOR', 'account_status' => 'ACTIVE', 'password' => Hash::make('VendorPassword123')]);
        $auth = app(AuthenticateAccount::class);
        self::assertSame($buyer->id, $auth->handle(strtoupper($buyer->email), 'BuyerPassword123', 'BUYER')->id);
        self::assertSame($vendor->id, $auth->handle($buyer->email, 'VendorPassword123', 'VENDOR')->id);
        foreach ([['BUYER', 'VendorPassword123'], ['VENDOR', 'BuyerPassword123']] as [$portal, $password]) {
            try {
                $auth->handle($buyer->email, $password, $portal);
                self::fail('The other account password must not grant access.');
            } catch (AuthenticationException $error) {
                self::assertSame('INVALID_CREDENTIALS', $error->errorCode);
            }
        }
        $vendor->forceFill(['account_status' => 'SUSPENDED'])->save();
        self::assertSame($buyer->id, $auth->handle($buyer->email, 'BuyerPassword123', 'BUYER')->id);
        $this->expectException(AuthenticationException::class);
        $auth->handle($buyer->email, 'VendorPassword123', 'VENDOR');
    }

    public function test_password_recovery_resets_only_the_selected_account_and_its_sessions(): void
    {
        $buyer = User::factory()->create(['email' => 'shared@example.test', 'account_type' => 'BUYER', 'account_status' => 'ACTIVE']);
        $vendor = User::factory()->create(['email' => $buyer->email, 'account_type' => 'VENDOR', 'account_status' => 'ACTIVE']);
        $buyerHash = $buyer->password;
        $vendorHash = $vendor->password;
        $sessions = app(TokenSessionService::class);
        $buyerSession = $sessions->start($buyer, 'MOBILE', null, null, null)->sessionId;
        $vendorSession = $sessions->start($vendor, 'WEB', null, null, null)->sessionId;
        $this->postJson('/api/v1/mobile/auth/password/forgot', ['email' => $buyer->email])->assertOk();
        $this->webPost('/auth/password/forgot', ['email' => $vendor->email, 'portal' => 'VENDOR'])->assertOk();
        $reset = ['email' => $buyer->email, 'password' => 'ChangedBuyerPassword123', 'password_confirmation' => 'ChangedBuyerPassword123'];
        $this->postJson('/api/v1/mobile/auth/password/reset', $reset + ['code' => '654321'])->assertUnprocessable();
        self::assertSame($buyerHash, $buyer->refresh()->password);
        $this->postJson('/api/v1/mobile/auth/password/reset', $reset + ['code' => '123456'])->assertOk();
        self::assertTrue(Hash::check('ChangedBuyerPassword123', $buyer->refresh()->password));
        self::assertSame($vendorHash, $vendor->refresh()->password);
        self::assertNotNull(AuthSession::query()->findOrFail($buyerSession)->revoked_at);
        self::assertNull(AuthSession::query()->findOrFail($vendorSession)->revoked_at);
        $proof = $this->webPost('/auth/password/verify', ['email' => $vendor->email, 'portal' => 'VENDOR', 'code' => '654321'])->assertOk()->getCookie('mp_password_recovery_vendor', false);
        self::assertNotNull($proof);
        $this->withUnencryptedCookie('mp_password_recovery_vendor', (string) $proof->getValue());
        $this->webPost('/auth/password/complete', ['email' => $vendor->email, 'portal' => 'VENDOR', 'password' => 'ChangedVendorPassword123', 'password_confirmation' => 'ChangedVendorPassword123'])->assertOk();
        self::assertTrue(Hash::check('ChangedVendorPassword123', $vendor->refresh()->password));
        self::assertTrue(Hash::check('ChangedBuyerPassword123', $buyer->refresh()->password));
        self::assertNotNull(AuthSession::query()->findOrFail($vendorSession)->revoked_at);
    }

    public function test_case_insensitive_same_role_uniqueness_is_enforced_by_the_database(): void
    {
        User::factory()->create(['email' => 'shared@example.test', 'account_type' => 'VENDOR']);
        $this->expectException(UniqueConstraintViolationException::class);
        DB::transaction(fn () => User::factory()->create(['email' => 'SHARED@example.test', 'account_type' => 'VENDOR']));
    }

    public function test_admin_email_remains_reserved_and_otp_mail_names_the_account(): void
    {
        User::factory()->create(['email' => 'shared@example.test', 'account_type' => 'ADMIN']);
        $payload = $this->registrationPayload();
        $this->postJson('/api/v1/mobile/auth/register', $payload)->assertConflict();
        $this->webPost('/auth/register', $payload)->assertConflict();
        foreach (['BUYER' => 'Buyer', 'VENDOR' => 'Vendor'] as $type => $label) {
            $mail = new EmailOtpMail('123456', 'EMAIL_VERIFICATION', 10, $type);
            self::assertStringContainsString($label, (string) $mail->envelope()->subject);
            self::assertStringContainsString('your '.$label.' account', $mail->render());
        }
    }

    /** @return array<string, mixed> */
    private function registrationPayload(): array
    {
        $terms = collect($this->getJson('/api/v1/agreements/current')->assertOk()->json('data'))->firstWhere('code', 'TERMS_OF_SERVICE');

        return ['full_name' => 'Shared Mailbox Owner', 'email' => 'SHARED@example.test', 'mobile_e164' => '+639171234567',
            'password' => 'NewAccountPassword123', 'password_confirmation' => 'NewAccountPassword123', 'buyer_type' => 'INDIVIDUAL',
            'terms_accepted' => true, 'privacy_accepted' => true, 'terms_version_id' => $terms['id'], 'terms_content_hash' => $terms['content_hash']];
    }

    /** @param array<string, mixed> $input */
    private function webPost(string $path, array $input): TestResponse
    {
        return $this->withCredentials()->withHeader('Origin', 'http://localhost:5173')->withHeader('X-CSRF-Token', 'test-csrf')
            ->withUnencryptedCookie('mp_csrf_vendor', 'test-csrf')->postJson('/api/v1'.$path, $input);
    }
}
