<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Finance\FinanceAccess;
use App\Domain\Finance\VendorCommissionService;
use App\Domain\Finance\VendorFinanceReviewService;
use App\Domain\Finance\VendorFinanceService;
use App\Domain\Finance\VendorXenditAccountManager;
use App\Domain\Finance\VendorXenditWallet;
use App\Domain\Identity\AuthenticationException;
use App\Domain\Payments\PaymentAttemptService;
use App\Domain\Payments\PaymentPresenter;
use App\Domain\Payments\PaymentReconciliationService;
use App\Domain\Payments\PhysicalPaymentService;
use App\Domain\Settings\PlatformSettings;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeVendorXenditAccountRequest;
use App\Http\Requests\VerifyVendorXenditAccountRequest;
use App\Support\PortalDateRange;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Vendor finance. Store-wide finance routes are Owner-only in the domain (FinanceAccess); order-scoped physical
 * payment recording and online-balance approval follow the operational order permissions instead.
 */
final class VendorFinanceController extends Controller
{
    public function __construct(private readonly VendorFinanceService $finance, private readonly FinanceAccess $access) {}

    public function overview(Request $request): JsonResponse
    {
        return ApiResponse::success($this->finance->overview($request));
    }

    public function commissions(Request $request, VendorCommissionService $commissions): JsonResponse
    {
        $input = $request->validate(['page' => ['sometimes', 'integer', 'between:1,1000'], 'history_page' => ['sometimes', 'integer', 'between:1,1000']]);
        $result = $commissions->monitor($request, (int) ($input['page'] ?? 1), (int) ($input['history_page'] ?? 1));

        return ApiResponse::success($result['data'], $result['meta'])->header('Cache-Control', 'private, no-store');
    }

    /** Owner-only audited reveal of the store's own full TIN; never cached. */
    public function revealTin(Request $request): JsonResponse
    {
        return ApiResponse::success($this->finance->revealTin($request))->header('Cache-Control', 'private, no-store')->header('Referrer-Policy', 'no-referrer');
    }

    /** Owner-only FIN-10 review status for this store: statements, tax adjustments, evidence and open reviews. */
    public function reviews(Request $request, VendorFinanceReviewService $reviews): JsonResponse
    {
        return ApiResponse::success($reviews->reviews($request));
    }

    public function updatePhysicalPayments(Request $request): JsonResponse
    {
        $input = $request->validate(['lock_version' => ['required', 'integer', 'min:0'], 'cod_enabled' => ['required', 'boolean'], 'in_store_enabled' => ['required', 'boolean']]);

        /** @var array{lock_version: int, cod_enabled: bool, in_store_enabled: bool} $input */
        return ApiResponse::success($this->finance->updatePhysicalPayments($request, $input));
    }

    public function transactions(Request $request): JsonResponse
    {
        $filters = $request->validate(['tab' => ['sometimes', Rule::in(VendorFinanceService::TABS)], 'page' => ['sometimes', 'integer', 'between:1,1000'], 'status' => ['sometimes', Rule::in(VendorFinanceService::PAYMENT_STATUSES)],
            'statement_state' => ['sometimes', Rule::in(VendorFinanceService::STATEMENT_FILTERS)]] + PortalDateRange::rules($request));
        $result = $this->finance->transactions($request, $filters);

        return ApiResponse::success($result['items'], $result['meta']);
    }

    public function export(Request $request): StreamedResponse
    {
        $input = $request->validate(['tab' => ['required', Rule::in(VendorFinanceService::TABS)], 'status' => ['sometimes', Rule::in(VendorFinanceService::PAYMENT_STATUSES)],
            'statement_state' => ['sometimes', Rule::in(VendorFinanceService::STATEMENT_FILTERS)]] + PortalDateRange::rules($request));

        return $this->finance->export($request, (string) $input['tab'], $input);
    }

    public function earnings(Request $request): JsonResponse
    {
        $filters = $request->validate(PortalDateRange::rules($request));

        return ApiResponse::success($this->finance->earnings($request, $filters));
    }

    public function monthlyEarnings(Request $request): JsonResponse
    {
        $input = $request->validate(['year' => ['sometimes', 'integer', 'min:2000', 'max:2100']]);

        return ApiResponse::success($this->finance->monthlyEarnings($request, isset($input['year']) ? (int) $input['year'] : null))
            ->header('Cache-Control', 'private, no-store');
    }

