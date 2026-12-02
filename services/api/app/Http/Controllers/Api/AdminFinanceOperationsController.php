<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Finance\AdminCommissionBillingReport;
use App\Domain\Finance\FinanceOperationsService;
use App\Domain\Finance\PlatformXenditWallet;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Support\PortalDateRange;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Admin finance KPIs and provider balance; each read is authorized in its domain service. */
final class AdminFinanceOperationsController extends Controller
{
    public function wallet(Request $request, PlatformXenditWallet $wallet): JsonResponse
    {
        $request->validate(['account_id' => ['prohibited'], 'provider_account_id' => ['prohibited'], 'for_user_id' => ['prohibited']]);

        return ApiResponse::success($wallet->show($request))->header('Cache-Control', 'private, no-store');
    }

    public function kpis(Request $request, FinanceOperationsService $finance): JsonResponse
    {
        $input = $request->validate(PortalDateRange::rules($request));

        return ApiResponse::success($finance->kpis($request, $input['from'] ?? null, $input['to'] ?? null));
    }

    public function commissionBillingReport(Request $request, AdminCommissionBillingReport $report): JsonResponse
    {
        $input = $request->validate(['year' => ['required', 'integer', 'between:2000,9999']]);

        return ApiResponse::success($report->forYear($request, (int) $input['year']))->header('Cache-Control', 'private, no-store');
    }
}
