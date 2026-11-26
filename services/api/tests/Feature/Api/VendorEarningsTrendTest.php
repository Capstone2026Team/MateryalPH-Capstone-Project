<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Domain\Finance\FeeAssessmentService;
use App\Domain\Finance\PlatformMoneyFlow;
use App\Domain\Finance\VendorFinanceService;
use App\Domain\Geography\PlacesProvider;
use App\Domain\Geography\RouteProvider;
use App\Domain\Payments\XenditBalanceGateway;
use App\Domain\Vendors\AddressGeocoder;
use App\Domain\Vendors\VendorFileScanner;
use App\Models\User;
use App\Models\VendorOrganization;
use Carbon\CarbonImmutable;
use Database\Seeders\SystemFoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\Support\CreatesDiscoveryFixtures;
use Tests\Support\CreatesOrderFixtures;
use Tests\Support\CreatesPaymentFixtures;
use Tests\Support\FakeAddressGeocoder;
use Tests\Support\FakePlacesProvider;
use Tests\Support\FakeRouteProvider;
use Tests\TestCase;

/**
 * Earnings charts (FIN-11): every figure is bucketed by the same Asia/Manila date its total is filtered on, so the
 * points always sum to the totals; long periods switch to calendar months; the comparison is the equal-length period
 * just before; a period after today is empty rather than faked; and the series stays Owner-only.
 */
final class VendorEarningsTrendTest extends TestCase
{
    use CreatesDiscoveryFixtures;
    use CreatesOrderFixtures;
    use CreatesPaymentFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Seed effective policies at the same instant as the simulated orders.
        CarbonImmutable::setTestNow(CarbonImmutable::create(2026, 10, 20, 10, 0, 0, 'Asia/Manila'));
        Carbon::setTestNow(CarbonImmutable::now());
        $this->seed(SystemFoundationSeeder::class);
        config()->set('materyalph.files.disk', 'local');
        config()->set('services.cloudinary.cloud_name', '');
        Storage::fake('local');
        $this->mock(VendorFileScanner::class)->shouldReceive('assertClean')->andReturnNull();
        $this->withCredentials()->withUnencryptedCookie('mp_csrf', 'test-csrf')->withHeader('X-CSRF-Token', 'test-csrf');
        $this->app->instance(PlacesProvider::class, new FakePlacesProvider);
        $this->app->instance(RouteProvider::class, new FakeRouteProvider);
        $this->app->instance(AddressGeocoder::class, new FakeAddressGeocoder);
        $this->fakePayments();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_points_sum_to_the_totals_by_manila_day_with_the_previous_period_for_comparison(): void
    {
        [, $owner, $paymentId] = $this->paidAndCompletedOrder();
        $this->signInStoreMember($owner);

        $all = $this->earnings();
        self::assertSame(['DAY', 'Asia/Manila', '2026-10-20', '2026-10-20', 1], [$all['trend']['granularity'], $all['trend']['timezone'], $all['trend']['from'], $all['trend']['to'], $all['trend']['days']],
            'All dates starts at the first order and ends today.');
        self::assertSame(20000, $all['earned_commission_centavos']);
        $this->assertPointsSumToTotals($all);

        $week = $this->earnings('?from=2026-10-14&to=2026-10-20');
        self::assertCount(7, $week['trend']['points']);
        self::assertSame(['2026-10-14', '2026-10-20'], [$week['trend']['points'][0]['date'], $week['trend']['points'][6]['date']]);
        self::assertSame($week['online_collections_centavos'], $week['trend']['points'][6]['online_collections_centavos']);
        self::assertGreaterThan(0, $week['online_collections_centavos']);
        $this->assertPointsSumToTotals($week);
        self::assertSame(['2026-10-07', '2026-10-13'], [$week['trend']['previous']['from'], $week['trend']['previous']['to']]);
        self::assertSame(array_fill_keys(VendorFinanceService::TREND_FIGURES, 0), $week['trend']['previous']['totals']);
        self::assertSame(array_fill_keys(VendorFinanceService::TREND_FIGURES, null), $week['trend']['previous']['change_percent'], 'No change is claimed against an empty period.');

        // 00:30 on Oct 13 in Manila is still Oct 12 in UTC: the payment belongs to the Manila day.
        $principal = (int) $week['online_collections_centavos'];
        DB::table('payments')->where('id', $paymentId)->update(['paid_at' => '2026-10-12 16:30:00+00']);
        $day = $this->earnings('?from=2026-10-13&to=2026-10-13');
        self::assertSame([['2026-10-13', $principal]], array_map(static fn (array $p): array => [$p['date'], $p['online_collections_centavos']], $day['trend']['points']));

        $moved = $this->earnings('?from=2026-10-14&to=2026-10-20');
        self::assertSame(0, $moved['online_collections_centavos']);
        self::assertSame($principal, $moved['trend']['previous']['totals']['online_collections_centavos']);
        self::assertEqualsWithDelta(-100.0, $moved['trend']['previous']['change_percent']['online_collections_centavos'], 0.001);
    }

