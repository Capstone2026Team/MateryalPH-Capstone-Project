<?php

declare(strict_types=1);

namespace App\Domain\Finance;

use App\Domain\Identity\AuditRecorder;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Operations\AdminAccess;
use App\Domain\Payments\PaymentChannelCatalog;
use App\Domain\Payments\PaymentPresenter;
use App\Domain\Payments\PaymentReconciliationService;
use App\Domain\Payments\RefundService;
use App\Support\PortalDateRange;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Admin finance APIs on the existing finance.* permissions: the payment log, the finance work queue (reconciliation
 * exceptions, payment mismatches, late captures, unresolved overlap, threshold adjustments, base reviews, overdue
 * statements, fee-credit proposals), FIN-04A accumulators with their status history, statements and the TEST
 * channel fee schedule. Review decisions keep preparer and reviewer distinct. Raw TINs never appear; the masked
 * value and the taxpayer key suffix are shown instead.
 */
final class AdminFinanceService
{
    public const PER_PAGE = 25;

    public const COMMISSION_PAYMENT_STATUSES = ['PAID', 'PAID_PARTIALLY_REFUNDED', 'PAID_REFUND_PENDING', 'PAID_REFUNDED', 'PAID_REFUND_FAILED'];

    public function __construct(
        private readonly FinanceAccess $access,
        private readonly StatementService $statements,
        private readonly CommissionService $commission,
        private readonly PaymentChannelCatalog $channels,
        private readonly PaymentPresenter $presenter,
        private readonly AuditRecorder $audit,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function payments(Request $request, array $filters): array
    {
        $this->access->admin($request, 'finance.view');
        $commissionOnly = ! empty($filters['commission_only']);
        $billingPeriod = $commissionOnly && ($filters['date_basis'] ?? null) === 'BILLING_PERIOD';
        $query = DB::table('payments as p')->leftJoin('orders as o', 'o.id', '=', 'p.order_id')->leftJoin('fee_statements as s', 's.id', '=', 'p.fee_statement_id')
            ->leftJoin('vendor_organizations as v', 'v.id', '=', 'p.vendor_organization_id')
            ->leftJoinSub(RefundService::paymentTotals(), 'refund_totals', 'refund_totals.source_payment_id', '=', 'p.id')
            ->when($commissionOnly, fn (Builder $q) => $q->where('p.state', 'PAID')->where('p.purpose', 'PLATFORM_FEE_PAYMENT')->where('p.account_scope', 'PLATFORM_ACCOUNT')->where('p.late_capture', false))
            ->when($commissionOnly && isset($filters['status']), function (Builder $q) use ($filters): void {
                $refunded = 'COALESCE(refund_totals.refunded_centavos, 0)';
                $pending = 'COALESCE(refund_totals.pending_count, 0)';
                $failed = 'COALESCE(refund_totals.failed_count, 0)';
                $q->whereRaw(match ($filters['status']) {
                    'PAID_REFUNDED' => "$refunded >= p.total_centavos",
                    'PAID_REFUND_PENDING' => "$refunded < p.total_centavos AND $pending > 0",
                    'PAID_REFUND_FAILED' => "$refunded < p.total_centavos AND $pending = 0 AND $failed > 0",
                    'PAID_PARTIALLY_REFUNDED' => "$refunded > 0 AND $refunded < p.total_centavos AND $pending = 0 AND $failed = 0",
                    default => "$refunded = 0 AND $pending = 0 AND $failed = 0",
                });
            })
            ->when($filters['state'] ?? null, fn (Builder $q, string $state) => $q->where('p.state', $state))
            ->when($filters['purpose'] ?? null, fn (Builder $q, string $purpose) => $q->where('p.purpose', $purpose))
            ->when($filters['evidence_origin'] ?? null, fn (Builder $q, string $origin) => $q->where('p.evidence_origin', $origin))
            ->when($filters['reconciliation_state'] ?? null, fn (Builder $q, string $state) => $q->where('p.reconciliation_state', $state))
            ->orderByDesc($commissionOnly ? 'p.paid_at' : 'p.created_at')->orderByDesc('p.id')->select(['p.*', 'o.reference as order_reference', 's.statement_reference', 'v.store_name', 'refund_totals.refunded_centavos', 'refund_totals.pending_count', 'refund_totals.failed_count']);

        if ($billingPeriod) {
            $query->addSelect(['s.period_start', 's.period_end'])->whereNotNull('s.period_start');
            PortalDateRange::apply($query, 's.period_start', $filters, true);
        } else {
            PortalDateRange::apply($query, $commissionOnly ? 'p.paid_at' : 'p.created_at', $filters);
        }
        if (isset($filters['search'])) {
            $query->where(fn (Builder $search) => $search->where('v.store_name', 'ilike', '%'.$filters['search'].'%')->orWhere('s.statement_reference', 'ilike', '%'.$filters['search'].'%'));
        }
        if ($commissionOnly && isset($filters['statuses'])) {
            $statuses = explode(',', (string) $filters['statuses']);
            if (array_diff($statuses, self::COMMISSION_PAYMENT_STATUSES) !== []) {
                throw new AuthenticationException('VALIDATION_FAILED', 'Choose valid payment statuses.', 422);
            }
            $query->where(function (Builder $q) use ($statuses): void {
                foreach ($statuses as $status) {
                    $refunded = 'COALESCE(refund_totals.refunded_centavos, 0)';
                    $pending = 'COALESCE(refund_totals.pending_count, 0)';
                    $failed = 'COALESCE(refund_totals.failed_count, 0)';
                    $q->orWhereRaw(match ($status) {
                        'PAID_REFUNDED' => "$refunded >= p.total_centavos",
                        'PAID_REFUND_PENDING' => "$refunded < p.total_centavos AND $pending > 0",
                        'PAID_REFUND_FAILED' => "$refunded < p.total_centavos AND $pending = 0 AND $failed > 0",
                        'PAID_PARTIALLY_REFUNDED' => "$refunded > 0 AND $refunded < p.total_centavos AND $pending = 0 AND $failed = 0",
                        default => "$refunded = 0 AND $pending = 0 AND $failed = 0",
                    });
                }
            });
        }

        return $this->page($query, (int) ($filters['page'] ?? 1), fn (object $row): array => $this->presenter->attempt($row, false) + [
            'reference' => (string) ($row->order_reference ?? $row->statement_reference ?? ''), 'vendor_name' => (string) ($row->store_name ?? ''),
            'reconciliation_state' => (string) $row->reconciliation_state, 'gateway_mode' => (string) $row->gateway_mode, 'late_capture' => (bool) $row->late_capture,
            'account_scope' => (string) $row->account_scope, 'provider_session_reference' => $row->provider_session_id === null ? null : '…'.substr((string) $row->provider_session_id, -6),
            'refunded_centavos' => min((int) $row->total_centavos, (int) ($row->refunded_centavos ?? 0)),
            'net_collected_centavos' => $row->state === 'PAID' ? max(0, (int) $row->total_centavos - (int) ($row->refunded_centavos ?? 0)) : 0,
            'refund_pending_count' => (int) ($row->pending_count ?? 0), 'refund_failed_count' => (int) ($row->failed_count ?? 0),
        ] + ($billingPeriod ? ['period_start' => (string) $row->period_start, 'period_end' => (string) $row->period_end] : []));
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function reviewItems(Request $request, array $filters): array
    {
        $this->access->admin($request, 'finance.view');
        $query = DB::table('finance_review_items as i')->leftJoin('vendor_organizations as v', 'v.id', '=', 'i.vendor_organization_id')
            ->whereIn('i.kind', FinanceReviewItems::ACTIVE_KINDS)
            ->where('i.state', $filters['state'] ?? 'OPEN')->when($filters['kind'] ?? null, fn (Builder $q, string $kind) => $q->where('i.kind', $kind))
            ->orderByDesc('i.created_at')->select(['i.*', 'v.store_name']);

        PortalDateRange::apply($query, 'i.created_at', $filters);

        return $this->page($query, (int) ($filters['page'] ?? 1), static fn (object $row): array => [
            'id' => (string) $row->id, 'kind' => (string) $row->kind, 'state' => (string) $row->state, 'reason_code' => (string) $row->reason_code, 'summary' => (string) $row->summary,
            'vendor' => $row->vendor_organization_id === null ? null : ['id' => (string) $row->vendor_organization_id, 'name' => (string) ($row->store_name ?? '')],
            'source_type' => (string) $row->source_type, 'source_id' => (string) $row->source_id, 'expected' => json_decode((string) $row->expected, true) ?: (object) [],
            'reported' => json_decode((string) $row->reported, true) ?: (object) [], 'resolution' => $row->resolution, 'created_at' => self::iso($row->created_at), 'resolved_at' => self::iso($row->resolved_at),
        ]);
    }

    public function resolveItem(Request $request, string $itemId, string $resolution): void
    {
        $adminId = $this->access->admin($request, 'finance.record_external_evidence');
        DB::transaction(function () use ($request, $itemId, $resolution, $adminId): void {
            $item = DB::table('finance_review_items')->whereIn('kind', FinanceReviewItems::ACTIVE_KINDS)->where('id', Str::isUuid($itemId) ? $itemId : '00000000-0000-0000-0000-000000000000')->lockForUpdate()->first();
            if ($item === null || $item->state !== 'OPEN') {
                throw new AuthenticationException('REVIEW_ITEM_NOT_OPEN', 'This finance work item is not open.', 409);
            }
            if ($item->kind === 'FEE_CREDIT_PROPOSAL') {
                throw new AuthenticationException('REVIEW_ITEM_NEEDS_DECISION', 'Resolve this item through its commission-credit approval.', 409);
            }
            DB::table('finance_review_items')->whereIn('kind', FinanceReviewItems::ACTIVE_KINDS)->where('id', $itemId)->update(['state' => 'RESOLVED', 'resolution' => mb_substr($resolution, 0, 2000), 'resolved_by_user_id' => $adminId, 'resolved_at' => now(), 'updated_at' => now()]);
            $this->audit->account($request, 'FINANCE_REVIEW_ITEM_RESOLVED', 'FINANCE_REVIEW_ITEM', $itemId, after: ['kind' => $item->kind, 'reason_code' => $item->reason_code]);
        });
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    public function statementsList(Request $request, array $filters): array
    {
        $this->access->admin($request, 'finance.view');
        $query = DB::table('fee_statements as s')->join('vendor_organizations as v', 'v.id', '=', 's.vendor_organization_id')
            ->when($filters['state'] ?? null, fn (Builder $q, string $state) => $q->where('s.state', $state))
            // Overdue debt: issued balances past their due date (a receivable task, never a Buyer cancellation).
            ->when(! empty($filters['overdue']), fn (Builder $q) => $q->whereIn('s.state', ['ISSUED', 'PARTIALLY_PAID'])->where('s.outstanding_centavos', '>', 0)->where('s.due_on', '<', CarbonImmutable::now('Asia/Manila')->toDateString()))->orderByDesc('s.period_start')->orderByDesc('s.created_at')->select(['s.*', 'v.store_name']);

        PortalDateRange::apply($query, ($filters['date_basis'] ?? null) === 'BILLING_PERIOD' ? 's.period_start' : 's.issued_on', $filters, true);
        if (isset($filters['search'])) {
            $query->where(fn (Builder $search) => $search->where('v.store_name', 'ilike', '%'.$filters['search'].'%')->orWhere('s.statement_reference', 'ilike', '%'.$filters['search'].'%'));
        }
        if (isset($filters['states'])) {
            $states = explode(',', (string) $filters['states']);
            if (array_diff($states, ['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'VOIDED']) !== []) {
                throw new AuthenticationException('VALIDATION_FAILED', 'Choose valid statement statuses.', 422);
            }
            $query->whereIn('s.state', $states);
        }
        $totals = (clone $query)->reorder()->select([])->selectRaw('COALESCE(SUM(s.charges_centavos), 0) AS charges_centavos, COALESCE(SUM(s.credits_centavos), 0) AS credits_centavos, COALESCE(SUM(GREATEST(0, s.charges_centavos - s.credits_centavos)), 0) AS after_credits_centavos, COALESCE(SUM(s.outstanding_centavos), 0) AS outstanding_centavos')->first();

        $result = $this->page($query, (int) ($filters['page'] ?? 1), static fn (object $row): array => VendorFinanceService::statementView($row) + ['vendor_name' => (string) $row->store_name,
            'email' => app(CommissionEmails::class)->summary('STATEMENT', (string) $row->id),
            'line_count' => DB::table('fee_statement_lines')->where('fee_statement_id', $row->id)->count(), 'approved_at' => self::iso($row->approved_at),
            'invoice_heading' => (string) $row->invoice_heading, 'invoice_message' => (string) $row->invoice_message]);
        $result['meta']['totals'] = array_map('intval', (array) $totals);

        return $result;
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array<string, mixed>
     */
    public function statement(Request $request, string $id, array $input): array
    {
        $this->access->admin($request, 'finance.view');
        $statement = DB::table('fee_statements as s')->join('vendor_organizations as v', 'v.id', '=', 's.vendor_organization_id')->where('s.id', $id)->first(['s.*', 'v.store_name']);
        if ($statement === null) {
            throw new AuthenticationException('STATEMENT_NOT_FOUND', 'This statement is unavailable.', 404);
        }
        $lines = DB::table('fee_statement_lines as l')->leftJoin('fee_assessments as f', 'f.id', '=', 'l.fee_assessment_id')->leftJoin('orders as o', 'o.id', '=', 'f.order_id')
            ->where('l.fee_statement_id', $id)->orderBy('l.created_at')->orderBy('l.id');
        $rates = (clone $lines)->reorder()->where('l.line_type', 'EARNED_COMMISSION')->groupBy('f.commission_basis_points')
            ->selectRaw('f.commission_basis_points, SUM(f.commission_basis_centavos) AS basis_centavos, SUM(l.amount_centavos) AS commission_centavos')->get()
            ->map(fn (object $row): array => ['rate_label' => CommissionPolicyService::percent((int) $row->commission_basis_points), 'basis_centavos' => (int) $row->basis_centavos, 'commission_centavos' => (int) $row->commission_centavos])->all();

        return VendorFinanceService::statementView($statement) + ['vendor_name' => $statement->store_name, 'issued_at' => self::iso($statement->issued_at), 'issuance_origin' => $statement->issuance_origin,
            'tax_breakdown' => CommissionStatementTax::forStatement($statement),
            'can_resend' => app(AdminAccess::class)->allows($request, 'finance.approve_statements'), 'can_export' => app(AdminAccess::class)->allows($request, 'finance.export'),
            'rate_breakdown' => $rates, 'emails' => app(CommissionEmails::class)->activity('STATEMENT', $id),
            'lines' => $this->page($lines->select(['l.*', 'o.reference', 'f.commission_basis_points']), (int) ($input['page'] ?? 1), fn (object $line): array => ['id' => $line->id, 'type' => $line->line_type, 'description' => $line->description, 'amount_centavos' => (int) $line->amount_centavos, 'order_reference' => $line->reference]),
            'payments' => $this->page(DB::table('payments')->where('fee_statement_id', $id)->orderByDesc('created_at')->orderByDesc('id'), (int) ($input['payments_page'] ?? 1), fn (object $payment): array => $this->presenter->attempt($payment, false))];
    }

    /** @param array{lock_version: int, invoice_heading: string, invoice_message: ?string} $input
     * @return array<string, mixed> */
    public function updateStatementInvoice(Request $request, string $statementId, array $input): array
    {
        $this->access->admin($request, 'finance.approve_statements');

        return app(AdminAccess::class)->idempotent($request, 'STATEMENT_INVOICE_UPDATE:'.$statementId, function () use ($request, $statementId, $input): array {
            $statement = DB::table('fee_statements')->where('id', $statementId)->lockForUpdate()->first();
            if ($statement === null) {
                throw new AuthenticationException('STATEMENT_NOT_FOUND', 'This statement is unavailable.', 404);
            }
            if ($statement->state !== 'DRAFT' || $statement->issued_invoice_snapshot !== null) {
                throw new AuthenticationException('STATEMENT_NOT_DRAFT', 'Issued invoice copies are fixed. Only a draft invoice can be edited.', 409);
            }
            if ((int) $statement->lock_version !== (int) $input['lock_version']) {
                throw new AuthenticationException('VERSION_CONFLICT', 'This statement changed. Refresh before editing its invoice.', 409);
            }
            $copy = ['invoice_heading' => trim($input['invoice_heading']), 'invoice_message' => trim($input['invoice_message'] ?? '')];
            DB::table('fee_statements')->where('id', $statementId)->update($copy + ['lock_version' => (int) $statement->lock_version + 1, 'updated_at' => now()]);
            $this->audit->account($request, 'FEE_STATEMENT_INVOICE_EDITED', 'FEE_STATEMENT', $statementId,
                before: ['lock_version' => (int) $statement->lock_version], after: ['lock_version' => (int) $statement->lock_version + 1]);
            $updated = DB::table('fee_statements')->where('id', $statementId)->first();

            return VendorFinanceService::statementView($updated) + $copy;
        })['result'];
    }

    public function draftStatements(Request $request): int
    {
        $this->access->admin($request, 'finance.approve_statements');

        return $this->statements->draftMonthly(CarbonImmutable::now());
    }

    /** @return array<string, mixed> */
    public function approveStatement(Request $request, string $statementId, int $lockVersion): array
    {
        $adminId = $this->access->admin($request, 'finance.approve_statements');
        $statement = $this->statements->approve($statementId, $adminId, $lockVersion);
        $this->audit->account($request, 'FEE_STATEMENT_APPROVED', 'FEE_STATEMENT', $statementId, after: ['state' => $statement->state, 'due_on' => $statement->due_on]);

        return VendorFinanceService::statementView($statement);
    }

    /** @param array{fee_assessment_id: string, returned_exclusive_centavos: int, reason: string} $input */
    public function proposeFeeCredit(Request $request, array $input): string
    {
        $adminId = $this->access->admin($request, 'finance.propose_fee_credits');
        $id = $this->commission->proposeCredit($input['fee_assessment_id'], (int) $input['returned_exclusive_centavos'], $input['reason'], $adminId);
        $this->audit->account($request, 'FEE_CREDIT_PROPOSED', 'FINANCE_REVIEW_ITEM', $id, after: ['fee_assessment_id' => $input['fee_assessment_id']]);

        return $id;
    }

    public function approveFeeCredit(Request $request, string $proposalId): string
    {
        $adminId = $this->access->admin($request, 'finance.approve_statements');
        $id = $this->commission->approveCredit($proposalId, $adminId, (string) ($request->attributes->get('correlation_id') ?? Str::uuid7()));
        $this->audit->account($request, 'FEE_CREDIT_APPROVED', 'FEE_ADJUSTMENT', $id);

        return $id;
    }

    /** @return list<array<string, mixed>> */
    public function channelFees(Request $request): array
    {
        $this->access->admin($request, 'finance.view');

        return array_map(static fn (object $row): array => ['code' => (string) $row->channel_code, 'display_name' => (string) $row->display_name, 'kind' => (string) $row->channel_kind,
            'version' => (int) $row->version, 'rate_ppm' => (int) $row->rate_ppm, 'fixed_centavos' => (int) $row->fixed_centavos, 'fee_vat_basis_points' => (int) $row->fee_vat_basis_points,
            'rate_includes_vat' => (bool) $row->rate_includes_vat, 'refund_supported' => (bool) $row->refund_supported, 'enabled' => (bool) $row->enabled, 'disabled_reason' => $row->disabled_reason,
            'source_type' => (string) $row->source_type, 'source_reference' => (string) $row->source_reference, 'effective_from' => self::iso($row->effective_from)], $this->channels->versions());
    }

    /** @return array<string, int> */
    public function runReconciliation(Request $request): array
    {
        $this->access->admin($request, 'finance.view');
        $counts = app(PaymentReconciliationService::class)->sweep();
        $this->audit->account($request, 'PAYMENT_RECONCILIATION_RUN', 'PAYMENT', null, after: $counts);

        return $counts;
    }

    /**
     * @param  callable(object): array<string, mixed>  $present
     * @return array{items: list<array<string, mixed>>, meta: array<string, mixed>}
     */
    private function page(Builder $query, int $page, callable $present): array
    {
        $page = max(1, min(1000, $page));
        $total = (clone $query)->count();
        $rows = $query->offset(($page - 1) * self::PER_PAGE)->limit(self::PER_PAGE)->get();

        return ['items' => $rows->map($present)->values()->all(), 'meta' => ['page' => $page, 'per_page' => self::PER_PAGE, 'total' => $total, 'has_more' => $page * self::PER_PAGE < $total]];
    }

    private static function iso(mixed $value): ?string
    {
        return $value === null ? null : CarbonImmutable::parse((string) $value)->toIso8601String();
    }
}
