<?php

declare(strict_types=1);

namespace App\Domain\Orders;

use App\Domain\Catalog\QuantityPolicy;
use App\Domain\Disputes\DisputeFilingService;
use App\Domain\Disputes\DisputeRules;
use App\Domain\Finance\FinancialCalculator;
use App\Domain\Fulfillment\DeliveryBuyerContact;
use App\Domain\Fulfillment\FulfillmentView;
use App\Domain\Inventory\InventoryAccess;
use App\Domain\Inventory\StockAvailability;
use App\Domain\Messaging\ConversationService;
use App\Domain\Messaging\FulfillmentThreadService;
use App\Domain\Payments\PayableAmounts;
use App\Domain\Payments\PaymentPresenter;
use App\Domain\Payments\PhysicalPaymentService;
use App\Domain\Procurement\ListingPublicFacts;
use App\Domain\Projects\ProjectArchives;
use App\Domain\Projects\ProjectBudget;
use App\Domain\Vendors\DeliveryVehicleProfile;
use App\Support\PortalDateRange;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

/**
 * Read models for the Buyer order hub and the Vendor order workspace. Order, payment, fulfillment, refund and
 * dispute are always separate fields. Amounts come from the current commercial version; payment amounts from
 * the FIN-02 matrix, with the processing fee pending until a payment channel exists. Order map points are only
 * projected for authorized Vendor detail viewers, never lists or analytics. Exact inventory (outside authorized
 * Vendor roles), private files and commission never appear.
 */
final class OrderQueries
{
    public const PER_PAGE = 20;

    /** Profile history includes actual cancellations and verified full or partial refunds. */
    public const BUYER_HISTORY_GROUP = 'CANCELLED_REFUNDED';

    /** Buyer My Orders status chips (approved by the project owner on 2026-10-10; Confirmation split out on 2026-10-14). */
    public const BUYER_GROUPS = [
        'CONFIRMATION' => [OrderStates::AWAITING_VENDOR_CONFIRMATION, OrderStates::AWAITING_BUYER_APPROVAL, OrderStates::AWAITING_NRPC_ACCEPTANCE, OrderStates::AWAITING_PAYMENT],
        'PROCESSING' => [OrderStates::CONFIRMED, OrderStates::PROCESSING, OrderStates::CANCELLATION_REQUESTED],
        'TO_SHIP' => [OrderStates::OUT_FOR_DELIVERY],
        'TO_RECEIVE' => [OrderStates::READY_FOR_PICKUP, ...OrderStates::AWAITING_RECEIPT],
        'COMPLETED' => [OrderStates::COMPLETED],
        'CANCELLED' => OrderStates::CLOSED_BEFORE_FULFILLMENT,
        'DISPUTED' => ['DISPUTED'],
    ];

    public const PROCUREMENT_TYPES = ['ITEM_BASED', 'PROJECT_BASED'];

    /** Buyer-facing wording for a closed order's reason code; unknown codes fall back to their words. */
    private const CLOSURE_REASONS = [
        'STOCK_UNAVAILABLE' => 'Item out of stock', 'STOCK_FAILURE' => 'Item out of stock',
        'OPERATIONAL_INABILITY' => 'The store could not fulfill this order', 'DELIVERY_INABILITY' => 'The store could not deliver to your site',
        'COMPLIANCE_RESTRICTION' => 'A product compliance restriction applies', 'ACCOUNT_RESTRICTION' => 'The store account is restricted',
        'BUYER_AGREEMENT' => 'Cancelled by agreement with you', 'VENDOR_AGREEMENT' => 'Cancelled by agreement with the store',
        'CHANGE_OF_REQUIREMENT' => 'Your requirements changed', 'DUPLICATE_ORDER' => 'Duplicate order', 'BUDGET_CHANGE' => 'Budget changed',
        'PROJECT_DELAY' => 'Project delayed', 'SCHEDULE_CONFLICT' => 'Schedule conflict', 'OTHER' => 'Other reason',
        'BUYER_WITHDRAWAL' => 'You withdrew the request', 'BUYER_CANCELLATION' => 'You cancelled the order', 'VENDOR_CANCELLATION' => 'Cancelled by the store',
        'VENDOR_RESPONSE_TIMEOUT' => 'The store did not respond in time', 'BUYER_RESPONSE_TIMEOUT' => 'The confirmed version was not accepted in time',
        'PAYMENT_WINDOW_EXPIRED' => 'Payment was not completed in time', 'DISPUTE_FULL_REFUND' => 'A case awarded a full refund',
    ];