    public function test_long_periods_chart_by_month_and_a_period_after_today_is_empty(): void
    {
        [, $owner] = $this->paidAndCompletedOrder();
        $this->signInStoreMember($owner);

        $months = $this->earnings('?from=2026-04-15&to=2026-10-20');
        self::assertSame(['MONTH', 189], [$months['trend']['granularity'], $months['trend']['days']]);
        self::assertSame(['2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01'], array_column($months['trend']['points'], 'date'));
        $this->assertPointsSumToTotals($months);

        $quarter = $this->earnings('?from=2026-07-21&to=2026-10-20');
        self::assertSame(['DAY', 92], [$quarter['trend']['granularity'], $quarter['trend']['days']], 'Up to 92 days stays daily.');

        $capped = $this->earnings('?from=2026-10-18&to=2026-12-31');
        self::assertSame(['2026-10-20', 3], [$capped['trend']['to'], $capped['trend']['days']], 'The chart never runs past today.');

        $future = $this->earnings('?from=2026-10-25&to=2026-10-30');
        self::assertSame([[], null, 0], [$future['trend']['points'], $future['trend']['previous'], $future['trend']['days']]);
        self::assertSame(0, $future['commercial_sales_centavos']);
    }

    public function test_each_card_breakdown_and_the_product_list_reconcile_to_the_headline_figures(): void
    {
        [, $owner] = $this->paidAndCompletedOrder();
        $this->signInStoreMember($owner);

        $data = $this->earnings();
        $sales = $data['breakdown']['sales'];
        self::assertSame(1, $sales['orders']);
        self::assertSame($sales['materials_before_discount_centavos'] - $sales['vendor_discounts_centavos'], $sales['materials_after_discount_centavos']);
        self::assertSame($data['commercial_sales_centavos'], $sales['materials_after_discount_centavos'] + $sales['delivery_centavos'], 'Materials plus delivery are commercial sales.');
        $online = $data['breakdown']['online'];
        self::assertSame([1, 0], [$online['payments'], $online['refunded_principal_centavos']]);
        self::assertSame($data['online_collections_centavos'], $online['principal_paid_centavos'] - $online['refunded_principal_centavos']);
        $physical = $data['breakdown']['physical'];
        self::assertSame($data['physical_collections_centavos'], $physical['cash_on_delivery_centavos'] + $physical['in_store_centavos']);

        $products = $data['products'];
        self::assertSame([false, count($products['items'])], [$products['truncated'], $products['total']]);
        self::assertGreaterThan(0, $products['total']);
        self::assertSame($sales['materials_after_discount_centavos'], array_sum(array_column($products['items'], 'value_centavos')), 'The products add up to the materials in commercial sales.');
        self::assertSame($products['items'], collect($products['items'])->sortByDesc('value_centavos')->values()->all(), 'Largest sales value first.');
        self::assertArrayNotHasKey('buyer_profile_id', $products['items'][0]);
        foreach ($products['items'] as $product) {
            self::assertSame(0, $product['delivery_centavos'], 'Self-pickup has no delivery allocation.');
            self::assertSame($product['value_centavos'], $product['total_centavos']);
        }

        $empty = $this->earnings('?from=2026-10-25&to=2026-10-30');
        self::assertSame([[], 0, 0], [$empty['products']['items'], $empty['products']['total'], $empty['breakdown']['sales']['orders']]);
    }

