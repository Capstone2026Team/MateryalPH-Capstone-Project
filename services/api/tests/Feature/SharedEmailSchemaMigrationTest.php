<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class SharedEmailSchemaMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_upgrade_backfills_existing_google_links_and_preserves_users(): void
    {
        $migration = require database_path('migrations/2026_11_18_000000_allow_buyer_vendor_shared_email.php');
        $migration->down();
        $buyer = User::factory()->create(['account_type' => 'BUYER']);
        $vendor = User::factory()->create(['account_type' => 'VENDOR']);
        $buyer->refresh();
        $vendor->refresh();
        foreach ([$buyer, $vendor] as $user) {
            DB::table('external_identities')->insert(['id' => (string) Str::uuid7(), 'user_id' => $user->id,
                'provider' => 'GOOGLE', 'provider_subject' => 'legacy-'.$user->id, 'email_at_link' => $user->email,
                'linked_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
        }
        $migration->up();
        foreach ([$buyer, $vendor] as $user) {
            $this->assertDatabaseHas('external_identities', ['user_id' => $user->id, 'account_type' => $user->account_type, 'provider_subject' => 'legacy-'.$user->id]);
            self::assertSame($user->getRawOriginal(), $user->refresh()->getRawOriginal());
        }
        User::factory()->create(['email' => $buyer->email, 'account_type' => 'VENDOR']);
        $this->assertDatabaseCount('users', 3);
    }

    public function test_google_link_cannot_claim_a_different_account_type(): void
    {
        $buyer = User::factory()->create(['account_type' => 'BUYER']);
        $this->expectException(QueryException::class);
        DB::transaction(fn () => DB::table('external_identities')->insert(['id' => (string) Str::uuid7(), 'user_id' => $buyer->id,
            'account_type' => 'VENDOR', 'provider' => 'GOOGLE', 'provider_subject' => 'wrong-role', 'linked_at' => now(), 'created_at' => now(), 'updated_at' => now()]));
    }

    /** @return array<string, array{string, string}> */
    public static function adminEmailConflicts(): array
    {
        return ['Buyer then Admin' => ['BUYER', 'ADMIN'], 'Vendor then Admin' => ['VENDOR', 'ADMIN'],
            'Admin then Buyer' => ['ADMIN', 'BUYER'], 'Admin then Vendor' => ['ADMIN', 'VENDOR']];
    }

    #[DataProvider('adminEmailConflicts')]
    public function test_database_reserves_admin_emails_in_both_namespaces(string $firstType, string $secondType): void
    {
        User::factory()->create(['email' => 'reserved@example.test', 'account_type' => $firstType]);
        $this->expectException(UniqueConstraintViolationException::class);
        DB::transaction(fn () => User::factory()->create(['email' => 'RESERVED@example.test', 'account_type' => $secondType]));
    }

    public function test_rollback_refuses_to_remove_shared_accounts(): void
    {
        $buyer = User::factory()->create(['email' => 'shared@example.test', 'account_type' => 'BUYER']);
        $vendor = User::factory()->create(['email' => $buyer->email, 'account_type' => 'VENDOR']);
        $migration = require database_path('migrations/2026_11_18_000000_allow_buyer_vendor_shared_email.php');
        try {
            DB::transaction(fn () => $migration->down());
            self::fail('Global email uniqueness cannot be restored while shared accounts exist.');
        } catch (QueryException) {
            self::assertSame($buyer->email, $buyer->refresh()->email);
            self::assertSame($vendor->email, $vendor->refresh()->email);
        }
    }
}