    /** Vendor workspace status filters. */
    public const VENDOR_GROUPS = [
        'NEW' => [OrderStates::AWAITING_VENDOR_CONFIRMATION],
        'WAITING_ON_BUYER' => [OrderStates::AWAITING_BUYER_APPROVAL, OrderStates::AWAITING_NRPC_ACCEPTANCE],
        'AWAITING_PAYMENT' => [OrderStates::AWAITING_PAYMENT],
        'CONFIRMED' => [OrderStates::CONFIRMED, 'PROCESSING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'PICKED_UP', 'CANCELLATION_REQUESTED', 'DISPUTED'],
        'CLOSED' => [OrderStates::COMPLETED, OrderStates::DECLINED, OrderStates::EXPIRED, OrderStates::CANCELLED],
    ];

    public function __construct(
        private readonly OrderAccess $access,
        private readonly OrderExpiryService $expiry,
        private readonly NrpcTerms $terms,
    ) {}

    /**
     * @param  array{group?: string, procurement_type?: string, page?: int}  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function buyerList(Request $request, array $filters): array
    {
        $buyerId = $this->access->buyerProfileId($request);
        $userId = (int) $request->user()->id;
        $this->expiry->expireDueFor('buyer_profile_id', $buyerId);
        $type = $filters['procurement_type'] ?? null;
        $scoped = static fn (Builder $query, string $column): Builder => $type === null ? $query : $query->where($column, $type);
        $query = $scoped(DB::table('orders as o')->where('o.buyer_profile_id', $buyerId), 'o.procurement_type');
        $group = $filters['group'] ?? 'ALL';
        if ($group === self::BUYER_HISTORY_GROUP) {
            $query->where(static fn (Builder $history): Builder => $history->where('o.order_state', OrderStates::CANCELLED)
                ->orWhereIn('o.refund_state', ['PARTIALLY_REFUNDED', 'REFUNDED']));
        } elseif ($group !== 'ALL') {
            $query->whereIn('o.order_state', self::BUYER_GROUPS[$group]);
        }

        return $this->page($query, (int) ($filters['page'] ?? 1), fn (object $order): array => $this->summary($order) + ['next_action' => $this->buyerNextAction($order),
            'payment_retryable' => $order->order_state === OrderStates::AWAITING_PAYMENT && in_array(DB::table('payments')->where('order_id', $order->id)->orderByDesc('created_at')->orderByDesc('id')->value('state'), ['FAILED', 'EXPIRED'], true)]
            + $this->buyerCard($order, $userId), ['group' => $group, 'procurement_type' => $type,
                'counts' => $this->counts($scoped(DB::table('orders')->where('buyer_profile_id', $buyerId), 'procurement_type'), self::BUYER_GROUPS),
                'active_counts' => $this->buyerActiveCounts($buyerId)]);
    }

    /**
     * Active Item and Project totals cover every page and status chip, scoped to the authenticated Buyer.
     *
     * @return array<string, int>
     */
    private function buyerActiveCounts(string $buyerId): array
    {
        $rows = DB::table('orders')->where('buyer_profile_id', $buyerId)
            ->whereNotIn('order_state', [...OrderStates::CLOSED_BEFORE_FULFILLMENT, OrderStates::COMPLETED])
            ->groupBy('procurement_type')->selectRaw('procurement_type, count(*) as total')->pluck('total', 'procurement_type');

        return array_map(static fn (string $type): int => (int) ($rows[$type] ?? 0), array_combine(self::PROCUREMENT_TYPES, self::PROCUREMENT_TYPES));
    }

    /**
     * What a My Orders card shows without opening the order: its Fulfillment Messages thread, the actions the card
     * offers (each one the server would also allow in Order Details), the return deadline, the paid channel and why
     * a closed order ended.
     *
     * @return array<string, mixed>
     */
    private function buyerCard(object $order, int $buyerUserId): array
    {
        $state = (string) $order->order_state;
        $thread = DB::table('conversations')->where('order_id', $order->id)->where('purpose', 'FULFILLMENT')->first();
        $actions = [];
        if (in_array($state, OrderStates::AWAITING_RECEIPT, true)) {
            $actions[] = 'CONFIRM_RECEIPT';
            if (! DB::table('fulfillment_issues')->where('order_id', $order->id)->where('state', 'OPEN')->exists()) {
                $actions[] = 'REPORT_PROBLEM';
            }
        }
        $returnDue = null;
        $caseId = null;
        if ($state === OrderStates::COMPLETED) {
            $eligibility = app(DisputeFilingService::class)->eligibility($order, 'BUYER');
            $caseId = $eligibility['active_case_id'];
            if ($caseId !== null) {
                $actions[] = 'VIEW_DISPUTE';
            } elseif ($eligibility['available']) {
                $actions[] = 'FILE_DISPUTE';
                $returnDue = $eligibility['post_completion_deadline'];
            }
        }
        if ($order->procurement_type === 'ITEM_BASED' && OrderStates::isClosed($state)) {
            $actions[] = 'BUY_AGAIN';
        }
        $closure = null;
        if (in_array($state, OrderStates::CLOSED_BEFORE_FULFILLMENT, true)) {
            $actions[] = 'VIEW_CANCELLATION';
            $code = DB::table('cancellation_decisions')->where('order_id', $order->id)->value('reason_code') ?? $order->terminal_reason_code;
            $closure = $code === null ? null : ['code' => (string) $code, 'label' => self::closureLabel((string) $code)];
        }
        $channel = $order->payment_method !== 'ONLINE' ? null : DB::table('payments as p')->join('payment_channel_fee_versions as f', 'f.id', '=', 'p.channel_fee_version_id')
            ->where('p.order_id', $order->id)->where('p.state', 'PAID')->orderByDesc('p.created_at')->value('f.display_name');

        return [
            'fulfillment_conversation' => $thread === null ? null : ['id' => (string) $thread->id, 'read_only' => FulfillmentThreadService::writability($thread)['read_only'],
                'unread_count' => ConversationService::unreadFor($buyerUserId, (string) $thread->id)],
            'card_actions' => $actions, 'return_refund_due_at' => $returnDue, 'dispute_case_id' => $caseId,
            'payment_channel_name' => $channel === null ? null : (string) $channel, 'closure_reason' => $closure,
        ];
    }

    private static function closureLabel(string $code): string
    {
        $bare = (string) preg_replace('/^(VENDOR|BUYER)_(?=[A-Z])/', '', $code);

        return self::CLOSURE_REASONS[$code] ?? self::CLOSURE_REASONS[$bare] ?? ucfirst(strtolower(str_replace('_', ' ', $bare)));
    }

    /** @return array<string, mixed> */
    public function buyerDetail(Request $request, string $orderId): array
    {
        $order = $this->access->buyerOrder($request, $orderId);
        $this->expiry->expireIfDue((string) $order->id);
        // Reconciliation can confirm the order instead of expiring it.
        $order = $this->access->buyerOrder($request, $orderId);
        $detail = $this->detail($order, false);
        $nrpc = $detail['nrpc'];
        if (($detail['destination']['type'] ?? null) === 'DELIVERY') {
            // The Buyer's own access instructions; shown back to them and to the fulfilling Vendor only.
            $detail['destination']['access_instructions'] = $order->access_instructions_encrypted === null ? null : Crypt::decryptString((string) $order->access_instructions_encrypted);
        }
        $cancellation = app(CancellationService::class)->buyerAvailability($order);
        $fulfillment = app(FulfillmentView::class)->present($order, false, '/buyers/orders/'.$order->id.'/files/', $request->user());
        $refunds = app(OrderRefundTimeline::class)->present($order, false, '/buyers/orders/'.$order->id.'/files/');
        $openIssue = ($fulfillment['issue']['state'] ?? null) === 'OPEN';
        $detail['available_actions'] = array_values(array_filter([
            $order->order_state === OrderStates::AWAITING_BUYER_APPROVAL ? 'APPROVE_REVISION' : null,
            $order->order_state === OrderStates::AWAITING_BUYER_APPROVAL ? 'REJECT_REVISION' : null,
            $order->order_state === OrderStates::AWAITING_NRPC_ACCEPTANCE ? 'ACCEPT_NRPC' : null,
            $order->order_state === OrderStates::AWAITING_NRPC_ACCEPTANCE ? 'REJECT_NRPC' : null,
            $nrpc !== null && $nrpc['flag'] === null && ! OrderStates::isClosed((string) $order->order_state) ? 'FLAG_NRPC' : null,
            app(PayableAmounts::class)->resolve($order) !== null ? 'PAY' : null,
            $cancellation['mode'] === 'WITHDRAW' ? 'WITHDRAW' : null,
            in_array($cancellation['mode'], ['CANCEL_BEFORE_PAYMENT', 'CANCEL_NOW'], true) ? 'CANCEL' : null,
            $cancellation['mode'] === 'REQUEST' ? 'REQUEST_CANCELLATION' : null,
            $cancellation['can_withdraw_request'] ? 'WITHDRAW_CANCELLATION_REQUEST' : null,
            in_array($order->order_state, OrderStates::AWAITING_RECEIPT, true) ? 'CONFIRM_RECEIPT' : null,
            ! $openIssue && in_array($order->order_state, [...OrderStates::HANDOVER_STAGE, ...OrderStates::AWAITING_RECEIPT], true) ? 'REPORT_PROBLEM' : null,
            $openIssue ? 'RESOLVE_PROBLEM' : null,
            array_filter($refunds['reimbursements'], static fn (array $row): bool => $row['state'] === 'VENDOR_REIMBURSEMENT_PENDING' && $row['has_evidence']) !== [] ? 'ACKNOWLEDGE_REIMBURSEMENT' : null,
        ]));
        $dispute = self::disputeSummary($order);
        $eligibility = app(DisputeFilingService::class)->eligibility($order, 'BUYER');
        if ($dispute !== null && in_array($dispute['status'], DisputeRules::ACTIVE, true)) {
            $detail['available_actions'][] = 'VIEW_DISPUTE';
        } elseif ($eligibility['available']) {
            $detail['available_actions'][] = 'FILE_DISPUTE';
        }
        if (! in_array($order->order_state, [...OrderStates::PENDING_ACCEPTANCE, OrderStates::AWAITING_PAYMENT, OrderStates::DECLINED, OrderStates::EXPIRED], true)) {
            $detail['available_actions'][] = 'REQUEST_INVOICE';
        }
        $detail['payment'] = $this->payment($order, true);
        $detail['fulfillment'] = $fulfillment;
        $detail['cancellation'] = $cancellation;
        $detail['refund_timeline'] = $refunds;
        $detail['dispute'] = $dispute === null ? null : $dispute + ['filing_available' => $eligibility['available'], 'filing_note' => $eligibility['reason']];
        $detail['invoice'] = self::invoiceSummary($order);

        return $detail;
    }

    /**
     * @param  array{group?: string, closed_state?: string, q?: string, page?: int}  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function vendorList(Request $request, array $filters): array
    {
        $scope = $this->access->vendorScope($request);
        $this->expiry->expireDueFor('vendor_organization_id', $scope['organization_id']);
        $base = $this->vendorBaseQuery($scope['organization_id'], $scope['role'], (int) $request->user()->getKey());
        $query = clone $base;
        PortalDateRange::apply($query, 'o.submitted_at', $filters);
        $group = $filters['group'] ?? 'ALL';
        if ($group !== 'ALL') {
            $query->whereIn('o.order_state', self::VENDOR_GROUPS[$group]);
        }
        if ($group === 'CLOSED' && isset($filters['closed_state'])) {
            $query->where('o.order_state', $filters['closed_state']);
        }
        $term = trim((string) ($filters['q'] ?? ''));
        if ($term !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], mb_strtolower($term)).'%';
            $query->where(fn (Builder $match) => $match->whereRaw('lower(o.reference) like ?', [$like])->orWhereExists(fn (Builder $buyer) => $buyer->selectRaw('1')->from('buyer_profiles as b')
                ->join('user_profiles as up', 'up.user_id', '=', 'b.user_id')->whereColumn('b.id', 'o.buyer_profile_id')->whereRaw('lower(up.full_name) like ?', [$like])));
        }

        $result = $this->page($query, (int) ($filters['page'] ?? 1), fn (object $order): array => $this->summary($order) + [
            'buyer' => ['display_name' => $this->buyerName((string) $order->buyer_profile_id),
                'profile_photo_path' => app(DeliveryBuyerContact::class)->orderPhotoPath($order)],
            'primary_action' => $this->vendorPrimaryAction($order, $scope['role'] === 'FULFILLMENT'),
            'nrpc_indicator' => (int) $order->nrpc_centavos > 0,
        ], ['group' => $group, 'counts' => $this->counts($base, self::VENDOR_GROUPS)]);

        $previews = $this->vendorItemPreviews(array_column($result['items'], 'id'), $scope['organization_id']);
        foreach ($result['items'] as $index => $item) {
            $result['items'][$index]['item_previews'] = $previews[$item['id']] ?? [];
        }

        return $result;
    }

    /**
     * Current public photos are a separate Vendor display projection; commercial snapshots stay immutable.
     * Both line and media reads are batched for this authorized page, including closed orders.
     *
     * @param  list<string>  $orderIds
     * @return array<string, list<array{id: string, display_name: string, image: array{url: string, alt_text: ?string}|null}>>
     */
    private function vendorItemPreviews(array $orderIds, string $organizationId): array
    {
        if ($orderIds === []) {
            return [];
        }
        $lines = DB::table('order_lines as ol')->join('orders as o', 'o.id', '=', 'ol.order_id')
            ->leftJoin('vendor_listings as l', static fn (JoinClause $join) => $join->on('l.id', '=', 'ol.vendor_listing_id')
                ->on('l.vendor_organization_id', '=', 'o.vendor_organization_id')->whereNull('l.removed_at'))
            ->whereIn('o.id', $orderIds)->where('o.vendor_organization_id', $organizationId)->orderBy('ol.line_number')
            ->get(['ol.id', 'ol.order_id', 'ol.snapshot', 'l.id as listing_id']);
        $listingIds = $lines->pluck('listing_id')->filter()->map(static fn (mixed $id): string => (string) $id)->unique()->values()->all();
        $images = app(ListingPublicFacts::class)->images($listingIds);
        $previews = [];
        foreach ($lines as $line) {
            $snapshot = json_decode((string) $line->snapshot, true) ?: [];
            $previews[(string) $line->order_id][] = [
                'id' => (string) $line->id, 'display_name' => (string) ($snapshot['display_name'] ?? ''),
                'image' => $images[(string) $line->listing_id][0] ?? null,
            ];
        }

        return $previews;
    }

    public function activeBuyerCount(Request $request): int
    {
        return DB::table('orders')->where('buyer_profile_id', $this->access->buyerProfileId($request))
            ->whereNotIn('order_state', self::VENDOR_GROUPS['CLOSED'])->count();
    }

    public function pendingFulfillmentCount(Request $request): int
    {
        $scope = $this->access->vendorScope($request);

        return $this->vendorBaseQuery($scope['organization_id'], $scope['role'], (int) $request->user()->getKey())
            ->whereIn('o.order_state', [OrderStates::CONFIRMED, OrderStates::PROCESSING, ...OrderStates::HANDOVER_STAGE])->count();
    }

    /** Count current, nonterminal orders using the same visibility rules as the Vendor workspace. */
    public function activeVendorCount(Request $request): int
    {
        $scope = $this->access->vendorScope($request);

        return $this->vendorBaseQuery($scope['organization_id'], $scope['role'], (int) $request->user()->getKey())
            ->whereNotIn('o.order_state', self::VENDOR_GROUPS['CLOSED'])->count();
    }

    private function vendorBaseQuery(string $organizationId, string $role, int $userId): Builder
    {
        $query = DB::table('orders as o')->where('o.vendor_organization_id', $organizationId);
        if ($role === 'FULFILLMENT') {
            $query->whereNotIn('o.order_state', [...OrderStates::PENDING_ACCEPTANCE, OrderStates::AWAITING_PAYMENT, OrderStates::DECLINED])
                ->whereIn('o.id', DB::table('order_fulfillment_assignments')->select('order_id')->where('user_id', $userId)->whereNull('ended_at'));
        }

        return $query;
    }

    /** @return array<string, mixed> */
    public function vendorDetail(Request $request, string $orderId, bool $includeLocation = true): array
    {
        $scope = $this->access->vendorScope($request);
        $order = $this->access->vendorOrder($scope, $orderId);
        if ($this->expiry->expireIfDue((string) $order->id)) {
            $order = $this->access->vendorOrder($scope, $orderId);
        }
        $detail = $this->detail($order, true);
        $lines = DB::table('order_lines')->where('order_id', $order->id)->orderBy('line_number')->get();
        if (OrderAccess::allows($scope, InventoryAccess::VIEW)) {
            $inventory = DB::table('inventory_items')->whereIn('listing_variant_id', $lines->pluck('listing_variant_id')->all())->get()->keyBy('listing_variant_id');
            foreach ($detail['lines'] as $index => $line) {
                $item = $inventory->get($lines[$index]->listing_variant_id);
                $detail['lines'][$index]['inventory'] = $item === null ? null : ['quantity_on_hand' => StockAvailability::quantity($item->quantity_on_hand),
                    'hard_reserved_quantity' => StockAvailability::quantity($item->hard_reserved_quantity),
                    'available_to_sell' => StockAvailability::availableToSell(StockAvailability::quantity($item->quantity_on_hand), StockAvailability::quantity($item->hard_reserved_quantity))];
            }
        }
        $pending = $order->order_state === OrderStates::AWAITING_VENDOR_CONFIRMATION;
        $terms = $this->terms->current();
        if ($includeLocation) {
            $detail['location_map'] = app(OrderLocationMap::class)->present($order);
        }
        $detail['buyer'] = ['display_name' => $this->buyerName((string) $order->buyer_profile_id),
            'profile_photo_path' => app(DeliveryBuyerContact::class)->orderPhotoPath($order)]
            + app(DeliveryBuyerContact::class)->present($request, $order, $scope);
        $detail['auto_accept'] = json_decode((string) ($order->auto_accept_outcome ?? 'null'), true);
        $detail['reservations'] = DB::table('inventory_holds as h')->join('order_lines as l', 'l.id', '=', 'h.order_line_id')->where('h.source_type', 'ORDER')->where('h.source_id', $order->id)
            ->orderBy('l.line_number')->get(['h.order_line_id', 'h.quantity', 'h.state', 'h.release_reason', 'h.created_at', 'h.released_at'])
            ->map(static fn (object $hold): array => ['order_line_id' => (string) $hold->order_line_id, 'quantity' => StockAvailability::quantity($hold->quantity), 'state' => (string) $hold->state,
                'release_reason' => $hold->release_reason, 'reserved_at' => self::iso($hold->created_at), 'released_at' => self::iso($hold->released_at)])->all();
        $detail['permissions'] = [
            'can_confirm' => $pending && OrderAccess::allows($scope, OrderAccess::CONFIRM),
            'can_revise' => $pending && OrderAccess::allows($scope, OrderAccess::REVISE),
            'can_set_nrpc' => $pending && in_array($order->payment_method, ['CASH_ON_DELIVERY', 'IN_STORE'], true) && OrderAccess::allows($scope, OrderAccess::SET_NRPC),
            'can_confirm_delivery' => $pending && $order->fulfillment_method === 'DELIVERY' && OrderAccess::allows($scope, OrderAccess::CONFIRM_DELIVERY),
            'can_decline' => $pending && OrderAccess::allows($scope, OrderAccess::CONFIRM),
            'can_view_inventory' => OrderAccess::allows($scope, InventoryAccess::VIEW),
        ];
        $detail['permissions']['can_record_physical_payment'] = $order->payment_method !== 'ONLINE' && OrderAccess::allows($scope, PhysicalPaymentService::RECORD_PERMISSION);
        $detail['permissions']['can_approve_online_balance'] = $order->payment_method !== 'ONLINE' && $order->online_balance_approved_at === null && OrderAccess::allows($scope, OrderAccess::REVISE);
        $cancellations = app(CancellationService::class);
        $milestoneable = in_array($order->order_state, [OrderStates::CONFIRMED, OrderStates::PROCESSING, ...OrderStates::HANDOVER_STAGE], true);
        $detail['permissions']['can_record_milestone'] = $milestoneable && OrderAccess::allows($scope, OrderAccess::RECORD_FULFILLMENT)
            && ($order->order_state !== OrderStates::OUT_FOR_DELIVERY || $scope['role'] === 'FULFILLMENT');
        $detail['permissions']['can_assign_fulfillment'] = ! OrderStates::isClosed((string) $order->order_state) && $order->accepted_at !== null
            && ! in_array($order->fulfillment_state, ['DELIVERED', 'PICKED_UP', 'COMPLETED'], true)
            && ! in_array($order->order_state, [OrderStates::AWAITING_PAYMENT], true) && OrderAccess::allows($scope, OrderAccess::ASSIGN_FULFILLMENT);
        $detail['permissions']['can_cancel'] = OrderAccess::allows($scope, OrderAccess::CANCEL) && in_array($order->order_state, [OrderStates::AWAITING_PAYMENT, OrderStates::CONFIRMED,
            OrderStates::PROCESSING, OrderStates::CANCELLATION_REQUESTED, ...OrderStates::HANDOVER_STAGE], true);
        $detail['permissions']['can_finalize_cancellation'] = $order->order_state === OrderStates::CANCELLATION_REQUESTED && OrderAccess::allows($scope, OrderAccess::CANCEL);
        $detail['permissions']['can_report_vehicle_issue'] = $milestoneable && OrderAccess::allows($scope, OrderAccess::RECORD_FULFILLMENT);
        $detail['permissions']['can_retry_refund'] = OrderAccess::allows($scope, OrderAccess::RETRY_REFUND);
        $detail['permissions']['can_respond_problem'] = OrderAccess::allows($scope, OrderAccess::RECORD_FULFILLMENT);
        $detail['fulfillment'] = app(FulfillmentView::class)->present($order, true, '/vendor/orders/'.$order->id.'/files/', $request->user());
        $open = DB::table('cancellation_requests')->where('order_id', $order->id)->where('state', 'REQUESTED')->first();
        $detail['cancellation'] = ['explanation' => $cancellations->vendorExplanation($order), 'reason_codes' => CancellationService::VENDOR_REASONS,
            'nrpc_retainable_centavos' => $open === null ? 0 : $cancellations->retainableNrpc($order),
            'open_request' => $open === null ? null : ['reason_code' => (string) $open->reason_code, 'reason' => $open->reason, 'requested_at' => self::iso($open->created_at),
                'response_due_at' => self::iso($open->response_due_at), 'order_state_at_request' => (string) $open->order_state_at_request]];
        $timeline = app(OrderRefundTimeline::class)->present($order, true, '/vendor/orders/'.$order->id.'/files/');
        foreach ($timeline['refunds'] as $index => $refund) {
            $timeline['refunds'][$index]['can_retry'] = $refund['state'] === 'REFUND_FAILED' && $detail['permissions']['can_retry_refund'];
        }
        $detail['refund_timeline'] = $timeline;
        // Order-specific payment status only; store-wide finance stays Owner-only in Finance.
        $detail['payment'] = $this->payment($order, false);
        $detail['primary_action'] = $this->vendorPrimaryAction($order, $scope['role'] === 'FULFILLMENT');
        $detail['nrpc_terms'] = $terms === null ? null : ['id' => $terms['id'], 'version' => $terms['version'], 'title' => $terms['title'], 'available' => $terms['content'] !== null];
        $detail['decline_reasons'] = OrderConfirmationService::DECLINE_REASONS;
        // Case and invoice links follow their own narrow permissions; neither exposes store-wide finance.
        $dispute = self::disputeSummary($order);
        $detail['dispute'] = $dispute === null ? null : (OrderAccess::allows($scope, 'portal.disputes') || OrderAccess::allows($scope, 'disputes.fulfillment_evidence') ? $dispute : null);
        $detail['invoice'] = OrderAccess::allows($scope, 'invoices.view') ? self::invoiceSummary($order) : null;
        $detail['permissions']['can_file_dispute'] = OrderAccess::allows($scope, 'disputes.respond') && app(DisputeFilingService::class)->eligibility($order, 'VENDOR')['available'];
        $detail['permissions']['can_upload_invoice'] = OrderAccess::allows($scope, 'invoices.upload');

        return $detail;
    }

    /** @return array{case_id: string, reference: string, status: string, filed_by_party: string}|null */
    private static function disputeSummary(object $order): ?array
    {
        $case = DB::table('dispute_cases')->where('order_id', $order->id)->orderByDesc('created_at')->first(['id', 'reference', 'status', 'filed_by_party']);

        return $case === null ? null : ['case_id' => (string) $case->id, 'reference' => (string) $case->reference, 'status' => (string) $case->status, 'filed_by_party' => (string) $case->filed_by_party];
    }

    /** @return array{status: string, records: int, open_requests: int} */
    private static function invoiceSummary(object $order): array
    {
        $goods = DB::table('invoice_records')->where('order_id', $order->id)->where('invoice_type', 'VENDOR_GOODS_INVOICE')->exists();
        $sale = ! in_array($order->order_state, [...OrderStates::PENDING_ACCEPTANCE, OrderStates::AWAITING_PAYMENT, OrderStates::DECLINED, OrderStates::EXPIRED], true);

        return ['status' => $goods ? 'ISSUED' : ($sale ? 'NOT_YET_UPLOADED' : 'NOT_DUE'), 'records' => DB::table('invoice_records')->where('order_id', $order->id)->count(),
            'open_requests' => DB::table('invoice_requests')->where('order_id', $order->id)->where('state', '<>', 'CLOSED')->count()];
    }

    /** @return array<string, mixed> */
    public function auditDetail(Request $request, object $order, ?string $caseId): array
    {
        // Reuse immutable commercial terms without Vendor inventory, private staff contacts or Buyer budgets.
        $detail = $this->detail($order, true);
        $prefix = '/admin/order-operations/orders/'.$order->id.'/files/';
        $detail['buyer'] = ['display_name' => $this->buyerName((string) $order->buyer_profile_id)];
        $detail['available_actions'] = [];
        $detail['payment'] = $this->payment($order, true);
        $detail['payment']['available'] = false;
        foreach (['latest_attempt', 'verified_payment'] as $key) {
            if ($detail['payment'][$key] !== null) {
                $detail['payment'][$key]['can_check_status'] = false;
            }
        }
        $detail['payment']['notice'] = 'Read-only payment records. No payment or reconciliation action is available here.';
        $detail['payment']['attempts'] = DB::table('payments')->where('order_id', $order->id)->orderBy('created_at')->orderBy('id')->get()
            ->map(static fn (object $payment): array => array_replace(app(PaymentPresenter::class)->attempt($payment, false), ['can_check_status' => false]))->all();
        $detail['fulfillment'] = app(FulfillmentView::class)->present($order, false, $prefix, $request->user());
        $detail['fulfillment']['next_action'] = 'NONE';
        $detail['fulfillment']['thread'] = ['available' => false, 'conversation_id' => null, 'read_only' => true, 'unread_count' => 0, 'read_only_reason' => 'AUDIT_VIEW', 'notice' => null];
        $detail['refund_timeline'] = app(OrderRefundTimeline::class)->present($order, true, $prefix);
        $openRequest = DB::table('cancellation_requests')->where('order_id', $order->id)->where('state', 'REQUESTED')->first();
        $detail['cancellation'] = ['mode' => 'UNAVAILABLE', 'available' => false, 'explanation' => 'Read-only cancellation record.', 'can_withdraw_request' => false,
            'open_request' => $openRequest === null ? null : ['reason_code' => $openRequest->reason_code, 'reason' => $openRequest->reason,
                'requested_at' => self::iso($openRequest->created_at), 'response_due_at' => self::iso($openRequest->response_due_at), 'order_state_at_request' => $openRequest->order_state_at_request]];
        $detail['dispute'] = self::disputeSummary($order);
        $detail['invoice'] = self::invoiceSummary($order);
        if ($caseId !== null) {
            // Every evidence request carries and rechecks the same case-to-order relationship.
            array_walk_recursive($detail, static function (&$value) use ($prefix, $caseId): void {
                if (is_string($value) && str_starts_with($value, $prefix)) {
                    $value .= '?case_id='.rawurlencode($caseId);
                }
            });
        }

        return $detail;
    }

    /** @param array<string, mixed> $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function auditList(array $filters): array
    {
        $query = DB::table('orders as o');
        PortalDateRange::apply($query, 'o.submitted_at', $filters);
        foreach (['order_state', 'payment_state', 'refund_state', 'payment_method'] as $field) {
            if (isset($filters[$field])) {
                $query->where('o.'.$field, $filters[$field]);
            }
        }
        $term = trim((string) ($filters['q'] ?? ''));
        if ($term !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], mb_strtolower($term)).'%';
            $query->where(fn (Builder $match) => $match->whereRaw('lower(o.reference) like ?', [$like])
                ->orWhereExists(fn (Builder $buyer) => $buyer->selectRaw('1')->from('buyer_profiles as b')->join('user_profiles as p', 'p.user_id', '=', 'b.user_id')
                    ->whereColumn('b.id', 'o.buyer_profile_id')->whereRaw('lower(p.full_name) like ?', [$like]))
                ->orWhereExists(fn (Builder $vendor) => $vendor->selectRaw('1')->from('store_profiles as s')->whereColumn('s.vendor_organization_id', 'o.vendor_organization_id')->whereRaw('lower(s.public_store_name) like ?', [$like])));
        }

        return $this->page($query, (int) ($filters['page'] ?? 1), fn (object $order): array => $this->summary($order) + ['buyer' => ['display_name' => $this->buyerName((string) $order->buyer_profile_id)]], ['group' => 'ALL', 'counts' => new \stdClass]);
    }

    /** @return array<string, mixed> */
    private function detail(object $order, bool $forVendor): array
    {
        $snapshots = DB::table('order_snapshots')->where('order_id', $order->id)->orderBy('version')->get()->keyBy('version');
        $current = $snapshots->get((int) $order->current_snapshot_version);
        $content = $current === null ? [] : OrderCommercial::content($current);
        $submitted = $snapshots->get(1) === null ? [] : OrderCommercial::content($snapshots->get(1));
        $commercial = $content['commercial'] ?? null;
        $confirmedLines = [];
        $orderLineIds = DB::table('order_lines')->where('order_id', $order->id)->pluck('id', 'listing_variant_id')->all();
        foreach (($content['lines'] ?? []) as $line) {
            $lineId = $line['order_line_id'] ?? $orderLineIds[$line['variant_id'] ?? ''] ?? null;
            if ($lineId !== null) {
                $confirmedLines[(string) $lineId] = $line + ['confirmed_quantity' => $line['quantity'] ?? null];
            }
        }
        $vendorVersion = (int) $order->current_snapshot_version > 1;
        $computed = [];
        foreach (($commercial['lines'] ?? []) as $line) {
            $computed[(string) $line['line_id']] = $line;
        }
        $lines = [];
        foreach (DB::table('order_lines')->where('order_id', $order->id)->orderBy('line_number')->get() as $line) {
            $snapshot = json_decode((string) $line->snapshot, true) ?: [];
            $confirmed = $vendorVersion ? ($confirmedLines[(string) $line->id]['confirmed_quantity'] ?? null) : null;
            $amounts = $computed[(string) $line->id] ?? null;
            $requested = StockAvailability::quantity($line->quantity);
            $policy = QuantityPolicy::historical($snapshot);
            $lines[] = [
                'id' => (string) $line->id, 'line_number' => (int) $line->line_number, 'listing_id' => (string) $line->vendor_listing_id, 'listing_variant_id' => (string) $line->listing_variant_id,
                'display_name' => (string) ($snapshot['display_name'] ?? ''), 'variant_label' => $snapshot['variant_label'] ?? null, 'brand' => $snapshot['brand'] ?? null,
                'category' => $snapshot['category'] ?? null, 'image' => $snapshot['image'] ?? null, 'unit_code' => (string) ($snapshot['unit_code'] ?? ''), 'unit_name' => (string) ($snapshot['unit_name'] ?? ''),
                'unit_precision' => $policy === null ? (int) ($snapshot['unit_precision'] ?? 4) : $policy->precision, 'quantity_step' => $policy === null ? ($snapshot['quantity_step'] ?? '0.0001') : $policy->step(), ...($policy === null ? [] : ['quantity_policy' => $policy->toArray()]),
                'requested_quantity' => $requested, 'confirmed_quantity' => $confirmed,
                'unit_price_centavos' => $amounts['unit_price_centavos'] ?? (int) $line->unit_price_centavos, 'ordinary_unit_price_centavos' => $line->ordinary_unit_price_centavos === null ? null : (int) $line->ordinary_unit_price_centavos,
                'volume_tier_applied' => (bool) ($snapshot['volume_tier_applied'] ?? false), 'volume_tiers' => json_decode((string) ($line->volume_tiers ?? '[]'), true) ?: [],
                'gross_centavos' => $amounts['gross_centavos'] ?? 0, 'discount_centavos' => $amounts['discount_centavos'] ?? 0, 'line_total_centavos' => $amounts['payable_centavos'] ?? 0,
                'included_vat_centavos' => $amounts['vat_centavos'] ?? 0, 'tax_category' => (string) $line->tax_category, 'vat_label' => ListingPublicFacts::vatLabel((string) $line->tax_category),
                'change' => $confirmed === null || bccomp($confirmed, $requested, 4) === 0 ? null : (bccomp($confirmed, '0', 4) === 0 ? 'LINE_REMOVED' : 'QUANTITY_REDUCED'),
                'price_version_id' => $line->listing_price_version_id === null ? null : (string) $line->listing_price_version_id,
            ];
        }
        $vendor = DB::table('store_profiles')->where('vendor_organization_id', $order->vendor_organization_id)->first(['public_store_name', 'logo_file_id']);
        $destination = OrderDeliveryPlanner::destination($order);
        // A Self-Pickup order is delivered to the store, whatever location the chat quotation was opened from.
        if ($order->fulfillment_method === 'PICKUP' && ($destination['type'] ?? null) !== 'PICKUP') {
            $destination = OrderDeliveryPlanner::pickupDestination((string) $order->vendor_organization_id);
        }
        $nrpc = $this->nrpc($order, $lines);
        $projectContext = null;
        if ($order->work_package_version_id !== null && (! $forVendor || $order->procurement_type === 'PROJECT_BASED')) {
            $version = DB::table('work_package_versions as v')->join('work_packages as w', 'w.id', '=', 'v.work_package_id')->join('projects as p', 'p.id', '=', 'w.project_id')
                ->where('v.id', $order->work_package_version_id)->first(['v.id', 'v.version', 'v.content_hash', 'v.content', 'p.name as project_name']);
            if ($version !== null) {
                $package = DB::table('work_packages')->where('id', $order->work_package_id)->first();
                $project = DB::table('projects')->where('id', $package->project_id)->first();
                $projectContext = ['version_id' => $version->id, 'version' => (int) $version->version, 'content_hash' => $version->content_hash, 'project_name' => $version->project_name,
                    'work_package_id' => $package->id, 'project_id' => $project->id,
                    'can_rescan_suppliers' => ! $forVendor && $order->order_state === 'CANCELLED' && $package->archived_at === null && $package->deleted_at === null
                        && $project->status === 'ACTIVE' && $project->deleted_at === null && $package->current_version_id === $order->work_package_version_id
                        && ! in_array($package->status, ['DRAFT', 'CANCELLED', 'COMPLETED'], true)
                        && ($package->selected_arrangement_id !== null || ! ProjectArchives::ongoing($project->id, $package->id)),
                    'work_package' => json_decode($version->content, true), 'note' => $order->project_note, 'note_response_required' => false,
                    'budget' => $forVendor ? null : app(ProjectBudget::class)->metrics(DB::table('projects as p')->join('work_packages as w', 'w.project_id', '=', 'p.id')->where('w.id', $order->work_package_id)->first(['p.*']), DB::table('work_packages')->where('id', $order->work_package_id)->first()),
                    'document_status' => 'PHASE_15_PDF_PENDING'];
            }
        }

        return [
            'id' => (string) $order->id, 'reference' => (string) $order->reference, 'checkout' => $this->checkout($order),
            'vendor' => ['id' => (string) $order->vendor_organization_id, 'name' => (string) ($vendor->public_store_name ?? 'Store')],
            'procurement_type' => (string) $order->procurement_type, 'fulfillment_method' => (string) $order->fulfillment_method, 'payment_method' => (string) $order->payment_method,
            'project_context' => $projectContext,
            'submitted_at' => self::iso($order->submitted_at ?? $order->created_at), 'accepted_at' => self::iso($order->accepted_at), 'closed_at' => self::iso($order->closed_at),
            'terminal_reason_code' => $order->terminal_reason_code, 'confirmation_source' => $order->confirmation_source,
            'states' => $this->states($order),
            'deadlines' => ['vendor_response_due_at' => self::iso($order->vendor_response_due_at), 'buyer_response_due_at' => self::iso($order->buyer_response_due_at),
                'payment_expires_at' => self::iso($order->payment_expires_at), 'server_time' => now()->toIso8601String(), 'timezone' => 'Asia/Manila'],
            'commercial_version' => ['current' => (int) $order->current_snapshot_version, 'accepted' => $order->accepted_snapshot_version === null ? null : (int) $order->accepted_snapshot_version,
                'kind' => $current?->kind, 'content_hash' => $current?->content_hash, 'recorded_at' => $current === null ? null : self::iso($current->created_at)],
            'changes' => self::orderChanges($content['changes'] ?? []),
            'expected_fulfillment_date' => $order->expected_fulfillment_date,
            'lines' => $lines,
            'destination' => $destination === [] ? null : (($destination['type'] ?? null) === 'PICKUP'
                ? ['type' => 'PICKUP', 'store_address' => self::addressText($destination['store_address'] ?? null)]
                : ['type' => 'DELIVERY', 'intended' => OrderDeliveryPlanner::publicPoint($destination['intended'] ?? null), 'heavy_vehicle_restriction' => in_array($destination['heavy_vehicle_restriction'] ?? null, ['YES', 'NO'], true) ? $destination['heavy_vehicle_restriction'] : null,
                    'alternate_drop_off' => OrderDeliveryPlanner::publicPoint($destination['alternate_drop_off'] ?? null), 'vehicle_endpoint' => $destination['vehicle_endpoint'] ?? null,
                    'access_instructions' => $forVendor && $order->access_instructions_encrypted !== null ? Crypt::decryptString((string) $order->access_instructions_encrypted) : null]),
            'delivery' => $this->delivery($order, $submitted),
            'money' => $this->money($order, $commercial, $nrpc, $content['discount'] ?? null),
            'nrpc' => $nrpc,
            'timeline' => DB::table('order_status_history')->where('order_id', $order->id)->orderBy('created_at')->orderBy('id')
                ->get(['state_family', 'from_state', 'to_state', 'source', 'actor_role', 'reason_code', 'snapshot_version', 'created_at'])
                ->map(static fn (object $row): array => ['family' => (string) $row->state_family, 'from_state' => $row->from_state, 'to_state' => (string) $row->to_state, 'source' => (string) $row->source,
                    'actor_role' => $row->actor_role, 'reason_code' => $row->reason_code, 'snapshot_version' => $row->snapshot_version === null ? null : (int) $row->snapshot_version, 'at' => self::iso($row->created_at)])->all(),
            'lock_version' => (int) $order->lock_version,
        ];
    }

    /**
     * Order changes are what the Vendor altered after the Buyer submitted the order. An order accepted
     * from a chat quotation carries that quotation's field diff in its snapshot instead; the Buyer
     * reviewed it on the quotation before accepting, so only entries in the order-change shape are
     * returned.
     *
     * @return list<array<string, mixed>>
     */
    private static function orderChanges(mixed $changes): array
    {
        if (! is_array($changes)) {
            return [];
        }

        return array_values(array_filter($changes, static fn (mixed $change): bool => is_array($change)
            && in_array($change['type'] ?? null, ['QUANTITY_REDUCED', 'LINE_REMOVED', 'VENDOR_DISCOUNT'], true)
            && array_key_exists('order_line_id', $change) && isset($change['label'], $change['from'], $change['to'])));
    }

    /**
     * The contract declares the pickup address as one line of text. A stored snapshot may hold either
     * that text or the structured store address, so both are accepted and only the text is returned.
     */
    private static function addressText(mixed $address): ?string
    {
        if (is_string($address)) {
            return $address === '' ? null : $address;
        }
        if (! is_array($address)) {
            return null;
        }
        $formatted = $address['formatted_address'] ?? null;
        if (is_string($formatted) && $formatted !== '') {
            return $formatted;
        }
        $parts = array_filter([$address['city_municipality'] ?? null, $address['province'] ?? null], static fn (mixed $part): bool => is_string($part) && $part !== '');

        return $parts === [] ? null : implode(', ', $parts);
    }

    /** @return array<string, mixed> */
    private function payment(object $order, bool $forBuyer): array
    {
        $due = app(PayableAmounts::class)->resolve($order);
        $presenter = app(PaymentPresenter::class);
        $attempts = DB::table('payments')->where('order_id', $order->id)->orderByDesc('created_at')->orderByDesc('id')->get();
        $verified = $attempts->first(static fn (object $payment): bool => $payment->state === 'PAID' && ! (bool) $payment->late_capture);

        return [
            'available' => $due !== null, 'purpose' => $due['purpose'] ?? null, 'principal_centavos' => $due['principal_centavos'] ?? null,
            'reason' => $due === null && $order->order_state === OrderStates::AWAITING_PAYMENT ? 'PAYMENT_NOT_DUE' : null,
            'latest_attempt' => $attempts->isEmpty() ? null : $presenter->attempt($attempts->first(), false),
            'verified_payment' => $verified === null ? null : $presenter->attempt($verified, false),
            'attempts' => $forBuyer ? $attempts->take(5)->map(static fn (object $payment): array => $presenter->attempt($payment, false))->values()->all() : [],
            'physical' => app(PhysicalPaymentService::class)->summary($order, ! $forBuyer),
            'environment' => 'TEST',
            'notice' => match (true) {
                $due !== null && $due['purpose'] === 'NRPC_ASSURANCE_PAYMENT' => 'Pay the accepted NRPC online now; it is credited once against the balance you pay the Vendor directly. Its processing fee is not credited.',
                $due !== null => 'TEST — no real charge. The order is confirmed only after the payment provider verifies your payment.',
                default => null,
            },
        ];
    }

    /** @return list<array{family: string, state: string}> */
    private function states(object $order): array
    {
        return array_map(static fn (string $family): array => ['family' => $family, 'state' => (string) $order->{OrderStates::COLUMNS[$family]}],
            [OrderStates::ORDER, OrderStates::PAYMENT, OrderStates::FULFILLMENT, OrderStates::REFUND, OrderStates::DISPUTE]);
    }

    /**
     * @param  array<string, mixed>|null  $commercial
     * @param  array<string, mixed>|null  $nrpc
     * @param  array<string, mixed>|null  $discount
     * @return array<string, mixed>
     */
    private function money(object $order, ?array $commercial, ?array $nrpc, ?array $discount = null): array
    {
        $delivery = $order->fulfillment_method === 'PICKUP' ? ['status' => 'NOT_APPLICABLE', 'amount_centavos' => 0]
            : ($order->delivery_centavos === null ? ['status' => 'PENDING_VENDOR_CONFIRMATION', 'amount_centavos' => null] : ['status' => 'CONFIRMED', 'amount_centavos' => (int) $order->delivery_centavos]);
        $estimate = null;
        if ($delivery['status'] === 'PENDING_VENDOR_CONFIRMATION') {
            $first = DB::table('order_snapshots')->where('order_id', $order->id)->where('version', 1)->first();
            $submitted = $first === null ? [] : OrderCommercial::content($first);
            $range = ($submitted['delivery_estimate'] ?? $submitted['system_estimate']['delivery'] ?? [])['estimate'] ?? null;
            $estimate = is_array($range) ? ['min_centavos' => (int) $range['fee_min_centavos'], 'max_centavos' => (int) $range['fee_max_centavos']] : null;
        }
        $matrix = $commercial !== null && $commercial['commercial_total_centavos'] !== null ? FinancialCalculator::paymentMatrix($commercial, (string) $order->payment_method, null) : null;
        $paid = $matrix === null || $matrix['purpose'] === null ? null : DB::table('payments')->where('order_id', $order->id)->where('purpose', $matrix['purpose'])
            ->where('state', 'PAID')->where('late_capture', false)->first(['processing_fee_centavos', 'total_centavos']);
        if ($paid !== null) {
            // The disclosed fee of the verified payment is now part of the record; it is never credited as principal.
            $matrix['processing_fee'] = ['status' => 'PAID', 'amount_centavos' => (int) $paid->processing_fee_centavos];
            $matrix['amount_due_online_centavos'] = (int) $paid->total_centavos;
        }
        $vat = (int) ($commercial['materials_vat_centavos'] ?? 0);

        return [
            'currency' => 'PHP', 'calculation_version' => (string) ($commercial['calculation_version'] ?? FinancialCalculator::VERSION),
            'status' => $order->accepted_at !== null ? 'ACCEPTED' : ((int) $order->current_snapshot_version > 1 ? 'AWAITING_BUYER_ACCEPTANCE' : 'ADVISORY_UNTIL_VENDOR_CONFIRMATION'),
            'materials_gross_centavos' => (int) ($commercial['materials_gross_centavos'] ?? $order->materials_centavos),
            'vendor_discount_centavos' => (int) ($commercial['vendor_discount_centavos'] ?? 0),
            'discount' => $discount,
            'materials_subtotal_centavos' => (int) ($commercial['materials_payable_centavos'] ?? $order->materials_centavos),
            'included_vat_centavos' => $vat, 'vat_exclusive_centavos' => (int) ($commercial['materials_exclusive_centavos'] ?? $order->materials_centavos),
            'vat_treatment' => $vat > 0 ? 'PRICES_INCLUDE_VAT' : 'NO_INCLUDED_VAT',
            'delivery' => $delivery + ['estimate' => $estimate],
            'nrpc' => ['amount_centavos' => (int) $order->nrpc_centavos, 'within_order_value' => true, 'status' => $nrpc['status'] ?? null],
            'processing_fee' => $matrix['processing_fee'] ?? ['status' => 'PENDING_PAYMENT_CHANNEL', 'amount_centavos' => null],
            'commercial_total_centavos' => $matrix === null ? null : (int) $matrix['commercial_total_centavos'],
            'amount_due_online_centavos' => $matrix['amount_due_online_centavos'] ?? null,
            'online_principal_centavos' => $matrix['online_principal_centavos'] ?? null,
            'physical_balance_centavos' => $matrix['physical_balance_centavos'] ?? null,
            'payment_purpose' => $matrix['purpose'] ?? null,
            'excludes' => ['VENDOR_COMMISSION', 'MERCHANT_WITHHOLDING'],
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $lines
     * @return array<string, mixed>|null
     */
    private function nrpc(object $order, array $lines): ?array
    {
        $record = DB::table('nrpc_records')->where('order_id', $order->id)->orderByDesc('order_snapshot_version')->first();
        if ($record === null) {
            return null;
        }
        $labels = array_column($lines, 'display_name', 'id');
        $decisions = DB::table('nrpc_acceptances')->where('nrpc_record_id', $record->id)->get()->keyBy('decision');
        $accepted = $decisions->get('ACCEPTED');
        $flag = $decisions->get('FLAGGED');
        $terms = $this->terms->version((string) $record->agreement_version_id);

        return [
            'id' => (string) $record->id, 'amount_centavos' => (int) $record->amount_centavos, 'reason' => (string) $record->reason,
            'eligible_subtotal_centavos' => $record->eligible_subtotal_centavos === null ? null : (int) $record->eligible_subtotal_centavos,
            'snapshot_version' => (int) $record->order_snapshot_version, 'proposed_at' => self::iso($record->created_at),
            'affected_lines' => DB::table('nrpc_line_allocations')->where('nrpc_record_id', $record->id)->orderBy('order_line_id')->get()
                ->map(static fn (object $allocation): array => ['order_line_id' => (string) $allocation->order_line_id, 'label' => (string) ($labels[(string) $allocation->order_line_id] ?? ''),
                    'principal_centavos' => (int) $allocation->principal_centavos, 'line_payable_centavos' => (int) $allocation->line_payable_centavos, 'included_vat_centavos' => (int) $allocation->vat_centavos])->all(),
            'terms' => $terms,
            'cancellation_effect' => 'If you cancel during preparation and the Vendor substantiates the preparation, the Vendor may keep this amount. If the Vendor cancels, it is forfeited and fully refunded. It never limits remedies for defective, incorrect or nonconforming goods.',
            'status' => $accepted !== null ? 'ACCEPTED' : ($decisions->has('REJECTED') ? 'REJECTED' : 'PROPOSED'),
            'accepted_at' => $accepted === null ? null : self::iso($accepted->created_at),
            'flag' => $flag === null ? null : ['review_state' => (string) $flag->review_state, 'reason' => (string) $flag->reason, 'flagged_at' => self::iso($flag->created_at)],
        ];
    }

    /**
     * @param  array<string, mixed>  $submitted
     * @return array<string, mixed>
     */
    private function delivery(object $order, array $submitted): array
    {
        if ($order->fulfillment_method === 'PICKUP') {
            return ['status' => 'NOT_APPLICABLE', 'estimate' => null, 'confirmed' => null];
        }
        $row = DB::table('order_delivery_snapshots')->where('order_id', $order->id)->first();
        $confirmed = null;
        if ($row !== null) {
            $snapshot = json_decode((string) $row->snapshot, true) ?: [];
            $confirmed = [
                'system_recommendation' => $snapshot['system_recommendation'] ?? [],
                'recommendation_changed' => (bool) ($snapshot['recommendation_changed'] ?? false),
                'change_reason' => $snapshot['change_reason'] ?? $snapshot['manual_review_note'] ?? null,
                'vehicles' => array_map(static fn (array $vehicle): array => [
                    'vehicle_details' => DeliveryVehicleProfile::from($vehicle['configuration'] ?? []),
                    'name' => $vehicle['configuration']['name'] ?? null, 'vehicle_category' => $vehicle['configuration']['vehicle_category'] ?? null,
                    'vehicle_type' => $vehicle['configuration']['vehicle_type'] ?? null, 'custom_type_name' => $vehicle['configuration']['custom_type_name'] ?? null,
                    'brand' => $vehicle['configuration']['brand'] ?? null, 'capacity_kg' => isset($vehicle['configuration']['capacity_kg']) ? (string) $vehicle['configuration']['capacity_kg'] : null,
                    'heavy_classification' => $vehicle['configuration']['heavy_classification'] ?? null, 'configuration_version' => $vehicle['configuration_version'] ?? null,
                    'rate_version' => $vehicle['rate_version'] ?? null, 'number_of_vehicles' => (int) $vehicle['number_of_vehicles'], 'total_vehicle_trips' => (int) $vehicle['total_vehicle_trips'],
                    'per_trip_centavos' => (int) $vehicle['per_trip_centavos'], 'trip_total_centavos' => (int) $vehicle['trip_total_centavos'],
                    'mobilization_basis' => $vehicle['mobilization_basis'] ?? null, 'mobilization_fee_centavos' => (int) ($vehicle['mobilization_fee_centavos'] ?? 0),
                    'mobilization_total_centavos' => (int) ($vehicle['mobilization_total_centavos'] ?? 0),
                ], $snapshot['vehicles'] ?? []),
                'distance_meters' => (int) ($snapshot['distance_meters'] ?? 0), 'route_source' => $snapshot['route_source'] ?? null, 'basis' => $snapshot['basis'] ?? null,
                // The Phase 5 advisory names the alternate endpoint ALTERNATIVE_DROP_OFF; clients use the cart vocabulary.
                'endpoint' => ($snapshot['endpoint'] ?? null) === 'ALTERNATIVE_DROP_OFF' ? 'ALTERNATE_DROP_OFF' : ($snapshot['endpoint'] ?? null), 'heavy_vehicle_restriction' => (bool) ($snapshot['heavy_vehicle_restriction'] ?? false),
                'intended' => OrderDeliveryPlanner::publicPoint($snapshot['intended_location'] ?? null), 'alternate_drop_off' => OrderDeliveryPlanner::publicPoint($snapshot['alternative_drop_off'] ?? null),
                'final_fee_centavos' => (int) $row->final_charge_centavos, 'fulfillment_date' => $snapshot['fulfillment_date'] ?? null, 'arrangement' => $snapshot['arrangement'] ?? null,
                'calculation_version' => $snapshot['calculation_version'] ?? null, 'confirmed_by_role' => $snapshot['confirmed_by']['role'] ?? null, 'confirmed_at' => $snapshot['confirmed_at'] ?? null,
            ];
        }
        $estimate = $submitted['delivery_estimate'] ?? $submitted['system_estimate']['delivery'] ?? null;

        return [
            'status' => $confirmed !== null ? 'CONFIRMED' : (($estimate['status'] ?? null) === 'ADVISORY_ESTIMATE' ? 'ADVISORY_ESTIMATE' : 'PENDING_VENDOR_REVIEW'),
            'estimate' => is_array($estimate['estimate'] ?? null) ? ['fee_min_centavos' => (int) $estimate['estimate']['fee_min_centavos'], 'fee_max_centavos' => (int) $estimate['estimate']['fee_max_centavos'],
                'trips_min' => (int) $estimate['estimate']['trips_min'], 'trips_max' => (int) $estimate['estimate']['trips_max'],
                'options' => array_values(array_filter($estimate['estimate']['options'] ?? [], static fn (array $option): bool => isset($option['vehicle_id'])))] : null,
            'confirmed' => $confirmed,
        ];
    }

    /** @return array<string, mixed>|null */
    private function checkout(object $order): ?array
    {
        $checkout = $order->checkout_group_id === null ? null : DB::table('checkout_groups')->where('id', $order->checkout_group_id)->first(['id', 'reference']);

        return $checkout === null ? null : ['id' => (string) $checkout->id, 'reference' => (string) $checkout->reference];
    }

    /** @return array<string, mixed> */
    private function summary(object $order): array
    {
        $lines = DB::table('order_lines')->where('order_id', $order->id)->orderBy('line_number')->get(['snapshot']);
        $first = $lines->isEmpty() ? [] : (json_decode((string) $lines[0]->snapshot, true) ?: []);
        $vendor = DB::table('store_profiles')->where('vendor_organization_id', $order->vendor_organization_id)->value('public_store_name');

        return [
            'id' => (string) $order->id, 'reference' => (string) $order->reference, 'vendor' => ['id' => (string) $order->vendor_organization_id, 'name' => (string) ($vendor ?? 'Store')],
            'submitted_at' => self::iso($order->submitted_at ?? $order->created_at), 'procurement_type' => (string) $order->procurement_type, 'confirmation_source' => $order->confirmation_source,
            'states' => $this->states($order), 'fulfillment_method' => (string) $order->fulfillment_method, 'payment_method' => (string) $order->payment_method,
            'line_count' => $lines->count(), 'first_line' => ['display_name' => (string) ($first['display_name'] ?? ''), 'image' => $first['image'] ?? null],
            'materials_centavos' => (int) $order->materials_centavos, 'delivery_centavos' => $order->delivery_centavos === null ? null : (int) $order->delivery_centavos,
            'commercial_total_centavos' => (int) $order->commercial_total_centavos, 'delivery_pending' => $order->delivery_centavos === null,
            'deadline' => self::deadline($order), 'expected_fulfillment_date' => $order->expected_fulfillment_date,
        ];
    }

    /** @return array{kind: string, at: string}|null */
    private static function deadline(object $order): ?array
    {
        return match ($order->order_state) {
            OrderStates::AWAITING_VENDOR_CONFIRMATION => $order->vendor_response_due_at === null ? null : ['kind' => 'VENDOR_RESPONSE', 'at' => (string) self::iso($order->vendor_response_due_at)],
            OrderStates::AWAITING_BUYER_APPROVAL, OrderStates::AWAITING_NRPC_ACCEPTANCE => $order->buyer_response_due_at === null ? null : ['kind' => 'BUYER_RESPONSE', 'at' => (string) self::iso($order->buyer_response_due_at)],
            OrderStates::AWAITING_PAYMENT => $order->payment_expires_at === null ? null : ['kind' => 'PAYMENT', 'at' => (string) self::iso($order->payment_expires_at)],
            OrderStates::DELIVERED, OrderStates::PICKED_UP => ($due = DB::table('fulfillments')->where('order_id', $order->id)->value('auto_confirm_due_at')) === null ? null
                : ['kind' => 'RECEIPT_CONFIRMATION', 'at' => (string) self::iso($due)],
            OrderStates::CANCELLATION_REQUESTED => ($due = DB::table('cancellation_requests')->where('order_id', $order->id)->where('state', 'REQUESTED')->value('response_due_at')) === null ? null
                : ['kind' => 'CANCELLATION_RESPONSE', 'at' => (string) self::iso($due)],
            default => null,
        };
    }

    private function buyerNextAction(object $order): ?string
    {
        return match ($order->order_state) {
            OrderStates::AWAITING_BUYER_APPROVAL => 'REVIEW_REVISION',
            OrderStates::AWAITING_NRPC_ACCEPTANCE => 'REVIEW_NRPC',
            OrderStates::AWAITING_PAYMENT => 'PAY',
            OrderStates::DELIVERED, OrderStates::PICKED_UP => 'CONFIRM_RECEIPT',
            default => null,
        };
    }

    private function vendorPrimaryAction(object $order, bool $canRecordDelivery): string
    {
        return match ($order->order_state) {
            OrderStates::AWAITING_VENDOR_CONFIRMATION => 'CONFIRM',
            OrderStates::AWAITING_BUYER_APPROVAL, OrderStates::AWAITING_NRPC_ACCEPTANCE => 'WAITING_FOR_BUYER',
            OrderStates::AWAITING_PAYMENT => 'WAITING_FOR_PAYMENT',
            default => FulfillmentView::vendorNext($order, $canRecordDelivery),
        };
    }

    private function buyerName(string $buyerProfileId): string
    {
        return (string) (DB::table('buyer_profiles as b')->join('user_profiles as up', 'up.user_id', '=', 'b.user_id')->where('b.id', $buyerProfileId)->value('up.full_name') ?? 'Buyer');
    }

    /**
     * @param  array<string, list<string>>  $groups
     * @return array<string, int>
     */
    private function counts(Builder $base, array $groups): array
    {
        $rows = (clone $base)->groupBy('order_state')->selectRaw('order_state, count(*) as total')->pluck('total', 'order_state');
        $counts = ['ALL' => (int) $rows->sum()];
        foreach ($groups as $group => $states) {
            $counts[$group] = (int) $rows->only($states)->sum();
        }

        return $counts;
    }

    /**
     * @param  callable(object): array<string, mixed>  $present
     * @param  array<string, mixed>  $meta
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    private function page(Builder $query, int $page, callable $present, array $meta): array
    {
        $page = max(1, min(1000, $page));
        $total = (clone $query)->count();
        $rows = $query->orderByDesc('o.created_at')->orderByDesc('o.id')->offset(($page - 1) * self::PER_PAGE)->limit(self::PER_PAGE)->get(['o.*']);

        return ['items' => $rows->map($present)->all(), 'meta' => $meta + ['page' => $page, 'per_page' => self::PER_PAGE, 'total' => $total,
            'has_more' => $page * self::PER_PAGE < $total, 'current_as_of' => now()->toIso8601String()]];
    }

    private static function iso(mixed $value): ?string
    {
        return $value === null ? null : CarbonImmutable::parse((string) $value)->toIso8601String();
    }
}