    public function test_product_delivery_shares_use_each_order_group_variants_and_preserve_exact_centavos(): void
    {
        [$store, $owner] = $this->activeStore('Delivery split hardware', false, true);
        $this->signInStoreMember($owner);
        $first = $this->orderListing('SPLIT-A', [['price' => 10000, 'qty' => '50'], ['price' => 20000, 'qty' => '50']]);
        $second = $this->orderListing('SPLIT-B', [['price' => 70000, 'qty' => '50']]);
        $vehicle = $this->addVehicle($store->id);
        $this->placeStore($store->id, 1000);
        $this->connectOnlinePayments($store->id);
        $checkout = function (int $fee, bool $includeSecond = true, bool $discounted = false) use ($store, $owner, $first, $second, $vehicle): string {
            $buyer = $this->buyer();
            $site = $this->savedLocation($buyer, 'Project site', 0, 0, 'PROJECT_SITE', true);
            $gate = $this->savedLocation($buyer, 'North gate', 1500, 0);
            $this->addToCart($first, '1', 'DELIVERY', 0);
            $this->addToCart($first, '1', 'DELIVERY', 1);
            if ($includeSecond) {
                $this->addToCart($second, '1', 'DELIVERY');
            }
            $lock = (int) $this->getJson('/api/v1/buyers/cart')->json('data.lock_version');
            $this->putJson('/api/v1/buyers/cart/destination', ['lock_version' => $lock, 'intended_location_id' => $site, 'heavy_vehicle_restriction' => 'YES',
                'alternate_drop_off_location_id' => $gate, 'access_instructions' => 'Forklift at the north gate.'])->assertOk();
            $orderId = (string) $this->submitCheckout([$store->id])->assertCreated()->json('data.orders.0.id');
            $extra = ['delivery' => ['vehicles' => [['vehicle_id' => $vehicle, 'number_of_vehicles' => 1, 'total_vehicle_trips' => 1]], 'final_fee_centavos' => $fee,
                'fulfillment_date' => CarbonImmutable::now('Asia/Manila')->addDays(2)->toDateString(), 'arrangement' => 'One truck trip.', 'access_confirmed' => true, 'heavy_vehicle_access_confirmed' => true]];
            if ($discounted) {
                $extra['discount'] = ['scope' => 'MATERIALS', 'percent' => '100'];
            }
            $this->confirmOrder($owner, $orderId, [], $extra)->assertOk();
            $this->signInBuyer($buyer);
            $this->postJson('/api/v1/buyers/orders/'.$orderId.'/revision/approve', ['snapshot_version' => 2], ['Idempotency-Key' => (string) Str::uuid7()])->assertOk();

            return $orderId;
        };
        $checkout(101);
        $checkout(7, false);
        $this->signInStoreMember($owner);
        $snapshots = DB::table('financial_snapshots')->orderBy('id')->get()->toJson();
        $data = $this->earnings();
        $products = collect($data['products']['items'])->keyBy('listing_id');
        self::assertSame([60000, 37, 60037, 2], [$products[$first]['value_centavos'], $products[$first]['delivery_centavos'], $products[$first]['total_centavos'], $products[$first]['orders']]);
        self::assertSame([70000, 71, 70071, 1], [$products[$second]['value_centavos'], $products[$second]['delivery_centavos'], $products[$second]['total_centavos'], $products[$second]['orders']]);
        self::assertSame(108, array_sum(array_column($data['products']['items'], 'delivery_centavos')));
        self::assertSame($data['commercial_sales_centavos'], array_sum(array_column($data['products']['items'], 'total_centavos')));
        self::assertSame($snapshots, DB::table('financial_snapshots')->orderBy('id')->get()->toJson(), 'Reading product allocations never changes frozen snapshots.');

        $checkout(1, true, true);
        $this->signInStoreMember($owner);
        $discounted = $this->earnings();
        $products = collect($discounted['products']['items'])->keyBy('listing_id');
        self::assertSame(37 + (strcmp($first, $second) < 0 ? 1 : 0), $products[$first]['delivery_centavos'], 'Fully discounted products share delivery equally, with stable centavo ties.');
        self::assertSame(109, array_sum(array_column($discounted['products']['items'], 'delivery_centavos')));
        self::assertSame($discounted['breakdown']['sales']['delivery_centavos'], array_sum(array_column($discounted['products']['items'], 'delivery_centavos')));
    }

