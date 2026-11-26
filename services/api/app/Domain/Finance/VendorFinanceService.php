<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Identity\AuditRecorder;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Payments\PaymentChannelCatalog;
use App\Domain\Payments\PaymentGateway;
use App\Domain\Payments\PaymentMethodPolicy;
use App\Domain\Payments\PaymentPresenter;
use App\Domain\Payments\RefundService;
use App\Domain\Vendors\StoreActivationGate;
use App\Support\PortalDateRange;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Owner-only collections, payment channels, commission statements and operational earnings. */
final class VendorFinanceService
{
    public const TABS = ['PAYMENTS', 'PHYSICAL', 'STATEMENTS', 'REFUNDS'];

    public const STATEMENT_FILTERS = ['PAID', 'NOT_PAID'];

    /** Payments status filter; each value matches exactly the badge the Payments row shows. */
    public const PAYMENT_STATUSES = ['PAID', 'PAID_PARTIALLY_REFUNDED', 'PAID_REFUND_PENDING', 'PAID_REFUNDED', 'PAID_REFUND_FAILED', 'PENDING', 'FAILED', 'EXPIRED', 'LATE_CAPTURE',
        ...self::PHYSICAL_PAYMENT_STATUSES];

    public const PER_PAGE = 20;

    /** Earnings figures charted over time; each is bucketed by the same date column its total is filtered on. */
    public const TREND_FIGURES = ['commercial_sales_centavos', 'online_collections_centavos', 'online_refunds_centavos', 'buyer_processing_fees_centavos', 'physical_collections_centavos',
        'earned_commission_centavos'];

    /** Earnings periods longer than this are charted by calendar month instead of by day. */
    public const TREND_DAILY_MAX_DAYS = 92;

    /** Order states that are not a sale: never accepted, or ended without a sale. */
    private const UNCONFIRMED_OR_CLOSED_UNSOLD = ['DECLINED', 'EXPIRED', 'CANCELLED', 'AWAITING_VENDOR_CONFIRMATION', 'AWAITING_BUYER_APPROVAL', 'AWAITING_NRPC_ACCEPTANCE'];

    /** Order states after the goods were delivered or picked up (DISPUTED opens only at receipt). */
    private const HANDED_OVER = ['DELIVERED', 'PICKED_UP', 'COMPLETED', 'DISPUTED'];

    /** Payments status filter values for Cash on Delivery and In-Store obligations; see PHYSICAL_STATUS. */
    private const PHYSICAL_PAYMENT_STATUSES = ['PHYSICAL_COLLECTED', 'PHYSICAL_PARTIAL', 'PHYSICAL_TO_RECORD', 'PHYSICAL_AWAITING', 'PHYSICAL_RELEASED'];

    /**
     * One Cash on Delivery / In-Store obligation's status, over physicalObligations() columns. Released on cancellation;
     * collected once nothing remains (cash, or a verified online balance credit); partially collected; handed over with
     * nothing recorded yet; otherwise awaiting the delivery or pickup.
     */
    private const PHYSICAL_STATUS = "CASE WHEN b.released THEN 'PHYSICAL_RELEASED' WHEN b.remaining_centavos = 0 THEN 'PHYSICAL_COLLECTED'
        WHEN b.remaining_centavos < b.obligation_centavos THEN 'PHYSICAL_PARTIAL' WHEN b.order_state IN ('DELIVERED', 'PICKED_UP', 'COMPLETED', 'DISPUTED') THEN 'PHYSICAL_TO_RECORD'
        ELSE 'PHYSICAL_AWAITING' END";

    /** Products listed on Earnings, largest sales value first. */
    private const EARNINGS_PRODUCT_LIMIT = 50;

    private const TIMEZONE = 'Asia/Manila';

    public function __construct(
        private readonly FinanceAccess $access,
        private readonly PaymentChannelCatalog $channels,
        private readonly PaymentGateway $gateway,
        private readonly PaymentMethodPolicy $methods,
        private readonly PaymentPresenter $presenter,
        private readonly AuditRecorder $audit,
    ) {}

    /** @return array<string, mixed> */
    public function overview(Request $request): array
    {
        $scope = $this->access->owner($request);
        $organizationId = $scope['organization_id'];
        $account = DB::table('vendor_payment_accounts')->where('vendor_organization_id', $organizationId)->first();
        $descriptor = $this->gateway->descriptor();
        $connected = $account !== null && $account->connection_status === 'CONNECTED_TEST' && $account->provider_associated_at !== null && $account->environment === 'TEST';
        $settings = $this->methods->settings($organizationId);
        $channels = array_map(static fn (array $option): array => array_intersect_key($option, array_flip(['code', 'display_name', 'kind', 'available', 'unavailable_reason', 'refund_supported', 'rate_label', 'fee_version'])),
            $this->channels->options(100000));
        $outstanding = DB::table('fee_statements')->where('vendor_organization_id', $organizationId)->whereIn('state', ['ISSUED', 'PARTIALLY_PAID'])->get(['outstanding_centavos', 'due_on']);

        return [
            'demo_label' => 'DEMO — Xendit TEST payments are not real charges. No real funds or BIR filing.',
            'xendit_connection' => [
                'status' => $connected ? 'CONNECTED_TEST' : ($account?->provider_associated_at !== null ? 'PENDING' : 'NOT_CONNECTED'),
                'label' => $connected ? 'Connected — TEST' : ($account?->provider_associated_at !== null ? 'Connection pending reconciliation' : 'Not connected'),
                'environment' => 'TEST', 'raw_provider_status' => $account?->provider_status, 'account_contract' => $account?->provider_api_version,
                'payment_api' => $descriptor->paymentApiVersion, 'gateway_mode' => $descriptor->mode, 'provider_configured' => $descriptor->configured,
                'last_reconciled_at' => self::iso($account?->last_reconciled_at), 'production_capability' => false,
                'note' => 'The TEST sub-account was connected during Store Setup and is reused for every payment. A TEST status never proves live payment, KYC or tax readiness.',
            ],
            'commission_terms' => $this->commissionTerms($organizationId, $scope['user_id']),
            'online_channels' => ['provider_ready' => $descriptor->configured && $connected, 'channels' => $channels,
                'fee_note' => 'Buyers see the Payment Processing Fee before paying; it is the configured DEMO channel rate with no markup.'],
            'physical_payments' => $settings + ['cod_note' => 'Cash on Delivery pairs with Site Delivery only.', 'in_store_note' => 'In-Store Payment pairs with Self-Pickup only.'],
            'refund_capability' => [
                'status' => $connected && $descriptor->configured ? 'AVAILABLE_TEST' : 'UNAVAILABLE',
                'refund_channels' => array_values(array_map(static fn (array $c): string => (string) $c['display_name'], array_filter($channels, static fn (array $c): bool => $c['available'] && $c['refund_supported']))),
                'note' => 'Refunds go to the original payment method. Cash collected directly is reimbursed and recorded separately, never through an unrelated online payment.',
            ],
            'statements' => ['outstanding_centavos' => (int) $outstanding->sum('outstanding_centavos'), 'next_due_on' => $outstanding->min('due_on')],
            'notices' => DB::table('notifications')->where('user_id', $scope['user_id'])->whereIn('category', [FinanceNotifier::MANDATORY, FinanceNotifier::ADVISORY])
                ->where(static fn (Builder $query) => $query->whereNull('resource_type')->orWhereNotIn('resource_type', ['WITHHOLDING_ACCUMULATOR', 'TAX_REPORT_PACKAGE', 'REMITTANCE_ASSESSMENT', 'TAX_ADJUSTMENT', 'TAX_EVIDENCE']))
                ->whereNotExists(static function (Builder $query) use ($organizationId): void {
                    $query->selectRaw('1')->from('fee_statements as statement')
                        ->where('notifications.resource_type', 'FEE_STATEMENT')->whereColumn('statement.id', 'notifications.resource_id')
                        ->where('statement.vendor_organization_id', $organizationId)->where('statement.state', 'PAID');
                })
                ->orderByDesc('created_at')->limit(10)->get(['id', 'category', 'title', 'body', 'created_at', 'read_at'])
                ->map(static fn (object $row): array => ['id' => (string) $row->id, 'mandatory' => $row->category === FinanceNotifier::MANDATORY, 'title' => (string) $row->title,
                    'body' => (string) $row->body, 'created_at' => self::iso($row->created_at), 'read' => $row->read_at !== null])->all(),
        ];
    }

