<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Domain\Geography\PlacesProvider;
use App\Domain\Geography\RouteProvider;
use App\Domain\Vendors\AddressGeocoder;
use App\Domain\Vendors\VendorFileScanner;
use Carbon\CarbonImmutable;
use Database\Seeders\SystemFoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\Support\CreatesDiscoveryFixtures;
use Tests\Support\FakeAddressGeocoder;
use Tests\Support\FakePlacesProvider;
use Tests\Support\FakeRouteProvider;
use Tests\TestCase;

final class StoreViewershipTest extends TestCase
{
    use CreatesDiscoveryFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(SystemFoundationSeeder::class);
        config()->set('materyalph.files.disk', 'local');
        config()->set('services.cloudinary.cloud_name', '');
        Storage::fake('local');
        $this->mock(VendorFileScanner::class)->shouldReceive('assertClean')->andReturnNull();
        $this->withCredentials()->withUnencryptedCookie('mp_csrf', 'test-csrf')->withHeader('X-CSRF-Token', 'test-csrf');
        $this->app->instance(PlacesProvider::class, new FakePlacesProvider);
        $this->app->instance(RouteProvider::class, new FakeRouteProvider);
        $this->app->instance(AddressGeocoder::class, new FakeAddressGeocoder);
    }

    public function test_daily_visits_use_manila_midnight_and_dashboard_totals_are_store_scoped(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-11-17T15:59:00Z'));
        [$store, $owner] = $this->activeStore('Viewed store');
        [$other] = $this->activeStore('Other viewed store');
        $this->placeStore((string) $store->id, 1000);
        $this->placeStore((string) $other->id, 1200);
        DB::table('vendor_organizations')->whereIn('id', [$store->id, $other->id])->update(['marketplace_discoverability_status' => 'DISCOVERABLE']);
        $first = $this->buyer();
        $path = '/api/v1/buyers/stores/'.$store->id.'/view';
        $this->getJson('/api/v1/stores/'.$store->id.'/profile')->assertOk();
        $this->assertDatabaseCount('store_view_days', 0);
        $this->putJson($path)->assertOk()->assertJsonPath('data.recorded', true);
        $this->putJson($path)->assertOk();
        $this->assertDatabaseCount('store_view_days', 1);
        $original = DB::table('store_view_days')->first();
        self::assertSame('2026-11-17', $original->view_date);

        $this->travelTo(CarbonImmutable::parse('2026-11-17T16:00:00Z'));
        $this->putJson($path)->assertOk();
        $second = $this->buyer();
        $this->putJson($path)->assertOk();
        $this->putJson('/api/v1/buyers/stores/'.$other->id.'/view')->assertOk();
        $this->assertDatabaseCount('store_view_days', 4);
        self::assertSame($original->first_viewed_at, DB::table('store_view_days')->where('view_date', '2026-11-17')->value('first_viewed_at'));

        $this->signInStoreMember($owner);
        foreach (['2026-11-17' => 1, '2026-11-18' => 2, '2026-11-16' => 0] as $day => $count) {
            $this->getJson('/api/v1/vendor/dashboard/insights?from='.$day.'&to='.$day)->assertOk()
                ->assertJsonPath('data.traffic.store_visits.tracked', true)->assertJsonPath('data.traffic.store_visits.count', $count);
        }
        $response = $this->getJson('/api/v1/vendor/dashboard/insights')->assertOk()
            ->assertJsonPath('data.traffic.store_visits.count', 3)->assertJsonPath('data.period.from', '2026-11-17');
        foreach ([$this->buyerProfileId($first), $this->buyerProfileId($second), 'buyer_profile_id', 'latitude', 'longitude'] as $private) {
            self::assertStringNotContainsString($private, (string) $response->getContent());
        }
    }

    public function test_tracking_requires_a_signed_in_buyer(): void
    {
        $this->putJson('/api/v1/buyers/stores/'.Str::uuid7().'/view')->assertUnauthorized();
        $this->assertDatabaseCount('store_view_days', 0);
    }

    public function test_vendor_accounts_cannot_record_buyer_visits(): void
    {
        [$store, $owner] = $this->activeStore('Vendor is not a viewer');
        $this->signInBuyer($owner);
        $this->putJson('/api/v1/buyers/stores/'.$store->id.'/view')->assertForbidden();
        $this->assertDatabaseCount('store_view_days', 0);
    }

    public function test_unavailable_stores_and_caller_supplied_identity_or_dates_are_not_counted(): void
    {
        [$store] = $this->activeStore('Unavailable viewed store');
        $this->placeStore((string) $store->id, 1000);
        DB::table('vendor_organizations')->where('id', $store->id)->update(['marketplace_discoverability_status' => 'DISCOVERABLE']);
        $buyer = $this->buyer();
        $path = '/api/v1/buyers/stores/'.$store->id.'/view';
        foreach (['buyer_profile_id' => (string) Str::uuid7(), 'view_date' => '2000-01-01', 'vendor_organization_id' => (string) Str::uuid7()] as $key => $value) {
            $this->putJson($path, [$key => $value])->assertUnprocessable();
            $this->putJson($path.'?'.$key.'='.$value)->assertUnprocessable();
        }
        $this->putJson('/api/v1/buyers/stores/'.Str::uuid7().'/view')->assertNotFound();
        DB::table('vendor_organizations')->where('id', $store->id)->update(['marketplace_discoverability_status' => 'NOT_DISCOVERABLE']);
        $this->putJson($path)->assertNotFound();
        $this->assertDatabaseCount('store_view_days', 0);
        DB::table('vendor_organizations')->where('id', $store->id)->update(['marketplace_discoverability_status' => 'DISCOVERABLE']);
        DB::table('users')->where('id', $buyer->id)->update(['account_status' => 'DELETED', 'account_deleted_at' => now()]);
        $buyer->refresh();
        $this->putJson($path)->assertForbidden();
        $this->assertDatabaseCount('store_view_days', 0);
    }
}