    public function test_finance_dashboard_and_admin_sales_share_confirmation_dates_and_partial_refunds(): void
    {
        [$store, $owner, $paymentId] = $this->paidAndCompletedOrder();
        $payment = DB::table('payments')->where('id', $paymentId)->first();
        // Accepted before the selected range, first confirmed just after midnight in Manila.
        DB::table('orders')->where('id', $payment->order_id)->update(['accepted_at' => '2026-10-18 15:00:00+00']);
        $history = (array) DB::table('order_status_history')->where('order_id', $payment->order_id)->where('state_family', 'ORDER')->where('to_state', 'CONFIRMED')->first();
        DB::table('order_status_history')->insert(['id' => (string) Str::uuid7(), 'created_at' => '2026-10-18 16:30:00+00']
            + array_diff_key($history, array_flip(['id', 'created_at'])));
        $this->signInStoreMember($owner);
        $filters = ['from' => '2026-10-19', 'to' => '2026-10-20'];
        $query = '?'.http_build_query($filters);
        $before = $this->earnings($query);
        self::assertSame((int) $payment->principal_centavos, $before['commercial_sales_centavos']);
        self::assertSame(0, $this->earnings('?from=2026-10-18&to=2026-10-18')['commercial_sales_centavos']);

        $refundId = (string) Str::uuid7();
        DB::table('refunds')->insert(['id' => $refundId, 'target_type' => 'ORDER', 'order_id' => $payment->order_id,
            'source_payment_id' => $paymentId, 'trigger' => 'TECHNICAL_COMPENSATION', 'amount_centavos' => 5200,
            'principal_centavos' => 5000, 'processing_fee_centavos' => 200, 'source_captured_centavos' => $payment->total_centavos,
            'state' => 'REFUND_PENDING', 'idempotency_key' => (string) Str::uuid7(), 'created_at' => now(), 'updated_at' => now()]);
        foreach (['REFUND_PENDING', 'REFUND_FAILED'] as $state) {
            DB::table('refunds')->where('id', $refundId)->update(['state' => $state]);
            self::assertSame($before['commercial_sales_centavos'], $this->earnings($query)['commercial_sales_centavos']);
        }
        DB::table('refunds')->where('id', $refundId)->update(['state' => 'REFUNDED']);
        $after = $this->earnings($query);
        $expected = (int) $payment->principal_centavos - 5000;
        $dashboard = $this->getJson('/api/v1/vendor/dashboard/insights'.$query)->assertOk()->json('data.orders.kpis');
        $admin = PlatformMoneyFlow::totals($filters);
        self::assertSame($expected, $after['commercial_sales_centavos']);
        self::assertSame($expected, $dashboard['net_sales_centavos']['value']);
        self::assertSame($expected, $admin['gross_gmv'] - $admin['cancelled_gmv'] - $admin['refunded_gmv']);
        self::assertSame(5000, $after['breakdown']['sales']['refunds_centavos'], 'Only completed principal refunds reduce sales; Buyer fees are excluded.');
        self::assertSame($expected, $after['breakdown']['sales']['materials_after_discount_centavos'] + $after['breakdown']['sales']['delivery_centavos'] - $after['breakdown']['sales']['refunds_centavos']);
        self::assertSame($expected, array_sum(array_column($after['products']['items'], 'value_centavos')) + $after['breakdown']['sales']['delivery_centavos'] - $after['breakdown']['sales']['refunds_centavos']);
        $products = $this->getJson('/api/v1/vendor/dashboard/insights'.$query)->assertOk()->json('data.orders.products');
        $analytics = $this->getJson('/api/v1/vendor/product-analytics'.$query)->assertOk()->json('data');
        self::assertSame($after['breakdown']['sales']['materials_after_discount_centavos'], $products['sales_breakdown']['product_sales_centavos']);
        self::assertSame($after['breakdown']['sales']['materials_after_discount_centavos'], array_sum(array_column($products['categories'], 'value_centavos')));
        self::assertSame($after['products']['items'][0]['value_centavos'], $products['top'][0]['value_centavos']);
        self::assertSame($after['products']['items'][0]['value_centavos'], $analytics['kpis']['value_centavos']['value']);
        self::assertSame($expected, $products['sales_breakdown']['product_sales_centavos'] + $products['sales_breakdown']['delivery_centavos'] - $products['sales_breakdown']['refunds_centavos']);
        $this->assertPointsSumToTotals($after);
    }

    public function test_the_series_is_owner_only(): void
    {
        [$store] = $this->paidAndCompletedOrder();
        $this->signInStoreMember($this->teamMember($store, 'STORE_MANAGER'));
        $this->getJson('/api/v1/vendor/finance/earnings?from=2026-10-14')->assertForbidden()->assertJsonPath('errors.0.code', 'FINANCE_OWNER_ONLY')->assertJsonMissingPath('data.trend');
        $this->getJson('/api/v1/vendor/finance/threshold-payments')->assertNotFound();
    }

