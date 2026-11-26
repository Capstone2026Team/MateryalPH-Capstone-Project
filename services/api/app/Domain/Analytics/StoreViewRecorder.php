<?php

declare(strict_types=1);

namespace App\Domain\Analytics;

use App\Domain\Geography\BuyerProfiles;
use App\Domain\Geography\PublicVendorProjection;
use App\Domain\Identity\AuthenticationException;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class StoreViewRecorder
{
    public function __construct(private readonly BuyerProfiles $buyers, private readonly PublicVendorProjection $stores) {}

    public function record(Request $request, string $organizationId): void
    {
        $buyerId = $this->buyers->idFor($request);
        if (! $this->stores->members()->where('o.id', $organizationId)->exists()) {
            throw new AuthenticationException('STORE_NOT_FOUND', 'Store Profile is unavailable.', 404);
        }

        $at = CarbonImmutable::now('UTC');
        DB::table('store_view_days')->insertOrIgnore([
            'vendor_organization_id' => $organizationId,
            'view_date' => $at->setTimezone('Asia/Manila')->toDateString(),
            'buyer_profile_id' => $buyerId,
            'first_viewed_at' => $at,
        ]);
    }
}