    public function wallet(Request $request, VendorXenditWallet $wallet): JsonResponse
    {
        $input = $request->validate(['year' => ['sometimes', 'integer', 'min:2000', 'max:2100']]);

        return ApiResponse::success($wallet->show($request, isset($input['year']) ? (int) $input['year'] : null))
            ->header('Cache-Control', 'private, no-store');
    }

    public function statement(Request $request, string $statementId): JsonResponse
    {
        return ApiResponse::success($this->finance->statement($request, $statementId));
    }

    public function verifyXenditAccount(VerifyVendorXenditAccountRequest $request, VendorXenditAccountManager $accounts): JsonResponse
    {
        return ApiResponse::success($accounts->verify($request, (string) $request->validated('provider_account_id')))
            ->header('Cache-Control', 'private, no-store');
    }

    public function changeXenditAccount(ChangeVendorXenditAccountRequest $request, VendorXenditAccountManager $accounts): JsonResponse
    {
        return ApiResponse::success($accounts->change($request, ['provider_account_id' => (string) $request->validated('provider_account_id'),
            'lock_version' => (int) $request->validated('lock_version'), 'confirmed' => true]))->header('Cache-Control', 'private, no-store');
    }

    public function payStatement(Request $request, string $statementId, PaymentAttemptService $payments): JsonResponse
    {
        $scope = $this->access->owner($request, 'finance.pay');
        $input = $request->validate(['channel_code' => ['required', 'string', 'max:32'], 'amount_centavos' => ['sometimes', 'nullable', 'integer', 'min:1']]);
        /** @var array{channel_code: string, amount_centavos?: int|null} $input */
        $result = $payments->createForStatement($request, $scope['organization_id'], $statementId, $input);

        return ApiResponse::success($result['attempt'], ['replayed' => $result['replayed']], $result['replayed'] ? 200 : 201);
    }

    public function payment(Request $request, string $paymentId, PaymentPresenter $presenter): JsonResponse
    {
        return ApiResponse::success($presenter->attempt($this->ownedPayment($request, $paymentId), true));
    }

    public function refreshPayment(Request $request, string $paymentId, PaymentPresenter $presenter, PaymentReconciliationService $reconciliation): JsonResponse
    {
        $payment = $this->ownedPayment($request, $paymentId);
        if (in_array($payment->state, ['CREATING', 'PENDING', 'UNCERTAIN'], true)) {
            $reconciliation->reconcile((string) $payment->id);
        }

        return ApiResponse::success($presenter->attempt(DB::table('payments')->where('id', $payment->id)->first(), true));
    }

    public function recordPhysical(Request $request, string $orderId, PhysicalPaymentService $physical): JsonResponse
    {
        $input = $request->validate(['amount_centavos' => ['required', 'integer', 'min:1'], 'received_at' => ['sometimes', 'date'], 'note' => ['sometimes', 'nullable', 'string', 'max:500'],
            'file' => ['sometimes', 'file', 'max:'.PlatformSettings::current()->uploadKb('case_evidence')]]);
        $file = $request->file('file');

        /** @var array{amount_centavos: int, received_at?: string, note?: ?string} $input */
        return ApiResponse::success($physical->record($request, $orderId, $input, $file instanceof UploadedFile ? $file : null), status: 201);
    }

    public function confirmHandoverCash(Request $request, string $orderId, PhysicalPaymentService $physical): JsonResponse
    {
        $request->validate(['file' => ['sometimes', 'file', 'max:'.PlatformSettings::current()->uploadKb('case_evidence')]]);
        $file = $request->file('file');

        return ApiResponse::success($physical->confirmHandover($request, $orderId, $file instanceof UploadedFile ? $file : null), status: 201);
    }

    public function approveOnlineBalance(Request $request, string $orderId, PhysicalPaymentService $physical): JsonResponse
    {
        $physical->approveOnlineBalance($request, $orderId);

        return ApiResponse::success(['approved' => true]);
    }

    private function ownedPayment(Request $request, string $paymentId): object
    {
        $scope = $this->access->owner($request);
        $payment = Str::isUuid($paymentId) ? DB::table('payments')->where('id', $paymentId)->where('vendor_organization_id', $scope['organization_id'])->where('purpose', 'PLATFORM_FEE_PAYMENT')->first() : null;

        return $payment ?? throw new AuthenticationException('PAYMENT_NOT_FOUND', 'This payment is unavailable.', 404);
    }
}