    public function test_only_confirmed_refunds_reduce_collections_and_cash_without_new_tax_records(): void
    {
        [$store, $owner, $buyer, $orderId] = $this->awaitingPayment('Refund Reporting Hardware');
        $payment = $this->startPayment($buyer, $orderId);
        $this->completePayment($payment['id'])->assertOk();
        $this->signInStoreMember($owner);
        $before = $this->earnings();

        $lock = (int) $this->buyerOrder($buyer, $orderId)['lock_version'];
        $this->postJson('/api/v1/buyers/orders/'.$orderId.'/cancel', ['lock_version' => $lock, 'reason_code' => 'BUDGET_CHANGE'], ['Idempotency-Key' => (string) Str::uuid7()])->assertOk();
        $refund = DB::table('refunds')->where('source_payment_id', $payment['id'])->first();
        $this->signInStoreMember($owner);
        $this->assertRefundReporting($payment, 'REFUND_PENDING', 0);
        $pending = $this->earnings();
        self::assertSame($before['online_collections_centavos'], $pending['online_collections_centavos'], 'Cancellation alone does not pretend the provider refunded the collection.');

        $this->deliverWebhook($this->gateway->settleRefund((string) $refund->provider_reference, 'FAILED'))->assertOk();
        $this->assertRefundReporting($payment, 'REFUND_FAILED', 0);
        $this->postJson('/api/v1/vendor/orders/'.$orderId.'/refunds/'.$refund->id.'/retry', [], ['Idempotency-Key' => (string) Str::uuid7()])->assertOk();
        $providerId = (string) DB::table('refunds')->where('id', $refund->id)->value('provider_reference');
        $event = $this->gateway->settleRefund($providerId);
        $this->deliverWebhook($event, 'wh-reporting-refund')->assertOk();
        $this->deliverWebhook($event, 'wh-reporting-refund')->assertOk();
        $this->assertRefundReporting($payment, 'REFUNDED', (int) $payment['total_centavos'], (int) $payment['principal_centavos']);

        $after = $this->earnings();
        self::assertGreaterThan(0, $before['online_collections_centavos']);
        self::assertSame([0, 0], [$after['online_collections_centavos'], $after['commercial_sales_centavos']]);
        self::assertSame([0, 0, []], [$after['breakdown']['sales']['orders'], $after['products']['total'], $after['products']['items']]);
        self::assertSame($after['breakdown']['online']['principal_paid_centavos'], $after['breakdown']['online']['refunded_principal_centavos']);
        self::assertSame(0, DB::table('remittance_assessments')->count());
        self::assertSame(0, DB::table('vendor_withholding_accumulators')->count());
        self::assertSame('PAID', $this->paymentState($payment['id']));
        $csv = $this->get('/api/v1/vendor/finance/transactions/export?tab=PAYMENTS')->assertOk()->streamedContent();
        self::assertStringContainsString('refund_state,refunded_centavos,net_collected_centavos', $csv);
        self::assertStringContainsString('REFUNDED,'.$payment['principal_centavos'].',0', $csv);

        // Later refunds still adjust the original collection date, including historical comparisons.
        DB::table('payments')->where('id', $payment['id'])->update(['paid_at' => '2026-10-12 16:30:00+00']);
        $day = $this->earnings('?from=2026-10-13&to=2026-10-13');
        self::assertSame((int) $payment['total_centavos'], $day['online_refunds_centavos']);
        $this->assertPointsSumToTotals($day);
        $week = $this->earnings('?from=2026-10-14&to=2026-10-20');
        self::assertSame((int) $payment['total_centavos'], $week['trend']['previous']['totals']['online_refunds_centavos']);
        self::assertSame(0, $week['trend']['previous']['totals']['online_collections_centavos']);
        $this->assertPointsSumToTotals($this->earnings('?from=2026-04-15&to=2026-10-20'));
    }

