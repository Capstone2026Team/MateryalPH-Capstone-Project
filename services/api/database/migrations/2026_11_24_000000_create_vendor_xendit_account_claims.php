<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendor_xendit_account_claims', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('vendor_organization_id')->constrained()->restrictOnDelete();
            $table->string('provider_account_id', 128)->unique();
            $table->timestampTz('created_at');
        });

        // Retain every proven TEST association, including accounts on immutable payment attempts.
        $current = DB::table('vendor_payment_accounts')->where('provider', 'XENDIT')->where('environment', 'TEST')
            ->whereNotNull('provider_associated_at')->whereNotNull('provider_account_id')
            ->select('vendor_organization_id', 'provider_account_id');
        $historic = DB::table('payments')->where('environment', 'TEST')->where('account_scope', 'VENDOR_SUB_ACCOUNT')
            ->whereNotNull('vendor_organization_id')->whereNotNull('provider_account_id')->select('vendor_organization_id', 'provider_account_id');
        foreach ($current->union($historic)->cursor() as $row) {
            $existing = DB::table('vendor_xendit_account_claims')->where('provider_account_id', $row->provider_account_id)->first();
            if ($existing !== null && $existing->vendor_organization_id !== $row->vendor_organization_id) {
                throw new RuntimeException('Conflicting historical Xendit associations require review before enabling account changes.');
            }
            if ($existing === null && $row->provider_account_id !== '') {
                DB::table('vendor_xendit_account_claims')->insert(['id' => (string) Str::uuid7(), 'vendor_organization_id' => $row->vendor_organization_id,
                    'provider_account_id' => $row->provider_account_id, 'created_at' => now()]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_xendit_account_claims');
    }
};
