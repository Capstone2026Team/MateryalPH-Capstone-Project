<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Analytics\StoreViewRecorder;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class BuyerStoreViewController extends Controller
{
    public function __invoke(Request $request, string $storeId, StoreViewRecorder $views): JsonResponse
    {
        $request->validate(['buyer_profile_id' => ['prohibited'], 'view_date' => ['prohibited'], 'vendor_organization_id' => ['prohibited']]);
        $views->record($request, $storeId);

        return ApiResponse::success(['recorded' => true]);
    }
}