    public function test_a_confirmed_partial_refund_counts_only_the_retained_principal(): void
    {
        [$store, $owner, $listing] = $this->pickupStore('Partial Refund Reporting', [['price' => 100000, 'qty' => '50']]);
        [$buyer, $orderId] = $this->pickupOrder($store, $listing, [['variant' => 0, 'quantity' => '10']]);
        $line = $this->vendorOrder($owner, $orderId)['lines'][0]['id'];
        $nrpc = ['nrpc' => ['amount_centavos' => 100000, 'reason' => 'Custom cutting to the Buyer drawings', 'lines' => [['order_line_id' => $line, 'principal_centavos' => 100000]]]];
        $this->confirmOrder($owner, $orderId, [], $nrpc)->assertUnprocessable()->assertJsonPath('errors.0.message', 'NRPC is available only for COD or In-Store Payment orders awaiting Vendor confirmation.');
        // New NRPC is proposed only on COD or In-Store orders. Build the record through that path, then restore the
        // online payment method: online NRPC orders accepted before the 2026-10-23 rule still report their refunds.
        DB::table('orders')->where('id', $orderId)->update(['payment_method' => 'IN_STORE']);
        $this->confirmOrder($owner, $orderId, [], $nrpc)->assertOk();
        DB::table('orders')->where('id', $orderId)->update(['payment_method' => 'ONLINE']);
        $detail = $this->buyerOrder($buyer, $orderId);
        $this->postJson('/api/v1/buyers/orders/'.$orderId.'/nrpc/accept', ['snapshot_version' => 2, 'nrpc_id' => $detail['nrpc']['id'], 'terms_version_id' => $detail['nrpc']['terms']['id'], 'acknowledged' => true], ['Idempotency-Key' => (string) Str::uuid7()])->assertOk();
        $payment = $this->startPayment($buyer, $orderId);
        $this->completePayment($payment['id'])->assertOk();
        $detail = $this->vendorOrder($owner, $orderId);
        $this->post('/api/v1/vendor/orders/'.$orderId.'/fulfillment/milestones', ['lock_version' => $detail['lock_version'], 'milestone' => 'PROCESSING'], ['Idempotency-Key' => (string) Str::uuid7(), 'Accept' => 'application/json'])->assertOk();
        $lock = (int) $this->buyerOrder($buyer, $orderId)['lock_version'];
        $this->postJson('/api/v1/buyers/orders/'.$orderId.'/cancel', ['lock_version' => $lock, 'reason_code' => 'PROJECT_DELAY'], ['Idempotency-Key' => (string) Str::uuid7()])->assertOk();
        $this->signInStoreMember($owner);
        $this->post('/api/v1/vendor/orders/'.$orderId.'/cancellation-request/finalize', ['retain_nrpc' => '1', 'note' => 'Blocks were cut to the Buyer drawings.', 'file' => UploadedFile::fake()->image('cut-blocks.png')], ['Idempotency-Key' => (string) Str::uuid7(), 'Accept' => 'application/json'])->assertOk();
        $refund = DB::table('refunds')->where('source_payment_id', $payment['id'])->first();
        $this->deliverWebhook($this->gateway->settleRefund((string) $refund->provider_reference))->assertOk();
        $this->assertRefundReporting($payment, 'PARTIALLY_REFUNDED', (int) $payment['total_centavos'] - 100000, (int) $payment['principal_centavos'] - 100000);
        $partial = $this->earnings();
        self::assertSame(100000, $partial['online_collections_centavos']);
        self::assertSame((int) $payment['principal_centavos'] - 100000, $partial['breakdown']['online']['refunded_principal_centavos'], 'Only the refunded part of the principal is deducted.');
        self::assertSame(0, $partial['breakdown']['sales']['orders'], 'This order ended cancelled, so it is not a sale; the retained NRPC shows as online collections.');
    }

    public function test_the_payments_status_filter_matches_exactly_the_status_each_row_shows(): void
    {
        [, $owner, $paymentId] = $this->paidAndCompletedOrder();
        $this->signInStoreMember($owner);
        $this->assertOnlyPaymentStatusMatches($paymentId, 'PAID');

        DB::table('payments')->where('id', $paymentId)->update(['late_capture' => true]);
        $this->assertOnlyPaymentStatusMatches($paymentId, 'LATE_CAPTURE');
        DB::table('payments')->where('id', $paymentId)->update(['late_capture' => false]);

        foreach (['FAILED' => 'FAILED', 'EXPIRED' => 'EXPIRED', 'CANCELLED' => 'EXPIRED', 'PENDING' => 'PENDING', 'UNCERTAIN' => 'PENDING'] as $state => $filter) {
            DB::table('payments')->where('id', $paymentId)->update(['state' => $state]);
            $this->assertOnlyPaymentStatusMatches($paymentId, $filter);
        }

        $this->getJson('/api/v1/vendor/finance/transactions?tab=PAYMENTS&status=PAID_ALMOST')->assertUnprocessable();
        $this->get('/api/v1/vendor/finance/transactions/export?tab=PAYMENTS&status=FAILED')->assertOk();
        $csv = $this->get('/api/v1/vendor/finance/transactions/export?tab=PAYMENTS&status=PAID')->assertOk()->streamedContent();
        self::assertStringNotContainsString($paymentId, $csv, 'The export honours the same status filter as the list.');
        $this->getJson('/api/v1/vendor/finance/transactions?tab=PAYMENTS&status=PENDING&page=1')->assertOk()->assertJsonPath('meta.total', 1);
    }

