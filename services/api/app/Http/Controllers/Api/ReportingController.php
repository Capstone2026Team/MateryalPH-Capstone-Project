<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Reporting\DocumentExportService;
use App\Domain\Reporting\OrderDocumentService;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Support\PortalDateRange;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class ReportingController extends Controller
{
    public function index(Request $request, DocumentExportService $service): JsonResponse
    {
        $input = $request->validate(['page' => ['sometimes', 'integer', 'min:1'], 'type' => ['sometimes', Rule::in(DocumentExportService::TYPES)],
            'resource_id' => ['sometimes', 'uuid'], 'format' => ['sometimes', Rule::in(['PDF', 'CSV'])]] + PortalDateRange::rules($request));
        $query = DB::table('data_exports')->where('requested_by_user_id', $request->user()->getKey())->whereIn('export_type', DocumentExportService::TYPES)->orderByDesc('id');
        foreach (['type' => 'export_type', 'resource_id' => 'resource_id', 'format' => 'format'] as $filter => $column) {
            if (isset($input[$filter])) {
                $query->where($column, $input[$filter]);
            }
        }
        PortalDateRange::apply($query, 'created_at', $input);
        $page = $query->paginate(25, ['*'], 'page', $input['page'] ?? 1);
        $rows = [];
        foreach ($page->items() as $export) {
            if ($service->allowed($export)) {
                $rows[] = $service->present($export);
            }
        }

        return ApiResponse::success($rows, ['has_more' => $page->hasMorePages()]);
    }

    public function request(Request $request, DocumentExportService $service): JsonResponse
    {
        $input = $request->validate(['type' => ['required', Rule::in(DocumentExportService::TYPES)], 'format' => ['required', Rule::in(['PDF', 'CSV'])],
            'resource_id' => ['nullable', 'uuid', 'required_unless:type,MATERIALS_ANALYTICS,AUDIT_LOG,GEO_ANALYTICS,TRANSACTION_HISTORY,EARNINGS'], 'purpose' => ['required', 'string', 'min:10', 'max:500'],
            'filters' => ['sometimes', 'array:preset_days,start_date,end_date,radius_km,category_id,q,psgc_code,psgc_version_id,actor,actor_role,action,resource_type,organization_id,result,correlation_id,reason,from,to,dataset,area,granularity,procurement_type,material_id,fulfillment_method,payment_method,order_state,tab,status,statement_state,date_basis,view,search,states,statuses,overdue'],
            'filters.preset_days' => ['sometimes', 'integer', Rule::in([7, 30, 90])], 'filters.start_date' => ['sometimes', 'date_format:Y-m-d'], 'filters.end_date' => ['sometimes', 'date_format:Y-m-d'],
            'filters.radius_km' => ['sometimes', 'integer', 'between:1,50'], 'filters.category_id' => ['sometimes', 'uuid'], 'filters.q' => ['sometimes', 'string', 'max:100'],
            'filters.psgc_code' => ['sometimes', 'string', 'max:16'], 'filters.psgc_version_id' => ['sometimes', 'uuid']]);

        return ApiResponse::success($service->request($request, $input), status: 202);
    }

    public function download(Request $request, string $exportId, DocumentExportService $service): StreamedResponse
    {
        return $service->download($request, $exportId);
    }

    public function orderDocuments(Request $request, string $orderId, OrderDocumentService $documents): JsonResponse
    {
        $order = $documents->authorize($request, $orderId);

        return ApiResponse::success($documents->references($order, $request->user()->account_type));
    }

    public function downloadOrderDocument(Request $request, string $orderId, string $kind, OrderDocumentService $documents): StreamedResponse
    {
        return $documents->download($request, $orderId, $kind);
    }
}