    /**
     * Owner-only, on-demand reveal of the store's own full TIN and branch code. Every other response carries only
     * the masked value; each reveal is audited without recording the number, and the caller must not cache it.
     *
     * @return array{tin: string}
     */
    public function revealTin(Request $request): array
    {
        $scope = $this->access->owner($request);
        $encrypted = DB::table('vendor_tax_profiles as p')->join('vendor_tax_profile_versions as v', 'v.id', '=', 'p.current_version_id')
            ->where('p.vendor_organization_id', $scope['organization_id'])->value('v.tin_encrypted');
        if (! is_string($encrypted) || $encrypted === '') {
            throw new AuthenticationException('TIN_NOT_RECORDED', 'No TIN is recorded for this store yet.', 404);
        }
        $digits = Crypt::decryptString($encrypted);
        $this->audit->account($request, 'VENDOR_TIN_REVEALED', 'VENDOR_ORGANIZATION', $scope['organization_id'], after: ['digits' => strlen($digits)]);

        return ['tin' => preg_match('/^[0-9]{12,14}$/D', $digits) === 1 ? substr($digits, 0, 3).'-'.substr($digits, 3, 3).'-'.substr($digits, 6, 3).'-'.substr($digits, 9) : $digits];
    }

    /**
     * Owner enables or disables Cash on Delivery and In-Store Payment for future orders only; accepted orders keep
     * their snapshot. Optimistic lock_version guards concurrent edits (0 = no saved settings yet).
     *
     * @param  array{lock_version: int, cod_enabled: bool, in_store_enabled: bool}  $input
     * @return array<string, mixed>
     */
    public function updatePhysicalPayments(Request $request, array $input): array
    {
        $scope = $this->access->owner($request, 'payments.configure');
        DB::transaction(function () use ($request, $scope, $input): void {
            DB::table('vendor_organizations')->where('id', $scope['organization_id'])->lockForUpdate()->first();
            $current = DB::table('vendor_payment_settings')->where('vendor_organization_id', $scope['organization_id'])->first();
            if ((int) ($current->lock_version ?? 0) !== (int) $input['lock_version']) {
                throw new AuthenticationException('VERSION_CONFLICT', 'These payment settings changed. Refresh and review them again.', 409, ['current_lock_version' => (int) ($current->lock_version ?? 0)]);
            }
            $values = ['cod_enabled' => (bool) $input['cod_enabled'], 'in_store_enabled' => (bool) $input['in_store_enabled'], 'updated_by_user_id' => $scope['user_id'], 'updated_at' => now()];
            if ($current === null) {
                DB::table('vendor_payment_settings')->insert($values + ['id' => (string) Str::uuid7(), 'vendor_organization_id' => $scope['organization_id'], 'lock_version' => 1, 'created_at' => now()]);
            } else {
                DB::table('vendor_payment_settings')->where('id', $current->id)->update($values + ['lock_version' => (int) $current->lock_version + 1]);
            }
            $this->audit->account($request, 'VENDOR_PHYSICAL_PAYMENT_SETTINGS_UPDATED', 'VENDOR_ORGANIZATION', $scope['organization_id'],
                before: ['cod_enabled' => (bool) ($current->cod_enabled ?? false), 'in_store_enabled' => (bool) ($current->in_store_enabled ?? false)], after: ['cod_enabled' => $values['cod_enabled'], 'in_store_enabled' => $values['in_store_enabled']]);
        });

        return $this->methods->settings($scope['organization_id']);
    }

