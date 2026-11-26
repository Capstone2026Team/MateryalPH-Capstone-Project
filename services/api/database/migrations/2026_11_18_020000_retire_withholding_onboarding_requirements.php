<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // Keep the same grant holders for the separate commission-credit proposal workflow.
        DB::table('permissions')->insertOrIgnore(['id' => (string) Str::uuid7(), 'code' => 'finance.propose_fee_credits', 'description' => 'Propose a commission fee credit for independent approval.', 'created_at' => now(), 'updated_at' => now()]);
        $permission = DB::table('permissions')->where('code', 'finance.propose_fee_credits')->value('id');
        $roles = DB::table('role_permissions as rp')->join('permissions as p', 'p.id', '=', 'rp.permission_id')->where('p.code', 'finance.review_tax')->pluck('rp.platform_role_id');
        foreach ($roles as $role) {
            DB::table('role_permissions')->insertOrIgnore(['id' => (string) Str::uuid7(), 'platform_role_id' => $role, 'permission_id' => $permission, 'created_at' => now(), 'updated_at' => now()]);
        }

        // Retain reviewed documents and every financial/audit record. Only current checklist participation changes.
        DB::table('vendor_onboarding_requirements')->where('requirement_key', 'tax_relief_evidence')->where('is_current', true)
            ->update(['is_current' => false, 'blocking' => false, 'updated_at' => now()]);
        DB::table('vendor_onboarding_steps')->where('requirement_key', 'tax_relief_evidence')->where('is_current', true)
            ->update(['is_current' => false, 'updated_at' => now()]);
    }

    public function down(): void
    {
        // Re-enabling an obsolete requirement could block already approved stores; restoration needs a new policy.
    }
};