    /** The row's own filter returns it and every other Payments status filter excludes it, so list and badge never disagree. */
    private function assertOnlyPaymentStatusMatches(string $paymentId, string $expected): void
    {
        foreach (VendorFinanceService::PAYMENT_STATUSES as $status) {
            $ids = array_column($this->getJson('/api/v1/vendor/finance/transactions?tab=PAYMENTS&status='.$status)->assertOk()->json('data'), 'id');
            self::assertSame($status === $expected ? [$paymentId] : [], $ids, "Filter {$status} for a row that is {$expected}.");
        }
    }

    public function test_monthly_earnings_combines_online_and_physical_receipts_by_manila_month_without_a_provider(): void
    {
        [$store, $owner, $paymentId] = $this->paidAndCompletedOrder();
        $principal = (int) DB::table('payments')->where('id', $paymentId)->value('principal_centavos');
        DB::table('payments')->where('id', $paymentId)->update(['paid_at' => '2026-09-30 16:00:00+00']);
        $this->signInStoreMember($owner);
        $this->putJson('/api/v1/vendor/finance/physical-payments', ['lock_version' => 0, 'cod_enabled' => false, 'in_store_enabled' => true])->assertOk();
        $listing = $this->orderListing('MONTHLY-CASH', [['price' => 10000, 'qty' => '50']]);
        $buyer = $this->buyer();
        $this->addToCart($listing, '4');
        $lock = (int) $this->getJson('/api/v1/buyers/cart')->json('data.lock_version');
        $orderId = (string) $this->postJson('/api/v1/buyers/checkouts', ['cart_lock_version' => $lock, 'vendor_ids' => [$store->id], 'payment_methods' => [$store->id => 'IN_STORE']], ['Idempotency-Key' => (string) Str::uuid7()])
            ->assertCreated()->json('data.orders.0.id');
        $this->confirmOrder($owner, $orderId)->assertOk();
        $this->signInStoreMember($owner);
        CarbonImmutable::setTestNow('2026-10-31T15:59:00Z');
        Carbon::setTestNow(CarbonImmutable::now());
        $this->signInStoreMember($owner);
        $this->post('/api/v1/vendor/orders/'.$orderId.'/physical-payments', ['amount_centavos' => 10000, 'file' => UploadedFile::fake()->image('partial-receipt.png')], ['Idempotency-Key' => (string) Str::uuid7(), 'Accept' => 'application/json'])->assertCreated();
        CarbonImmutable::setTestNow('2026-10-31T16:00:00Z');
        Carbon::setTestNow(CarbonImmutable::now());
        $this->post('/api/v1/vendor/orders/'.$orderId.'/physical-payments', ['amount_centavos' => 30000, 'file' => UploadedFile::fake()->image('receipt.png')], ['Idempotency-Key' => (string) Str::uuid7(), 'Accept' => 'application/json'])->assertCreated();
        // Another Vendor's collections and unconnected provider access must not affect this report.
        $this->paidAndCompletedOrder();
        DB::table('vendor_payment_accounts')->where('vendor_organization_id', $store->id)->update(['connection_status' => 'NOT_CONNECTED']);
        $this->mock(XenditBalanceGateway::class)->shouldNotReceive('balance');
        $this->signInStoreMember($owner);
        $this->getJson('/api/v1/vendor/finance/monthly-earnings?year=2026&from=2026-01-01&to=2026-01-01')->assertOk()
            ->assertHeader('Cache-Control', 'no-store, private')->assertJsonCount(12, 'data.months')
            ->assertJsonPath('data.months.0.earnings_centavos', 0)->assertJsonPath('data.months.9.online_collections_centavos', $principal)
            ->assertJsonPath('data.months.9.physical_collections_centavos', 10000)->assertJsonPath('data.months.9.payment_count', 2)
            ->assertJsonPath('data.months.9.earnings_centavos', $principal + 10000)
            ->assertJsonPath('data.months.10.online_collections_centavos', 0)->assertJsonPath('data.months.10.physical_collections_centavos', 30000)
            ->assertJsonPath('data.months.10.earnings_centavos', 30000)->assertJsonPath('data.months.10.payment_count', 1)
            ->assertJsonPath('data.annual_earnings_centavos', $principal + 40000);
        $this->getJson('/api/v1/vendor/finance/monthly-earnings?year=2025')->assertOk()->assertJsonCount(12, 'data.months')->assertJsonPath('data.annual_earnings_centavos', 0);
        $this->getJson('/api/v1/vendor/finance/monthly-earnings?year=1999')->assertUnprocessable();
        $this->getJson('/api/v1/vendor/finance/monthly-earnings?year=2026-01')->assertUnprocessable();
    }