    /** @return array<string, mixed> */
    private function commissionTerms(string $organizationId, int $ownerId): array
    {
        $acceptance = DB::table('agreement_acceptances as a')->join('agreement_versions as v', 'v.id', '=', 'a.agreement_version_id')->join('agreement_documents as d', 'd.id', '=', 'v.agreement_document_id')
            ->where('d.code', 'VENDOR_COMMISSION_TEST')->where('a.vendor_organization_id', $organizationId)->orderByDesc('a.accepted_at')->first(['v.version', 'a.accepted_at', 'd.title']);

        return ['accepted' => app(StoreActivationGate::class)->commissionAccepted($organizationId, $ownerId), 'title' => $acceptance->title ?? 'Vendor Commission Terms — TEST/DEMO', 'version' => $acceptance === null ? null : (int) $acceptance->version,
            'accepted_at' => self::iso($acceptance?->accepted_at), 'rate_label' => (CommissionPolicyService::present(CommissionPolicyService::current())['rate_label'] ?? 'Not configured').' of completed, non-refunded materials value excluding VAT, billed monthly',
            'note' => 'Review versioned Commission Terms in Store Verification. Earlier transactions retain their saved rate. Commission is never deducted from Buyer payments.'];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function transactions(Request $request, array $filters): array
    {
        $organizationId = $this->access->owner($request)['organization_id'];
        $tab = $filters['tab'] ?? 'PAYMENTS';
        $page = max(1, min(1000, (int) ($filters['page'] ?? 1)));
        $query = $this->tabQuery($organizationId, $tab, $filters);
        $total = (clone $query)->count();
        $rows = $this->hydrate($organizationId, $tab, $query->offset(($page - 1) * self::PER_PAGE)->limit(self::PER_PAGE)->get());

        return ['items' => $rows->map(fn (object $row): array => $this->row($tab, $row))->all(),
            'meta' => ['tab' => $tab, 'page' => $page, 'per_page' => self::PER_PAGE, 'total' => $total, 'has_more' => $page * self::PER_PAGE < $total, 'environment' => 'TEST', 'demo' => true]];
    }

    /**
     * @param  array<string, mixed>  $filters
     *                                         Owner-only CSV export of one tab; every download is audited and carries the internal-report notice.
     */
    public function export(Request $request, string $tab, array $filters = []): StreamedResponse
    {
        $scope = $this->access->owner($request);
        if (! in_array($tab, self::TABS, true)) {
            throw new AuthenticationException('VALIDATION_FAILED', 'Choose a Transaction History tab to export.', 422);
        }
        $rows = $this->hydrate($scope['organization_id'], $tab, $this->tabQuery($scope['organization_id'], $tab, $filters)->limit(5000)->get())
            ->map(fn (object $row): array => $this->row($tab, $row))->all();
        $this->audit->account($request, 'FINANCE_EXPORT_DOWNLOADED', 'VENDOR_ORGANIZATION', $scope['organization_id'], after: ['tab' => $tab, 'rows' => count($rows)]);

        return response()->streamDownload(static function () use ($rows): void {
            $out = fopen('php://output', 'wb');
            fputcsv($out, ['Internal Operational Report - Not a Tax Invoice. TEST/DEMO figures; no BIR filing.']);
            if ($rows !== []) {
                fputcsv($out, array_keys($rows[0]));
                foreach ($rows as $row) {
                    fputcsv($out, array_map(static fn (mixed $value): string => is_scalar($value) || $value === null ? (string) $value : json_encode($value, JSON_THROW_ON_ERROR), $row));
                }
            }
            fclose($out);
        }, 'materyalph-'.strtolower($tab).'-test.csv', ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store']);
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed> FIN-11 Owner Earnings: separate figures, never a balance.
     */
    public function earnings(Request $request, array $filters = []): array
    {
        $organizationId = $this->access->owner($request)['organization_id'];
        $sources = $this->earningsSources($organizationId);
        $totals = [];
        foreach ($sources as $source) {
            $totals += self::sums(PortalDateRange::apply($source['query'](), DB::raw($source['column']), $filters), $source['sums']);
        }
        $statements = PortalDateRange::apply(DB::table('fee_statements')->where('vendor_organization_id', $organizationId)->whereIn('state', ['ISSUED', 'PARTIALLY_PAID']), 'issued_on', $filters, true);
        // Not a collection: cash still owed on orders already delivered or picked up, shown beside the recorded total so
        // an unrecorded handover is visible instead of silently missing. Same orders and dates as commercial sales.
        $unrecorded = self::sums(PortalDateRange::apply($this->physicalObligations($organizationId)->whereIn('b.order_state', self::HANDED_OVER)->where('b.released', false)->where('b.remaining_centavos', '>', 0),
            DB::raw('b.accepted_at'), $filters), ['unrecorded_centavos' => 'b.remaining_centavos', 'unrecorded_orders' => '1']);

        return [
            'demo' => true, 'environment' => 'TEST', 'notice' => 'Internal Operational Report — Not a Tax Invoice. Cash receipts do not equal taxable income; this does not replace your books or BIR returns.',
            'commercial_sales_centavos' => $totals['commercial_sales_centavos'], 'included_vat_centavos' => $totals['included_vat_centavos'],
            'online_collections_centavos' => $totals['online_collections_centavos'], 'buyer_processing_fees_centavos' => $totals['buyer_processing_fees_centavos'],
            'online_refunds_centavos' => $totals['online_refunds_centavos'],
            'physical_collections_centavos' => $totals['physical_collections_centavos'],
            'breakdown' => [
                'sales' => ['orders' => $totals['sales_order_count'], 'materials_before_discount_centavos' => $totals['sales_materials_gross_centavos'], 'vendor_discounts_centavos' => $totals['sales_vendor_discount_centavos'],
                    'materials_after_discount_centavos' => $totals['sales_materials_gross_centavos'] - $totals['sales_vendor_discount_centavos'], 'delivery_centavos' => $totals['sales_delivery_centavos'],
                    'refunds_centavos' => $totals['sales_refunds_centavos']],
                'online' => ['payments' => $totals['online_payment_count'], 'principal_paid_centavos' => $totals['online_principal_paid_centavos'],
                    'refunded_principal_centavos' => $totals['online_principal_paid_centavos'] - $totals['online_collections_centavos']],
                'physical' => ['records' => $totals['physical_record_count'], 'cash_on_delivery_centavos' => $totals['physical_cod_centavos'], 'in_store_centavos' => $totals['physical_in_store_centavos'],
                    'unrecorded_centavos' => $unrecorded['unrecorded_centavos'], 'unrecorded_orders' => $unrecorded['unrecorded_orders']],
            ],
            'products' => $this->earningsProducts($organizationId, $filters),
            'earned_commission_centavos' => $totals['earned_commission_centavos'], 'estimated_commission_centavos' => $totals['estimated_commission_centavos'],
            'unpaid_statements_centavos' => (int) $statements->sum('outstanding_centavos'),
            'trend' => $this->earningsTrend($organizationId, $sources, $filters),
        ];
    }

    /** Calendar-year collections use the same sources and date bases as the Finance overview, without a provider call.
     *
     * @return array<string, mixed>
     */
    public function monthlyEarnings(Request $request, ?int $year): array
    {
        $organizationId = $this->access->owner($request)['organization_id'];
        $currentYear = CarbonImmutable::now(self::TIMEZONE)->year;
        $year ??= $currentYear;
        $start = CarbonImmutable::create($year, 1, 1, 0, 0, 0, self::TIMEZONE);
        $buckets = [];
        $earliestYear = $currentYear;
        foreach ($this->earningsSources($organizationId) as $source) {
            $sums = array_intersect_key($source['sums'], array_flip(['online_collections_centavos', 'physical_collections_centavos', 'online_payment_count', 'physical_record_count']));
            if ($sums === []) {
                continue;
            }
            $query = $source['query']();
            $earliest = (clone $query)->min(DB::raw($source['column']));
            if ($earliest !== null) {
                $earliestYear = min($earliestYear, CarbonImmutable::parse((string) $earliest)->setTimezone(self::TIMEZONE)->year);
            }
            $query->where(DB::raw($source['column']), '>=', $start->utc())->where(DB::raw($source['column']), '<', $start->addYear()->utc());
            foreach (self::bucketSums($query, $source['column'], $sums, 'MONTH') as $month => $totals) {
                $buckets[$month] = ($buckets[$month] ?? []) + $totals;
            }
        }
        $months = [];
        for ($month = 1; $month <= 12; $month++) {
            $key = sprintf('%04d-%02d', $year, $month);
            $totals = $buckets[$key.'-01'] ?? [];
            $online = $totals['online_collections_centavos'] ?? 0;
            $physical = $totals['physical_collections_centavos'] ?? 0;
            $months[] = ['month' => $key, 'earnings_centavos' => $online + $physical,
                'online_collections_centavos' => $online, 'physical_collections_centavos' => $physical,
                'payment_count' => ($totals['online_payment_count'] ?? 0) + ($totals['physical_record_count'] ?? 0)];
        }

        return ['environment' => 'TEST', 'currency' => 'PHP', 'year' => $year, 'current_year' => $currentYear, 'earliest_year' => $earliestYear,
            'annual_earnings_centavos' => array_sum(array_column($months, 'earnings_centavos')), 'months' => $months];
    }

    /**
     * Every Earnings figure as one query, its date column and the sums it yields, so the totals, the chart buckets and
     * the previous-period comparison can never use different scopes or dates.
     *
     * @return list<array{query: \Closure(): Builder, column: string, sums: array<string, string>}>
     */
    private function earningsSources(string $organizationId): array
    {
        $orderIds = static fn (): Builder => DB::table('orders')->where('vendor_organization_id', $organizationId)->whereNotIn('order_state', self::UNCONFIRMED_OR_CLOSED_UNSOLD)->select('id');

        return [
            // The breakdown figures (materials, discounts, delivery, order count) share this scope, so they always add up to commercial sales.
            ['query' => fn (): Builder => $this->commercialSales($organizationId),
                'column' => SalesReporting::CONFIRMED_AT, 'sums' => ['commercial_sales_centavos' => SalesReporting::NET, 'included_vat_centavos' => 's.materials_vat_centavos',
                    'sales_materials_gross_centavos' => 's.materials_gross_centavos', 'sales_vendor_discount_centavos' => 's.vendor_discount_centavos',
                    'sales_delivery_centavos' => 's.delivery_centavos', 'sales_refunds_centavos' => SalesReporting::REFUNDS, 'sales_order_count' => '1']],
            ['query' => fn (): Builder => DB::table('payments as p')->leftJoinSub($this->paymentRefunds($organizationId), 'r', 'r.source_payment_id', '=', 'p.id')
                ->where('p.vendor_organization_id', $organizationId)->where('p.purpose', '<>', 'PLATFORM_FEE_PAYMENT')->where('p.state', 'PAID')->where('p.late_capture', false),
                'column' => 'p.paid_at', 'sums' => ['online_collections_centavos' => 'GREATEST(0, p.principal_centavos - COALESCE(r.principal_refunded_centavos, 0))',
                    'online_refunds_centavos' => 'LEAST(p.total_centavos, COALESCE(r.refunded_centavos, 0))',
                    'buyer_processing_fees_centavos' => 'GREATEST(0, p.processing_fee_centavos - COALESCE(r.fees_refunded_centavos, 0))',
                    'online_principal_paid_centavos' => 'p.principal_centavos', 'online_payment_count' => '1']],
            ['query' => static fn (): Builder => DB::table('physical_payment_records')->whereIn('order_id', $orderIds())->where('record_kind', 'COLLECTION'),
                'column' => 'recorded_at', 'sums' => ['physical_collections_centavos' => 'amount_centavos',
                    'physical_in_store_centavos' => "CASE WHEN method = 'IN_STORE' THEN amount_centavos ELSE 0 END",
                    'physical_cod_centavos' => "CASE WHEN method = 'IN_STORE' THEN 0 ELSE amount_centavos END", 'physical_record_count' => '1']],
            ['query' => static fn (): Builder => CommissionService::movements($organizationId),
                'column' => 'occurred_at', 'sums' => ['earned_commission_centavos' => 'amount_centavos']],
            ['query' => static fn (): Builder => DB::table('fee_assessments')->where('vendor_organization_id', $organizationId)->where('state', 'ESTIMATED'),
                'column' => 'created_at', 'sums' => ['estimated_commission_centavos' => 'earned_target_centavos']],
        ];
    }

    /**
     * Net sales use the same first-confirmation date and successful refund deductions as both dashboards.
     * Snapshot components describe the sale before refunds; the explicit refund row reconciles them to net sales.
     * Cancelled and fully refunded orders contribute zero and need no product rows.
     */
    private function commercialSales(string $organizationId): Builder
    {
        return SalesReporting::sales($organizationId);
    }

    /**
     * Sales value per product for the same orders and dates as commercial sales: each product's share of the latest
     * snapshot's line amounts (after vendor discount, VAT included). For this report only, each order's delivery fee
     * is split by product value with exact centavo allocation. Saved prices, snapshots and Earnings are unchanged.
     * Largest product value first; a bounded list, never the whole catalog.
     *
     * @param  array<string, mixed>  $filters
     * @return array{items: list<array<string, mixed>>, total: int, truncated: bool}
     */
    private function earningsProducts(string $organizationId, array $filters): array
    {
        $listing = SalesReporting::LISTING_ID;
        $query = PortalDateRange::apply(SalesReporting::productLines($organizationId), DB::raw(SalesReporting::CONFIRMED_AT), $filters)->groupByRaw($listing);
        $total = (int) DB::query()->fromSub((clone $query)->selectRaw($listing.' AS listing_id'), 'products')->count();
        $rows = $query->selectRaw($listing.' AS listing_id, MAX(vl.display_name) AS name, MAX(c.name) AS category, MAX(vl.vendor_sku) AS sku, COUNT(DISTINCT o.id) AS orders,
            COALESCE(SUM(fl.ordinary_payable_centavos), 0) AS value_centavos, COALESCE(SUM(fl.vat_centavos), 0) AS vat_centavos')
            ->orderByRaw('COALESCE(SUM(fl.ordinary_payable_centavos), 0) DESC')->orderByRaw('MAX(vl.display_name)')->limit(self::EARNINGS_PRODUCT_LIMIT)->get();

        $delivery = $this->productDeliveryShares($organizationId, $filters, $rows->map(static fn (object $row): string => $row->listing_id ?? 'unlisted')->all());

        return ['total' => $total, 'truncated' => $total > self::EARNINGS_PRODUCT_LIMIT,
            'items' => $rows->map(static fn (object $row): array => ['listing_id' => $row->listing_id === null ? null : (string) $row->listing_id, 'name' => $row->name === null ? 'Unlisted material' : (string) $row->name,
                'category' => $row->category === null ? 'Uncategorized' : (string) $row->category, 'sku' => $row->sku === null ? null : (string) $row->sku, 'orders' => (int) $row->orders,
                'value_centavos' => (int) $row->value_centavos, 'vat_centavos' => (int) $row->vat_centavos,
                'delivery_centavos' => $delivery[$row->listing_id ?? 'unlisted'], 'total_centavos' => (int) $row->value_centavos + $delivery[$row->listing_id ?? 'unlisted']])->all()];
    }

    /**
     * Allocate across every product in each order before retaining the displayed products, so truncation cannot
     * change a share. Group variants of one listing first; stream one order at a time in stable listing-ID order.
     * Fully discounted orders use equal product weights when there is no positive sales value to divide by.
     *
     * @param  array<string, mixed>  $filters
     * @param  list<string>  $listingIds
     * @return array<string, int>
     */
    private function productDeliveryShares(string $organizationId, array $filters, array $listingIds): array
    {
        $shares = array_fill_keys($listingIds, 0);
        if ($listingIds === []) {
            return $shares;
        }
        $listing = SalesReporting::LISTING_ID;
        $rows = PortalDateRange::apply(SalesReporting::productLines($organizationId), DB::raw(SalesReporting::CONFIRMED_AT), $filters)
            ->where('s.delivery_centavos', '>', 0)->groupByRaw('s.id, s.delivery_centavos, '.$listing)
            ->selectRaw('s.id AS snapshot_id, s.delivery_centavos, '.$listing.' AS listing_id, SUM(fl.ordinary_payable_centavos) AS value_centavos')
            ->orderBy('s.id')->orderByRaw($listing.' ASC NULLS LAST')->cursor();
        $snapshotId = null;
        $delivery = 0;
        $weights = [];
        foreach ($rows as $row) {
            if ($snapshotId !== $row->snapshot_id) {
                self::addProductDeliveryShares($shares, $weights, $delivery);
                $weights = [];
                $snapshotId = $row->snapshot_id;
                $delivery = (int) $row->delivery_centavos;
            }
            $weights[$row->listing_id ?? 'unlisted'] = (int) $row->value_centavos;
        }
        self::addProductDeliveryShares($shares, $weights, $delivery);

        return $shares;
    }

    /**
     * @param  array<string, int>  $shares
     * @param  array<string, int>  $weights
     */
    private static function addProductDeliveryShares(array &$shares, array $weights, int $delivery): void
    {
        if ($weights === []) {
            return;
        }
        $allocated = Money::allocate($delivery, array_sum($weights) > 0 ? $weights : array_fill_keys(array_keys($weights), 1));
        foreach ($allocated as $id => $amount) {
            if (array_key_exists($id, $shares)) {
                $shares[$id] += $amount;
            }
        }
    }

    /**
     * One aggregate per original payment prevents multiple refund instructions from duplicating a collection.
     * Only confirmed refunds reduce collections; pending and failed instructions remain separate statuses.
     * Older technical-compensation instructions have no split, so recover it from the original payment fee.
     */
    private function paymentRefunds(string $organizationId): Builder
    {
        return RefundService::paymentTotals($organizationId);
    }

    /**
     * The same figures bucketed by Asia/Manila day (by calendar month past 92 days) over the filtered period, which ends
     * today at the latest and starts at the store's first order when no start date is chosen, plus the totals of the
     * equal-length period just before it. Records only; no forecast, ratio or derived income figure.
     *
     * @param  list<array{query: \Closure(): Builder, column: string, sums: array<string, string>}>  $sources
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    private function earningsTrend(string $organizationId, array $sources, array $filters): array
    {
        $today = CarbonImmutable::now(self::TIMEZONE)->startOfDay();
        $end = isset($filters['to']) ? CarbonImmutable::parse((string) $filters['to'], self::TIMEZONE)->startOfDay() : $today;
        $end = $end->greaterThan($today) ? $today : $end;
        $earliest = DB::table('orders')->where('vendor_organization_id', $organizationId)->min('created_at');
        $start = isset($filters['from']) ? CarbonImmutable::parse((string) $filters['from'], self::TIMEZONE)->startOfDay()
            : ($earliest === null ? $end : CarbonImmutable::parse((string) $earliest)->setTimezone(self::TIMEZONE)->startOfDay());
        $start = $start->greaterThan($end) && ! isset($filters['from']) ? $end : $start;
        $days = $start->greaterThan($end) ? 0 : (int) $start->diffInDays($end) + 1;
        $granularity = $days > self::TREND_DAILY_MAX_DAYS ? 'MONTH' : 'DAY';
        $trend = ['granularity' => $granularity, 'timezone' => self::TIMEZONE, 'from' => $start->toDateString(), 'to' => $end->toDateString(), 'days' => $days, 'points' => [], 'previous' => null];
        if ($days === 0) {
            return $trend;
        }

        $window = ['from' => $start->toDateString(), 'to' => $end->toDateString()];
        $byBucket = [];
        foreach ($sources as $source) {
            foreach (self::bucketSums(PortalDateRange::apply($source['query'](), DB::raw($source['column']), $window), $source['column'], $source['sums'], $granularity) as $bucket => $sums) {
                $byBucket[$bucket] = ($byBucket[$bucket] ?? []) + $sums;
            }
        }
        $zero = array_fill_keys(self::TREND_FIGURES, 0);
        $current = $zero;
        $monthly = $granularity === 'MONTH';
        for ($cursor = $monthly ? $start->startOfMonth() : $start; $cursor->lessThanOrEqualTo($end); $cursor = $monthly ? $cursor->addMonth() : $cursor->addDay()) {
            $point = array_intersect_key(($byBucket[$cursor->toDateString()] ?? []) + $zero, $zero);
            foreach (self::TREND_FIGURES as $figure) {
                $current[$figure] += $point[$figure];
            }
            $trend['points'][] = ['date' => $cursor->toDateString()] + $point;
        }

        $previousEnd = $start->subDay();
        $previousStart = $start->subDays($days);
        $previous = [];
        foreach ($sources as $source) {
            $previous += self::sums(PortalDateRange::apply($source['query'](), DB::raw($source['column']), ['from' => $previousStart->toDateString(), 'to' => $previousEnd->toDateString()]), $source['sums']);
        }
        $previous = array_intersect_key($previous, $zero);
        $trend['previous'] = ['from' => $previousStart->toDateString(), 'to' => $previousEnd->toDateString(), 'totals' => $previous,
            'change_percent' => array_combine(self::TREND_FIGURES, array_map(static fn (string $figure): ?float => $previous[$figure] === 0 ? null
                : round(($current[$figure] - $previous[$figure]) / abs($previous[$figure]) * 100, 1), self::TREND_FIGURES))];

        return $trend;
    }

    /**
     * @param  array<string, string>  $sums  figure => SQL expression
     * @return array<string, int>
     */
    public static function sums(Builder $query, array $sums): array
    {
        $row = $query->selectRaw(implode(', ', array_map(static fn (string $figure, string $expression): string => "COALESCE(SUM({$expression}), 0) AS {$figure}", array_keys($sums), $sums)))->first();

        return array_map(static fn (string $figure): int => (int) ($row->{$figure} ?? 0), array_combine(array_keys($sums), array_keys($sums)));
    }

    /**
     * @param  array<string, string>  $sums  figure => SQL expression
     * @return array<string, array<string, int>> bucket start date => figure => centavos
     */
    public static function bucketSums(Builder $query, string $column, array $sums, string $granularity): array
    {
        $local = "(({$column}) AT TIME ZONE '".self::TIMEZONE."')";
        $bucket = $granularity === 'MONTH' ? "date_trunc('month', {$local})::date" : "{$local}::date";
        $select = ["{$bucket} AS bucket", ...array_map(static fn (string $figure, string $expression): string => "COALESCE(SUM({$expression}), 0) AS {$figure}", array_keys($sums), $sums)];
        $out = [];
        foreach ($query->whereNotNull(DB::raw($column))->selectRaw(implode(', ', $select))->groupByRaw($bucket)->get() as $row) {
            $out[(string) $row->bucket] = array_map(static fn (string $figure): int => (int) $row->{$figure}, array_combine(array_keys($sums), array_keys($sums)));
        }

        return $out;
    }

    /** @return array<string, mixed> */
    public function statement(Request $request, string $statementId): array
    {
        $organizationId = $this->access->owner($request)['organization_id'];
        $statement = DB::table('fee_statements')->where('id', $statementId)->where('vendor_organization_id', $organizationId)->whereNot('state', 'DRAFT')->first();
        if ($statement === null) {
            throw new AuthenticationException('STATEMENT_NOT_FOUND', 'This statement is unavailable.', 404);
        }
        $payable = in_array($statement->state, ['ISSUED', 'PARTIALLY_PAID'], true) && (int) $statement->outstanding_centavos > 0
            && CommissionBillingCalendar::isClosed((string) $statement->period_end);

        return self::statementView($statement) + [
            'tax_breakdown' => CommissionStatementTax::forStatement($statement),
            'lines' => DB::table('fee_statement_lines as l')->leftJoin('fee_assessments as f', 'f.id', '=', 'l.fee_assessment_id')->leftJoin('orders as o', 'o.id', '=', 'f.order_id')
                ->where('l.fee_statement_id', $statementId)->orderBy('l.created_at')->get(['l.line_type', 'l.amount_centavos', 'l.description', 'o.reference', 'f.commission_basis_centavos', 'f.commission_basis_points'])
                ->map(static fn (object $line): array => ['type' => (string) $line->line_type, 'amount_centavos' => (int) $line->amount_centavos, 'description' => (string) $line->description,
                    'order_reference' => $line->reference, 'basis_centavos' => $line->commission_basis_centavos === null ? null : (int) $line->commission_basis_centavos,
                    'commission_basis_points' => $line->commission_basis_points === null ? null : (int) $line->commission_basis_points])->all(),
            'payments' => DB::table('payments')->where('fee_statement_id', $statementId)->orderByDesc('created_at')->get()->map(fn (object $payment): array => $this->presenter->attempt($payment, true))->all(),
            'payable' => $payable,
            'channels' => $payable ? $this->channels->options((int) $statement->outstanding_centavos, 'PLATFORM') : [],
        ];
    }

    /** @return array<string, mixed> */
    public static function statementView(object $statement): array
    {
        $overdue = in_array($statement->state, ['ISSUED', 'PARTIALLY_PAID'], true) && (int) $statement->outstanding_centavos > 0 && $statement->due_on < now('Asia/Manila')->toDateString();

        return ['id' => (string) $statement->id, 'reference' => (string) $statement->statement_reference, 'state' => (string) $statement->state, 'overdue' => $overdue,
            'period_start' => (string) $statement->period_start, 'period_end' => (string) $statement->period_end, 'issued_on' => (string) $statement->issued_on, 'due_on' => (string) $statement->due_on,
            'charges_centavos' => (int) $statement->charges_centavos, 'credits_centavos' => (int) $statement->credits_centavos, 'paid_centavos' => (int) $statement->paid_centavos,
            'outstanding_centavos' => (int) $statement->outstanding_centavos, 'disputed_held_centavos' => (int) $statement->disputed_held_centavos, 'lock_version' => (int) $statement->lock_version,
            'sample_notice' => 'SAMPLE statement — not an official invoice. TEST/DEMO billing.'];
    }

    /** @param array<string, mixed> $filters */
    private function tabQuery(string $organizationId, string $tab, array $filters = []): Builder
    {
        $query = match ($tab) {
            'PAYMENTS' => $this->paymentIndex($organizationId, isset($filters['status']) ? (string) $filters['status'] : null),
            'PHYSICAL' => DB::table('physical_payment_records as r')->join('orders as o', 'o.id', '=', 'r.order_id')->where('o.vendor_organization_id', $organizationId)->orderByDesc('r.recorded_at')
                ->select(['r.*', 'o.reference as order_reference']),
            'STATEMENTS' => DB::table('fee_statements')->where('vendor_organization_id', $organizationId)->whereNot('state', 'DRAFT')->orderByDesc('period_start')->orderByDesc('id'),
            'REFUNDS' => DB::table('refunds as f')->leftJoin('orders as o', 'o.id', '=', 'f.order_id')->where(fn ($q) => $q->where('o.vendor_organization_id', $organizationId)
                ->orWhereIn('f.fee_statement_id', DB::table('fee_statements')->where('vendor_organization_id', $organizationId)->select('id')))->orderByDesc('f.created_at')->select(['f.*', 'o.reference as order_reference']),
            default => throw new AuthenticationException('VALIDATION_FAILED', 'Unknown Transaction History tab.', 422),
        };
        [$column, $calendarDate] = match ($tab) {
            'PAYMENTS' => ['x.at', false],
            'PHYSICAL' => ['r.recorded_at', false],
            'STATEMENTS' => ['issued_on', true],
            'REFUNDS' => ['f.created_at', false],
        };
        if ($tab === 'STATEMENTS' && isset($filters['statement_state'])) {
            $query->where('state', $filters['statement_state'] === 'PAID' ? '=' : '<>', 'PAID');
        }

        return PortalDateRange::apply($query, $column, $filters, $calendarDate);
    }

    /**
     * Payments lists online payment attempts and Cash on Delivery / In-Store obligations together: one index row per
     * payment or obligation (kind, id, date), filtered and paged here, then hydrated a page at a time. Online rows are
     * dated by verification (creation until verified); a physical row by its latest recorded cash, else its opening.
     */
    private function paymentIndex(string $organizationId, ?string $status): Builder
    {
        $online = DB::table('payments as p')->leftJoinSub($this->paymentRefunds($organizationId), 'r', 'r.source_payment_id', '=', 'p.id')
            ->where('p.vendor_organization_id', $organizationId)->where('p.purpose', '<>', 'PLATFORM_FEE_PAYMENT')
            ->selectRaw("'ONLINE' AS row_kind, p.id AS row_id, COALESCE(p.paid_at, p.created_at) AS at");
        $physical = $this->physicalObligations($organizationId)->selectRaw("'PHYSICAL' AS row_kind, b.opened_id AS row_id, COALESCE(b.last_collected_at, b.opened_at) AS at");
        if ($status !== null) {
            $isPhysical = in_array($status, self::PHYSICAL_PAYMENT_STATUSES, true);
            $isPhysical ? $online->whereRaw('false') : $this->applyPaymentStatus($online, $status);
            $isPhysical ? $physical->whereRaw(self::PHYSICAL_STATUS.' = ?', [$status]) : $physical->whereRaw('false');
        }

        return DB::query()->fromSub($online->unionAll($physical), 'x')->orderByDesc('x.at')->orderByDesc('x.row_id');
    }

    /**
     * One row per Cash on Delivery / In-Store obligation (alias b): what was owed at opening, what remains, cash the
     * Vendor recorded, verified online balance credits, confirmed cash reimbursements and whether cancellation released
     * it. The remaining amount is the lowest remaining of the order's append-only records.
     */
    private function physicalObligations(string $organizationId): Builder
    {
        $reimbursed = DB::table('physical_reimbursements as m')->join('physical_payment_records as c', 'c.id', '=', 'm.physical_payment_record_id')
            ->where('m.state', 'REIMBURSEMENT_CONFIRMED')->groupBy('c.order_id')->selectRaw('c.order_id, SUM(m.amount_centavos) AS reimbursed_centavos');
        $obligations = DB::table('physical_payment_records as r')->join('orders as o', 'o.id', '=', 'r.order_id')->where('o.vendor_organization_id', $organizationId)
            ->groupBy('r.order_id', 'o.reference', 'o.order_state', 'o.payment_method', 'o.accepted_at')
            ->havingRaw("COUNT(*) FILTER (WHERE r.record_kind = 'OBLIGATION_OPENED') = 1")
            ->selectRaw("r.order_id, o.reference AS order_reference, o.order_state, o.payment_method, o.accepted_at,
                (ARRAY_AGG(r.id) FILTER (WHERE r.record_kind = 'OBLIGATION_OPENED'))[1] AS opened_id,
                MAX(r.obligation_before_centavos) FILTER (WHERE r.record_kind = 'OBLIGATION_OPENED') AS obligation_centavos,
                MIN(r.recorded_at) FILTER (WHERE r.record_kind = 'OBLIGATION_OPENED') AS opened_at,
                CASE WHEN BOOL_OR(r.record_kind = 'CANCELLATION_RELEASE') THEN 0 ELSE MIN(r.remaining_obligation_centavos) END AS remaining_centavos,
                COALESCE(SUM(r.amount_centavos) FILTER (WHERE r.record_kind = 'COLLECTION'), 0) AS cash_collected_centavos,
                COALESCE(SUM(r.amount_centavos) FILTER (WHERE r.record_kind = 'ONLINE_BALANCE_CREDIT'), 0) AS online_credited_centavos,
                MAX(r.recorded_at) FILTER (WHERE r.record_kind = 'COLLECTION') AS last_collected_at,
                BOOL_OR(r.record_kind = 'CANCELLATION_RELEASE') AS released");

        return DB::query()->fromSub($obligations, 'b')->leftJoinSub($reimbursed, 'm', 'm.order_id', '=', 'b.order_id');
    }

    /**
     * Hydrates one Payments page and its recorded merchant assessments in three scoped queries. Linked assessments
     * stay on their payment row; historical assessments without a payment retain a standalone row. Other tabs already
     * select full rows.
     *
     * @param  Collection<int, \stdClass>  $rows
     * @return Collection<int, \stdClass>
     */
    private function hydrate(string $organizationId, string $tab, Collection $rows): Collection
    {
        if ($tab !== 'PAYMENTS' || $rows->isEmpty()) {
            return $rows;
        }
        $ids = static fn (string $kind): array => $rows->where('row_kind', $kind)->pluck('row_id')->map(static fn (mixed $id): string => (string) $id)->all();
        $online = DB::table('payments as p')->leftJoin('orders as o', 'o.id', '=', 'p.order_id')->leftJoinSub($this->paymentRefunds($organizationId), 'r', 'r.source_payment_id', '=', 'p.id')
            ->where('p.vendor_organization_id', $organizationId)->whereIn('p.id', $ids('ONLINE'))
            ->get(['p.*', 'o.reference as order_reference', 'r.refunded_centavos', 'r.principal_refunded_centavos', 'r.pending_count', 'r.failed_count'])->keyBy(static fn (object $row): string => (string) $row->id);
        $physical = $this->physicalObligations($organizationId)->whereIn('b.opened_id', $ids('PHYSICAL'))
            ->get(['b.*', 'm.reimbursed_centavos', DB::raw(self::PHYSICAL_STATUS.' AS physical_status')])->keyBy(static fn (object $row): string => (string) $row->opened_id);

        return $rows->map(static function (object $row) use ($online, $physical): ?object {
            $full = match ($row->row_kind) {
                'ONLINE' => $online->get((string) $row->row_id),
                'PHYSICAL' => $physical->get((string) $row->row_id),
                default => null,
            };
            if ($full !== null) {
                $full->row_kind = $row->row_kind;
                $full->at = $row->at;
            }

            return $full;
        })->filter()->values();
    }

    /**
     * Mirrors PaymentPresenter::attempt() and the refund_state derivation in row(), so a filtered list never disagrees
     * with the badge on the row. Refund outcomes are evaluated in the same order: refunded, pending, partial, failed.
     */
    private function applyPaymentStatus(Builder $query, string $status): void
    {
        $refunded = 'COALESCE(r.refunded_centavos, 0)';
        $pending = 'COALESCE(r.pending_count, 0)';
        $failed = 'COALESCE(r.failed_count, 0)';
        $paid = "p.state = 'PAID' AND NOT COALESCE(p.late_capture, false)";
        $condition = match ($status) {
            'PAID' => "$paid AND $refunded < p.total_centavos AND $pending = 0 AND $refunded = 0 AND $failed = 0",
            'PAID_REFUNDED' => "$paid AND $refunded >= p.total_centavos",
            'PAID_REFUND_PENDING' => "$paid AND $refunded < p.total_centavos AND $pending > 0",
            'PAID_PARTIALLY_REFUNDED' => "$paid AND $refunded < p.total_centavos AND $pending = 0 AND $refunded > 0",
            'PAID_REFUND_FAILED' => "$paid AND $refunded < p.total_centavos AND $pending = 0 AND $refunded = 0 AND $failed > 0",
            'LATE_CAPTURE' => "p.state = 'PAID' AND COALESCE(p.late_capture, false)",
            'FAILED' => "p.state = 'FAILED'",
            'EXPIRED' => "p.state IN ('EXPIRED', 'CANCELLED')",
            'PENDING' => "p.state NOT IN ('PAID', 'FAILED', 'EXPIRED', 'CANCELLED')",
            default => throw new AuthenticationException('VALIDATION_FAILED', 'Unknown payment status.', 422),
        };
        $query->whereRaw($condition);
    }

    /** @param array<string, mixed> $payment
     * @return array<string, mixed> One column order for mixed Payments JSON, CSV and PDF rows. */
    private static function paymentRow(array $payment): array
    {
        $columns = ['id', 'kind', 'order_id', 'reference', 'purpose', 'status', 'refund_state', 'refunded_centavos', 'net_collected_centavos', 'gross_centavos', 'principal_centavos',
            'buyer_processing_fee_centavos', 'collected_centavos', 'online_credited_centavos',
            'remaining_centavos', 'channel', 'environment', 'evidence_origin', 'at'];

        return array_replace(array_fill_keys($columns, null), $payment);
    }

    /** @return array<string, mixed> */
    private function row(string $tab, object $row): array
    {
        if ($tab === 'PAYMENTS' && $row->row_kind === 'PHYSICAL') {
            $reimbursed = (int) ($row->reimbursed_centavos ?? 0);

            // Cash owed directly to the Vendor: gross is the obligation, no Buyer fee, the cash recorded so far, and cash
            // reimbursements as refunds. A verified online balance credit closes the obligation but is its own online row.
            return self::paymentRow(['id' => (string) $row->opened_id, 'kind' => 'PHYSICAL', 'order_id' => (string) $row->order_id, 'reference' => (string) $row->order_reference,
                'purpose' => $row->payment_method === 'IN_STORE' ? 'IN_STORE_PAYMENT' : 'CASH_ON_DELIVERY', 'status' => (string) $row->physical_status,
                'refund_state' => $reimbursed === 0 ? 'NOT_REQUESTED' : ($reimbursed >= (int) $row->cash_collected_centavos ? 'REFUNDED' : 'PARTIALLY_REFUNDED'),
                'refunded_centavos' => $reimbursed, 'net_collected_centavos' => max(0, (int) $row->cash_collected_centavos - $reimbursed),
                'gross_centavos' => (int) $row->obligation_centavos, 'principal_centavos' => (int) $row->obligation_centavos, 'buyer_processing_fee_centavos' => 0,
                'collected_centavos' => (int) $row->cash_collected_centavos, 'online_credited_centavos' => (int) $row->online_credited_centavos, 'remaining_centavos' => (int) $row->remaining_centavos,
                'channel' => (string) $row->payment_method, 'environment' => 'TEST', 'evidence_origin' => 'VENDOR_RECORD', 'at' => self::iso($row->at)]);
        }

        return match ($tab) {
            'PAYMENTS' => self::paymentRow(['id' => (string) $row->id, 'kind' => 'ONLINE', 'order_id' => $row->order_id === null ? null : (string) $row->order_id, 'reference' => (string) ($row->order_reference ?? ''), 'purpose' => (string) $row->purpose, 'status' => $this->presenter->attempt($row, false)['status'],
                'refund_state' => match (true) {
                    (int) ($row->refunded_centavos ?? 0) >= (int) $row->total_centavos => 'REFUNDED',
                    (int) ($row->pending_count ?? 0) > 0 => 'REFUND_PENDING',
                    (int) ($row->refunded_centavos ?? 0) > 0 => 'PARTIALLY_REFUNDED',
                    (int) ($row->failed_count ?? 0) > 0 => 'REFUND_FAILED',
                    default => 'NOT_REQUESTED',
                },
                'refunded_centavos' => min((int) $row->principal_centavos, (int) ($row->principal_refunded_centavos ?? 0)),
                'net_collected_centavos' => $row->state === 'PAID' ? max(0, (int) $row->principal_centavos - (int) ($row->principal_refunded_centavos ?? 0)) : 0,
                'gross_centavos' => (int) $row->principal_centavos, 'principal_centavos' => (int) $row->principal_centavos, 'buyer_processing_fee_centavos' => (int) $row->processing_fee_centavos,
                'collected_centavos' => $row->state === 'PAID' ? (int) $row->principal_centavos : 0, 'remaining_centavos' => 0,
                'channel' => $row->channel_code, 'environment' => (string) $row->environment, 'evidence_origin' => (string) $row->evidence_origin, 'at' => self::iso($row->paid_at ?? $row->created_at)]),
            'PHYSICAL' => ['id' => (string) $row->id, 'reference' => (string) $row->order_reference, 'kind' => (string) $row->record_kind, 'method' => (string) $row->method,
                'amount_centavos' => (int) $row->amount_centavos, 'remaining_centavos' => (int) $row->remaining_obligation_centavos, 'state' => (string) $row->state,
                'evidence_origin' => $row->record_kind === 'ONLINE_BALANCE_CREDIT' ? 'VERIFIED_ONLINE_PAYMENT' : 'VENDOR_RECORD', 'buyer_acknowledged' => $row->buyer_acknowledged_at !== null, 'at' => self::iso($row->recorded_at)],
            'STATEMENTS' => self::statementView($row),
            'REFUNDS' => ['id' => (string) $row->id, 'order_id' => $row->order_id === null ? null : (string) $row->order_id, 'reference' => (string) ($row->order_reference ?? ''), 'trigger' => (string) $row->trigger, 'target_type' => (string) $row->target_type,
                'amount_centavos' => (int) $row->amount_centavos, 'state' => (string) $row->state, 'evidence_origin' => $row->evidence_origin, 'at' => self::iso($row->created_at)],
            default => throw new AuthenticationException('VALIDATION_FAILED', 'Unknown Transaction History tab.', 422),
        };
    }

    private static function iso(mixed $value): ?string
    {
        return $value === null ? null : CarbonImmutable::parse((string) $value)->toIso8601String();
    }
}
