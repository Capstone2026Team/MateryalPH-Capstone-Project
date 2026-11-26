<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Domain\Authorization\AccountAccess;
use App\Domain\Authorization\FinancePolicy;
use App\Domain\Authorization\MembershipPolicy;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Identity\EmailOtpService;
use App\Domain\Identity\ManageAccount;
use App\Domain\Identity\OtpCodeGenerator;
use App\Domain\Identity\ProfilePhotoScanner;
use App\Domain\Identity\TokenSessionService;
use App\Models\AuthSession;
use App\Models\User;
use App\Models\UserProfile;
use App\Models\VendorMembership;
use App\Models\VendorOrganization;
use Database\Seeders\SystemFoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Passport\AccessToken;
use Symfony\Component\Process\Process;
use Tests\TestCase;

final class PhaseTwoAccountSecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(SystemFoundationSeeder::class);
    }

    public function test_profile_ownership_mass_assignment_and_version_conflicts(): void
    {
        [$user] = $this->buyer();
        $this->getJson('/api/v1/buyers/account/profile')->assertOk()->assertJsonPath('data.id', $user->public_id);
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Changed name', 'lock_version' => 1, 'account_type' => 'ADMIN'])->assertUnprocessable();
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Changed name', 'lock_version' => 1])->assertOk()->assertJsonPath('data.lock_version', 2);
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Stale name', 'lock_version' => 1])->assertConflict();
        self::assertSame('BUYER', $user->refresh()->account_type);
        $this->assertDatabaseHas('audit_logs', ['action' => 'PROFILE_UPDATED', 'actor_user_id' => $user->getKey()]);
    }

    public function test_buyer_can_update_only_their_own_contact_number_and_omission_preserves_it(): void
    {
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Buyer', 'lock_version' => 1, 'mobile_e164' => '+639170000001'])->assertUnauthorized();
        [$user, $session] = $this->buyer();
        $other = User::factory()->create();
        UserProfile::query()->create(['user_id' => $other->getKey(), 'full_name' => $other->name, 'mobile_e164' => '+639189999999']);
        $email = $user->email;

        $this->patchJson('/api/v1/buyers/account/profile?user_id='.$other->public_id, [
            'full_name' => $user->name, 'lock_version' => 1, 'mobile_e164' => '+639170000001',
        ])->assertUnprocessable();
        $this->patchJson('/api/v1/buyers/account/profile', [
            'full_name' => $user->name, 'lock_version' => 1, 'mobile_e164' => '+639170000001',
        ])->assertOk()->assertJsonPath('data.id', $user->public_id)->assertJsonPath('data.mobile_e164', '+639170000001')->assertJsonPath('data.lock_version', 2);
        $this->getJson('/api/v1/buyers/account/profile')->assertOk()->assertJsonPath('data.mobile_e164', '+639170000001');
        $this->assertDatabaseHas('user_profiles', ['user_id' => $other->getKey(), 'mobile_e164' => '+639189999999']);
        $audit = DB::table('audit_logs')->where('action', 'PROFILE_UPDATED')->where('actor_user_id', $user->getKey())->first();
        self::assertContains('mobile_e164', json_decode($audit->after, true)['fields']);
        self::assertStringNotContainsString('+639170000001', $audit->after);
        self::assertSame($email, $user->refresh()->email);
        self::assertNull($session->refresh()->revoked_at);

        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Renamed Buyer', 'lock_version' => 2])
            ->assertOk()->assertJsonPath('data.mobile_e164', '+639170000001')->assertJsonPath('data.lock_version', 3);
    }

    public function test_buyer_phone_validation_and_version_conflicts_preserve_the_saved_profile(): void
    {
        [$user] = $this->buyer();
        UserProfile::query()->create(['user_id' => $user->getKey(), 'full_name' => $user->name, 'mobile_e164' => '+639171234567']);
        $originalName = $user->name;
        foreach ([null, '', '09171234567', '+63917abc4567', '+1234567890123456'] as $invalid) {
            $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Invalid change', 'lock_version' => 1, 'mobile_e164' => $invalid])
                ->assertUnprocessable();
        }
        self::assertSame($originalName, $user->refresh()->name);
        self::assertSame(1, $user->lock_version);
        $this->assertDatabaseHas('user_profiles', ['user_id' => $user->getKey(), 'mobile_e164' => '+639171234567']);
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => $originalName, 'lock_version' => 1, 'mobile_e164' => '+14155550123'])->assertOk();
        $this->patchJson('/api/v1/buyers/account/profile', ['full_name' => 'Stale change', 'lock_version' => 1, 'mobile_e164' => '+639170000002'])
            ->assertConflict()->assertJsonPath('errors.0.code', 'RESOURCE_VERSION_CONFLICT');
        self::assertSame($originalName, $user->refresh()->name);
        self::assertSame(2, $user->lock_version);
        $this->assertDatabaseHas('user_profiles', ['user_id' => $user->getKey(), 'mobile_e164' => '+14155550123']);
        self::assertSame(1, DB::table('audit_logs')->where('action', 'PROFILE_UPDATED')->where('actor_user_id', $user->getKey())->count());
    }

    public function test_contact_number_updates_are_rejected_for_non_buyer_accounts(): void
    {
        foreach (['VENDOR', 'ADMIN'] as $accountType) {
            $user = User::factory()->create(['account_type' => $accountType, 'account_status' => 'ACTIVE']);
            $request = Request::create('/api/v1/'.strtolower($accountType).'/account/profile', 'PATCH');
            $request->setUserResolver(fn () => $user);
            try {
                app(ManageAccount::class)->updateProfile($request, ['full_name' => 'Forbidden change', 'lock_version' => 1, 'mobile_e164' => '+639170000001']);
                self::fail('Non-Buyer phone update should be rejected.');
            } catch (AuthenticationException $exception) {
                self::assertSame('PROFILE_FIELD_NOT_ALLOWED', $exception->errorCode);
                self::assertSame(422, $exception->httpStatus);
            }
            self::assertSame(1, $user->refresh()->lock_version);
            self::assertNotSame('Forbidden change', $user->name);
            $this->assertDatabaseMissing('user_profiles', ['user_id' => $user->getKey()]);
        }
    }

    public function test_navigation_batches_activity_writes_but_rechecks_revoked_sessions(): void
    {
        [, $session] = $this->buyer();
        $this->freezeTime();
        $session->update(['last_used_at' => now()->subMinutes(2)]);
        $this->getJson('/api/v1/buyers/account/profile')->assertOk();
        $recorded = $session->refresh()->last_used_at;
        $this->travel(10)->seconds();
        $this->getJson('/api/v1/buyers/account/profile')->assertOk();
        self::assertTrue($session->refresh()->last_used_at->equalTo($recorded));
        $this->travel(51)->seconds();
        $this->getJson('/api/v1/buyers/account/profile')->assertOk();
        self::assertTrue($session->refresh()->last_used_at->greaterThan($recorded));
        $session->update(['revoked_at' => now()]);
        $this->getJson('/api/v1/buyers/account/profile')->assertUnauthorized();
    }

    public function test_buyer_photo_is_sanitized_private_versioned_and_owner_bound(): void
    {
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local']);
        [$user] = $this->buyer();
        $this->mock(ProfilePhotoScanner::class)->shouldReceive('assertClean')->times(3);
        $version = (int) $user->fresh()->lock_version;
        $upload = fn (int $lockVersion) => $this->post('/api/v1/buyers/account/photo', [
            'photo' => UploadedFile::fake()->image('portrait.png', 64, 48), 'lock_version' => $lockVersion,
        ]);
        $result = $upload($version)->assertOk()->assertJsonPath('data.lock_version', $version + 1);
        $url = $result->json('data.avatar_url');
        self::assertStringContainsString('/api/v1/buyers/account/photo?', $url);
        $user->refresh();
        $this->get($url)->assertOk()->assertHeader('Content-Type', 'image/png')->assertHeader('X-Content-Type-Options', 'nosniff');
        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
        // Same order as the generated mobile request, including all signed fields.
        $mobileQuery = ['expires' => $query['expires'], 'owner' => $query['owner'], 'version' => $query['version'], 'signature' => $query['signature']];
        $photoPath = strtok($url, '?');
        $this->get($photoPath.'?'.http_build_query($mobileQuery, '', '&', PHP_QUERY_RFC3986))->assertOk();
        foreach (['owner' => 'another-buyer', 'version' => 999] as $field => $tampered) {
            $this->get($photoPath.'?'.http_build_query([...$mobileQuery, $field => $tampered], '', '&', PHP_QUERY_RFC3986))->assertForbidden();
        }
        self::assertStringContainsString('no-store', $this->get($url)->headers->get('Cache-Control'));
        $user->refresh();
        $dimensions = getimagesizefromstring(Storage::disk('local')->get($user->profile_photo_key));
        self::assertSame([256, 256], [$dimensions[0], $dimensions[1]]);
        $key = $user->profile_photo_key;
        $upload($version)->assertConflict()->assertJsonPath('errors.0.code', 'RESOURCE_VERSION_CONFLICT');
        self::assertSame($key, $user->refresh()->profile_photo_key);
        self::assertCount(1, Storage::disk('local')->allFiles('private/profile-photos'));
        $this->get('/api/v1/buyers/account/photo')->assertForbidden();
        $upload($version + 1)->assertOk()->assertJsonPath('data.lock_version', $version + 2);
        $user->refresh();
        $this->get($url)->assertNotFound();
        $currentUrl = $this->getJson('/api/v1/buyers/account/profile')->assertOk()->json('data.avatar_url');
        [, $otherSession] = $this->buyer();
        $this->get($currentUrl)->assertNotFound();
        $this->withUnencryptedCookie('mp_csrf', 'test-csrf')->withHeader('X-CSRF-Token', 'test-csrf');
        $this->post('/api/v1/vendors/account/photo', [])->assertForbidden();
        $this->post('/api/v1/admin/account/photo', [])->assertForbidden();
        $otherSession->update(['revoked_at' => now()]);
        $this->get($currentUrl)->assertUnauthorized();
        $this->assertDatabaseHas('audit_logs', ['action' => 'PROFILE_PHOTO_UPDATED', 'actor_user_id' => $user->getKey()]);
    }

    public function test_missing_imported_photo_returns_not_found_without_changing_the_profile(): void
    {
        Storage::fake('local');
        [$user] = $this->buyer();
        $key = 'private/profile-photos/imported-missing.png';
        $user->forceFill(['profile_photo_key' => $key, 'profile_photo_disk' => 'local'])->save();
        $user->refresh();
        $version = (int) $user->lock_version;
        $url = $this->getJson('/api/v1/buyers/account/profile')->assertOk()->json('data.avatar_url');

        $this->getJson($url)->assertNotFound()->assertJsonPath('errors.0.code', 'HTTP_ERROR');

        self::assertSame($key, $user->refresh()->profile_photo_key);
        self::assertSame($version, (int) $user->lock_version);
        self::assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_buyer_photo_rejects_invalid_files_and_scanner_failure_preserves_identity(): void
    {
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local']);
        [$user] = $this->buyer();
        $version = (int) $user->fresh()->lock_version;
        foreach ([
            UploadedFile::fake()->create('fake.svg', 1, 'image/svg+xml'),
            UploadedFile::fake()->image('oversized.png')->size(2049),
            UploadedFile::fake()->image('wide.png', 4097, 8),
        ] as $file) {
            $this->post('/api/v1/buyers/account/photo', ['photo' => $file, 'lock_version' => $version])->assertUnprocessable();
        }
        $this->mock(ProfilePhotoScanner::class)->shouldReceive('assertClean')->once()
            ->andThrow(new AuthenticationException('PHOTO_SCANNER_UNAVAILABLE', 'Unavailable.', 503));
        $this->post('/api/v1/buyers/account/photo', ['photo' => UploadedFile::fake()->image('portrait.png'), 'lock_version' => $version])
            ->assertStatus(503)->assertJsonPath('errors.0.code', 'PHOTO_SCANNER_UNAVAILABLE');
        self::assertNull($user->refresh()->profile_photo_key);
        self::assertSame($version, (int) $user->lock_version);
        self::assertCount(0, Storage::disk('local')->allFiles('private/profile-photos'));
    }

    public function test_configured_remote_scanner_allows_only_a_matching_clean_photo_before_private_storage(): void
    {
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local', 'malware.driver' => 'bouncer', 'malware.bouncer_api_key' => 'test-only-scanner-key']);
        [$user] = $this->buyer();
        $photo = UploadedFile::fake()->image('portrait.png', 80, 120);
        $id = 'scan_profile_test';
        Http::preventStrayRequests();
        Http::fake([
            'https://api.usebouncer.dev/v2/scan' => Http::response(['status' => 'success', 'data' => [
                'scan_id' => $id, 'status' => 'pending', 'max_file_size' => 26214400,
                'upload' => ['url' => 'https://bouncer-dev-uploads-test.s3.ap-south-1.amazonaws.com/', 'fields' => ['key' => 'uploads/'.$id.'/upload.png']],
            ]], 201),
            'https://bouncer-dev-uploads-test.s3.ap-south-1.amazonaws.com/' => Http::response('', 204),
            'https://api.usebouncer.dev/v2/scan/'.$id => Http::response(['status' => 'success', 'data' => [
                'scan_id' => $id, 'status' => 'completed', 'verdict' => 'clean', 'threats' => [],
                'file' => ['size' => filesize($photo->getRealPath()), 'sha256' => hash_file('sha256', $photo->getRealPath())],
                'scanned_at' => now()->toIso8601String(),
            ]]),
        ]);

        $this->post('/api/v1/buyers/account/photo', ['photo' => $photo, 'lock_version' => $user->fresh()->lock_version])->assertOk();

        Http::assertSentCount(3);
        $bytes = Storage::disk('local')->get($user->refresh()->profile_photo_key);
        self::assertSame([256, 256], array_slice(getimagesizefromstring($bytes), 0, 2));
        $this->assertDatabaseHas('audit_logs', ['action' => 'PROFILE_PHOTO_UPDATED', 'actor_user_id' => $user->getKey()]);
    }

    public function test_remote_scanner_quota_or_unknown_driver_preserves_the_existing_profile(): void
    {
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local', 'malware.driver' => 'bouncer', 'malware.bouncer_api_key' => 'test-only-scanner-key']);
        [$user] = $this->buyer();
        $version = (int) $user->fresh()->lock_version;
        Http::preventStrayRequests();
        Http::fake(['api.usebouncer.dev/*' => Http::response(['status' => 'error'], 429)]);

        foreach (['bouncer', 'unsupported'] as $driver) {
            config(['malware.driver' => $driver]);
            $this->post('/api/v1/buyers/account/photo', ['photo' => UploadedFile::fake()->image('portrait.png'), 'lock_version' => $version])
                ->assertStatus(503)->assertJsonPath('errors.0.code', 'PHOTO_SCANNER_UNAVAILABLE');
        }
        self::assertNull($user->refresh()->profile_photo_key);
        self::assertSame($version, (int) $user->lock_version);
        self::assertSame([], Storage::disk('local')->allFiles());
        Http::assertSentCount(1);
    }

    public function test_resident_scanner_binding_saves_only_clean_photos_and_preserves_existing_identity_on_failure(): void
    {
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local', 'malware.driver' => 'clamd']);
        [$user] = $this->buyer();
        Http::preventStrayRequests();
        $savedKey = null;
        foreach (['stream: OK', 'stream: Eicar-Signature FOUND', 'stream: engine unavailable ERROR'] as $reply) {
            $photo = UploadedFile::fake()->image('portrait.png', 80, 120);
            $options = ['reply' => $reply, 'size' => $photo->getSize(), 'sha256' => hash_file('sha256', $photo->getRealPath())];
            $server = new Process([PHP_BINARY, base_path('tests/Fixtures/clamd-server.php'), json_encode($options, JSON_THROW_ON_ERROR)]);
            $server->setTimeout(8)->start();
            try {
                $server->waitUntil(static fn (string $type, string $output): bool => $type === Process::OUT && str_contains($output, "\n"));
                config(['malware.clamd_address' => 'tcp://'.trim($server->getOutput()), 'malware.clamd_timeout_seconds' => 3]);
                $version = (int) $user->fresh()->lock_version;
                $result = $this->post('/api/v1/buyers/account/photo', ['photo' => $photo, 'lock_version' => $version]);
                if ($reply === 'stream: OK') {
                    $result->assertOk();
                    $savedKey = $user->refresh()->profile_photo_key;
                    $bytes = Storage::disk('local')->get($savedKey);
                    self::assertSame([256, 256], array_slice(getimagesizefromstring($bytes), 0, 2));
                } else {
                    $rejected = str_ends_with($reply, ' FOUND');
                    $result->assertStatus($rejected ? 422 : 503)->assertJsonPath('errors.0.code', $rejected ? 'PHOTO_REJECTED' : 'PHOTO_SCANNER_UNAVAILABLE');
                    self::assertSame($savedKey, $user->refresh()->profile_photo_key);
                    self::assertSame($version, (int) $user->lock_version);
                }
                self::assertSame(0, $server->wait(), $server->getErrorOutput());
            } finally {
                $server->stop(0);
            }
        }
        self::assertCount(1, Storage::disk('local')->allFiles('private/profile-photos'));
        Http::assertNothingSent();
    }

    public function test_buyer_photo_requires_active_authenticated_session_and_an_unexpired_signature(): void
    {
        $this->post('/api/v1/buyers/account/photo', [])->assertUnauthorized();
        Storage::fake('local');
        config(['materyalph.files.disk' => 'local']);
        [$user] = $this->buyer();
        $this->mock(ProfilePhotoScanner::class)->shouldReceive('assertClean')->once();
        $url = $this->post('/api/v1/buyers/account/photo', [
            'photo' => UploadedFile::fake()->image('portrait.png'), 'lock_version' => $user->fresh()->lock_version,
        ])->assertOk()->json('data.avatar_url');
        $user->refresh();
        $this->travel(6)->minutes();
        $this->get($url)->assertForbidden();
        $currentUrl = $this->getJson('/api/v1/buyers/account/profile')->assertOk()->json('data.avatar_url');
        $user->update(['account_status' => 'SUSPENDED']);
        $this->get($currentUrl)->assertForbidden();
        $this->post('/api/v1/buyers/account/photo', [])->assertForbidden();
    }

    public function test_buyer_contact_details_are_owned_and_full_email_does_not_require_recent_authentication(): void
    {
        [$user] = $this->buyer();
        UserProfile::query()->create(['user_id' => $user->getKey(), 'full_name' => $user->name, 'mobile_e164' => '+639171234567', 'locale' => 'en']);
        $other = User::factory()->create();
        UserProfile::query()->create(['user_id' => $other->getKey(), 'full_name' => $other->name, 'mobile_e164' => '+639189999999', 'locale' => 'en']);
        $this->getJson('/api/v1/buyers/account/profile?user_id='.$other->public_id)->assertOk()
            ->assertJsonPath('data.id', $user->public_id)
            ->assertJsonPath('data.mobile_e164', '+639171234567')
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonPath('data.email_masked', false)
            ->assertJsonPath('data.email_verified', true);
        $this->travel(16)->minutes();
        $this->getJson('/api/v1/buyers/account/profile')->assertOk()
            ->assertJsonPath('data.email', $user->email)->assertJsonPath('data.email_masked', false);
        $this->postJson('/api/v1/buyers/account/email', ['email' => 'replacement@example.test'])
            ->assertForbidden()->assertJsonPath('errors.0.code', 'RECENT_AUTHENTICATION_REQUIRED');
    }

    public function test_account_email_check_reflects_persisted_verification(): void
    {
        [$user] = $this->buyer();
        $user->forceFill(['email_verified_at' => null])->save();
        $this->getJson('/api/v1/buyers/account/profile')->assertOk()->assertJsonPath('data.email_verified', false);
    }

    public function test_buyer_cannot_reauthenticate_with_an_authenticator_code_alone(): void
    {
        $this->buyer();
        $this->postJson('/api/v1/buyers/account/reauthentication', ['code' => '123456'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.0.code', 'REAUTHENTICATION_FAILED');
    }

    public function test_recent_authentication_is_session_bound_and_password_change_revokes_others(): void
    {
        [$user, $current] = $this->buyer();
        $other = app(TokenSessionService::class)->start($user, 'MOBILE', null, null, null);
        $payload = ['password' => 'NewPasswordLong123', 'password_confirmation' => 'NewPasswordLong123'];
        $this->postJson('/api/v1/buyers/account/password', $payload)->assertForbidden()->assertJsonPath('errors.0.code', 'RECENT_AUTHENTICATION_REQUIRED');
        $this->postJson('/api/v1/buyers/account/reauthentication', ['password' => 'WrongPassword123'])->assertUnprocessable();
        $this->postJson('/api/v1/buyers/account/reauthentication', ['password' => 'OriginalPassword123'])->assertOk();
        $this->postJson('/api/v1/buyers/account/password', $payload)->assertOk();
        self::assertNotNull(AuthSession::query()->findOrFail($other->sessionId)->revoked_at);
        self::assertNull($current->refresh()->revoked_at);
        self::assertNull($current->reauthenticated_at);
    }

    public function test_sessions_are_owned_and_revocation_blocks_stale_access(): void
    {
        [$user, $current] = $this->buyer();
        $foreign = app(TokenSessionService::class)->start(User::factory()->create(['account_status' => 'ACTIVE']), 'MOBILE', null, null, null);
        $this->getJson('/api/v1/buyers/account/sessions')->assertOk()->assertJsonPath('data.0.current', true)->assertJsonMissingPath('data.0.refresh_token_hash');
        $this->deleteJson('/api/v1/buyers/account/sessions/'.$foreign->sessionId)->assertNotFound();
        $this->postJson('/api/v1/buyers/account/sessions/revoke', ['scope' => 'ALL'])->assertOk();
        $this->getJson('/api/v1/buyers/account/profile')->assertUnauthorized();
        self::assertNotNull($current->refresh()->revoked_at);
    }

    public function test_account_status_and_portal_are_checked_on_every_request(): void
    {
        [$user] = $this->buyer();
        $this->withUnencryptedCookie('mp_csrf', 'test-csrf')->withHeader('X-CSRF-Token', 'test-csrf');
        $this->getJson('/api/v1/vendors/account/profile')->assertForbidden();
        $this->getJson('/api/v1/admin/account/profile')->assertForbidden();
        $user->update(['account_status' => 'SUSPENDED']);
        $this->getJson('/api/v1/buyers/account/profile')->assertForbidden();
    }

    public function test_vendor_fixed_roles_and_delegation_cannot_escalate(): void
    {
        $access = app(AccountAccess::class);
        foreach (AccountAccess::VENDOR_ROLES as $role) {
            self::assertSame(in_array($role, ['OWNER', 'STORE_MANAGER'], true), in_array('materials_analytics.view_competitors', $access->vendorPermissions($role, true), true));
            self::assertSame($role === 'OWNER', in_array('finance.pay', $access->vendorPermissions($role, true), true));
            self::assertSame(in_array($role, ['OWNER', 'STORE_MANAGER'], true), in_array('auto_accept.configure', $access->vendorPermissions($role, true), true));
            self::assertSame($role === 'INVENTORY', in_array('auto_accept.manage_allotment', $access->vendorPermissions($role, true), true));
        }
        $organization = VendorOrganization::query()->create(['legal_name' => 'Test organization', 'store_name' => 'Test store']);
        $manager = User::factory()->create(['account_type' => 'VENDOR', 'account_status' => 'ACTIVE']);
        $membership = VendorMembership::query()->create(['user_id' => $manager->getKey(), 'vendor_organization_id' => $organization->getKey(), 'role' => 'STORE_MANAGER']);
        $target = VendorMembership::query()->create(['user_id' => User::factory()->create()->getKey(), 'vendor_organization_id' => $organization->getKey(), 'role' => 'STORE_STAFF']);
        self::assertFalse(app(MembershipPolicy::class)->manage($manager, $target));
        $membership->update(['can_manage_staff' => true]);
        self::assertTrue(app(MembershipPolicy::class)->manage($manager, $target));
        self::assertFalse(app(MembershipPolicy::class)->manage($manager, $membership));
        $target->update(['role' => 'STORE_MANAGER']);
        self::assertFalse(app(MembershipPolicy::class)->manage($manager, $target));
        self::assertFalse(app(MembershipPolicy::class)->delegate($manager, $target));
    }

    public function test_auto_accept_authority_is_resolved_from_fixed_membership_roles(): void
    {
        $access = app(AccountAccess::class);
        $organization = VendorOrganization::query()->create(['legal_name' => 'Authority test', 'store_name' => 'Authority test']);
        $user = User::factory()->create(['account_type' => 'VENDOR', 'account_status' => 'ACTIVE']);
        $membership = VendorMembership::query()->create(['user_id' => $user->getKey(), 'vendor_organization_id' => $organization->getKey(), 'role' => 'STORE_STAFF']);
        foreach (AccountAccess::VENDOR_ROLES as $role) {
            foreach ($role === 'STORE_MANAGER' ? [false, true] : [false] as $delegated) {
                $membership->update(['role' => $role, 'can_manage_staff' => $delegated]);
                self::assertSame(in_array($role, ['OWNER', 'STORE_MANAGER'], true), $access->allows($user, 'auto_accept.configure'));
                self::assertSame($role === 'INVENTORY', $access->allows($user, 'auto_accept.manage_allotment'));
                self::assertSame(in_array($role, ['STORE_STAFF', 'CUSTOMER_SERVICE'], true), $access->allows($user, 'auto_accept.view_outcomes'));
                self::assertFalse($access->allows($user, 'auto_accept.unapproved_operation'));
            }
        }
    }

    public function test_finance_self_review_is_denied_without_superadmin_bypass(): void
    {
        $user = User::factory()->create(['account_type' => 'ADMIN', 'account_status' => 'ACTIVE']);
        $role = DB::table('platform_roles')->where('code', 'ADMIN_SUPERADMIN')->value('id');
        DB::table('admin_memberships')->insert(['id' => (string) Str::uuid7(), 'user_id' => $user->getKey(), 'platform_role_id' => $role, 'status' => 'ACTIVE', 'created_at' => now(), 'updated_at' => now()]);
        self::assertFalse(app(FinancePolicy::class)->review($user, 'finance.approve_statements', $user->getKey()));
        self::assertFalse(app(AccountAccess::class)->allows($user, 'audit.delete'));
    }

    public function test_buyer_can_change_email_to_a_vendor_mailbox_without_changing_vendor_credentials_or_sessions(): void
    {
        [$buyer, $session] = $this->buyer();
        $vendor = User::factory()->create(['account_type' => 'VENDOR', 'account_status' => 'ACTIVE']);
        $before = $vendor->refresh()->getRawOriginal();
        $vendorSession = app(TokenSessionService::class)->start($vendor, 'WEB', null, null, null)->sessionId;
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn('123456');
        $session->update(['reauthenticated_at' => now(), 'reauthentication_method' => 'PASSWORD']);
        $id = $this->postJson('/api/v1/buyers/account/email', ['email' => strtoupper($vendor->email)])->assertOk()->json('data.id');
        $this->postJson('/api/v1/buyers/account/email/confirm', ['id' => $id, 'code' => '123456'])->assertOk();
        self::assertSame($vendor->email, $buyer->refresh()->email);
        self::assertSame($before, $vendor->refresh()->getRawOriginal());
        self::assertNotNull($session->refresh()->revoked_at);
        self::assertNull(AuthSession::query()->findOrFail($vendorSession)->revoked_at);
    }

    /** @return array{User, AuthSession} */
    public function test_email_reauthentication_cannot_consume_another_requests_code(): void
    {
        [$user, $session] = $this->buyer();
        $code = (string) random_int(100000, 999999);
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn($code);
        $this->postJson('/api/v1/buyers/account/reauthentication/email')->assertOk();
        $firstId = $session->refresh()->reauthentication_email_otp_id;
        $this->travel(61)->seconds();
        $new = app(EmailOtpService::class)->issue($user->email, 'ACCOUNT_REAUTHENTICATION', $user);
        $this->postJson('/api/v1/buyers/account/reauthentication', ['email_code' => $code])->assertUnprocessable();
        self::assertNull($new->refresh()->consumed_at);
        self::assertNull($session->refresh()->reauthenticated_at);
        self::assertSame($firstId, $session->reauthentication_email_otp_id);
    }

    public function test_email_reauthentication_is_single_use_and_expires(): void
    {
        [$user, $session] = $this->buyer();
        $code = (string) random_int(100000, 999999);
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn($code);
        $this->postJson('/api/v1/buyers/account/reauthentication/email')->assertOk();
        $this->postJson('/api/v1/buyers/account/reauthentication', ['email_code' => $code])->assertOk();
        self::assertSame('EMAIL', $session->refresh()->reauthentication_method);
        self::assertNull($session->reauthentication_email_otp_id);
        $this->postJson('/api/v1/buyers/account/reauthentication', ['email_code' => $code])->assertUnprocessable();
        $this->travel(16)->minutes();
        $this->postJson('/api/v1/buyers/account/password', ['password' => 'ReplacementPassword123', 'password_confirmation' => 'ReplacementPassword123'])->assertForbidden();
    }

    public function test_primary_email_change_is_bound_to_request_and_revokes_all_sessions(): void
    {
        [$user, $session] = $this->buyer();
        $code = (string) random_int(100000, 999999);
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn($code);
        $session->update(['reauthenticated_at' => now(), 'reauthentication_method' => 'PASSWORD']);
        $other = app(TokenSessionService::class)->start($user, 'MOBILE', null, null, null);
        $id = $this->postJson('/api/v1/buyers/account/email', ['email' => 'changed@example.test'])->assertOk()->json('data.id');
        $this->postJson('/api/v1/buyers/account/email/confirm', ['id' => (string) Str::uuid7(), 'code' => $code])->assertNotFound();
        $this->postJson('/api/v1/buyers/account/email/confirm', ['id' => $id, 'code' => $code])->assertOk()->assertJsonPath('data.sign_in_required', true);
        self::assertSame('changed@example.test', $user->refresh()->email);
        self::assertNotNull($session->refresh()->revoked_at);
        self::assertNotNull(AuthSession::query()->findOrFail($other->sessionId)->revoked_at);
        $this->assertDatabaseHas('audit_logs', ['action' => 'PRIMARY_EMAIL_CHANGED', 'actor_user_id' => $user->getKey()]);
        $this->getJson('/api/v1/buyers/account/profile')->assertUnauthorized();
    }

    public function test_failed_email_confirmation_commits_attempt_count_without_changing_identity(): void
    {
        [$user, $session] = $this->buyer();
        $original = $user->email;
        $code = (string) random_int(100000, 999998);
        $this->mock(OtpCodeGenerator::class)->shouldReceive('sixDigits')->andReturn($code);
        $session->update(['reauthenticated_at' => now(), 'reauthentication_method' => 'PASSWORD']);
        $id = $this->postJson('/api/v1/buyers/account/email', ['email' => 'unconfirmed@example.test'])->assertOk()->json('data.id');
        $this->postJson('/api/v1/buyers/account/email/confirm', ['id' => $id, 'code' => (string) ((int) $code + 1)])->assertUnprocessable();
        $this->assertDatabaseHas('email_otps', ['purpose' => 'PRIMARY_EMAIL_CHANGE', 'attempts' => 1]);
        self::assertSame($original, $user->refresh()->email);
        self::assertNull($session->refresh()->revoked_at);
    }

    /** @return array{User, AuthSession} */
    private function buyer(): array
    {
        $user = User::factory()->create(['account_type' => 'BUYER', 'account_status' => 'ACTIVE', 'password' => 'OriginalPassword123']);
        $tokens = app(TokenSessionService::class)->start($user, 'MOBILE', null, null, null);
        $session = AuthSession::query()->findOrFail($tokens->sessionId);
        $user->withAccessToken(new AccessToken(['oauth_access_token_id' => $session->oauth_access_token_id, 'oauth_scopes' => ['BUYER']]));
        $this->actingAs($user, 'api');

        return [$user, $session];
    }
}