    /** @return array{0: VendorOrganization, 1: User, 2: string} */
    private function paidAndCompletedOrder(): array
    {
        [$store, $owner, $buyer, $orderId] = $this->awaitingPayment('Trend Hardware');
        $attempt = $this->startPayment($buyer, $orderId);
        $this->completePayment($attempt['id'])->assertOk();
        DB::table('orders')->where('id', $orderId)->update(['order_state' => 'COMPLETED', 'fulfillment_state' => 'PICKED_UP', 'closed_at' => now()]);
        app(FeeAssessmentService::class)->earnOnCompletion($orderId, (string) Str::uuid7());

        return [$store, $owner, (string) $attempt['id']];
    }

    /** @param array<string, mixed> $payment */
    private function assertRefundReporting(array $payment, string $state, int $refunded, int $principalRefunded = 0): void
    {
        $rows = $this->getJson('/api/v1/vendor/finance/transactions?tab=PAYMENTS')->assertOk()->json('data');
        self::assertCount(1, $rows);
        self::assertSame([$payment['id'], 'PAID', $state, (int) $payment['principal_centavos'], $principalRefunded, (int) $payment['principal_centavos'] - $principalRefunded],
            [$rows[0]['id'], $rows[0]['status'], $rows[0]['refund_state'], $rows[0]['gross_centavos'], $rows[0]['refunded_centavos'], $rows[0]['net_collected_centavos']]);
        $this->assertOnlyPaymentStatusMatches($payment['id'], 'PAID_'.$state);
        $earnings = $this->earnings();
        self::assertSame($refunded, $earnings['online_refunds_centavos']);
        self::assertSame((int) $payment['principal_centavos'] - $principalRefunded, $earnings['online_collections_centavos']);
        self::assertSame($earnings['online_collections_centavos'], $rows[0]['net_collected_centavos']);
        $monthly = $this->getJson('/api/v1/vendor/finance/monthly-earnings?year=2026')->assertOk()->json('data');
        self::assertSame($earnings['online_collections_centavos'], $monthly['months'][9]['online_collections_centavos']);
        self::assertSame($monthly['annual_earnings_centavos'], array_sum(array_column($monthly['months'], 'earnings_centavos')));
        self::assertArrayNotHasKey('withheld_centavos', $rows[0]);
        self::assertArrayNotHasKey('assessment_id', $rows[0]);
        self::assertSame(0, DB::table('remittance_assessments')->count());
    }

    /** @return array<string, mixed> */
    private function earnings(string $query = ''): array
    {
        $data = $this->getJson('/api/v1/vendor/finance/earnings'.$query)->assertOk()->json('data');
        self::assertSame($data['online_collections_centavos'], $data['breakdown']['online']['principal_paid_centavos'] - $data['breakdown']['online']['refunded_principal_centavos']);
        self::assertArrayNotHasKey('simulated_cwt_centavos', $data);
        self::assertArrayNotHasKey('estimated_remittance_cash_centavos', $data);

        return $data;
    }

    /** @param array<string, mixed> $earnings */
    private function assertPointsSumToTotals(array $earnings): void
    {
        foreach (VendorFinanceService::TREND_FIGURES as $figure) {
            self::assertSame($earnings[$figure], array_sum(array_column($earnings['trend']['points'], $figure)), "{$figure} points sum to its total");
        }
    }
}
