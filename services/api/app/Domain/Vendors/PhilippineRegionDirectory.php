<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

final class PhilippineRegionDirectory
{
    public function mapping(): Builder
    {
        $regions = $this->currentRegions()->select('id', 'code', 'code as region_code', 'name as region_name');

        return DB::query()->fromRaw(<<<SQL
(WITH RECURSIVE regions AS (
    {$regions->toSql()}
    UNION ALL
    SELECT a.id, a.code, r.region_code, r.region_name
    FROM psgc_areas a JOIN regions r ON a.parent_id = r.id
) SELECT code, region_code, region_name FROM regions) AS region_mapping
SQL, $regions->getBindings());
    }

    /** @return list<array{code: string, name: string}> */
    public function options(): array
    {
        return $this->currentRegions()->orderBy('name')->get(['code', 'name'])
            ->map(fn (object $row): array => ['code' => $row->code, 'name' => $row->name])->all();
    }

    private function currentRegions(): Builder
    {
        $version = DB::table('psgc_versions')->select('id')->where('effective_on', '<=', DB::raw('CURRENT_DATE'))
            ->where('status', '<>', 'RETIRED')->orderByRaw("(status = 'ACTIVE') DESC")->orderByDesc('effective_on')->orderByDesc('id')->limit(1);

        return DB::table('psgc_areas')->where('level', 'REGION')->where('psgc_version_id', $version);
    }
}
