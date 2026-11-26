<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE physical_payment_records DROP CONSTRAINT physical_payment_evidence_check');
        DB::statement(<<<'SQL'
ALTER TABLE physical_payment_records ADD CONSTRAINT physical_payment_evidence_check CHECK (
    amount_centavos = 0
    OR (record_kind = 'ONLINE_BALANCE_CREDIT' AND online_payment_id IS NOT NULL)
    OR (record_kind <> 'ONLINE_BALANCE_CREDIT' AND recorded_by_user_id IS NOT NULL
        AND (record_kind = 'COLLECTION' OR evidence_file_id IS NOT NULL))
)
SQL);
    }

    public function down(): void
    {
        if (DB::table('physical_payment_records')->where('record_kind', 'COLLECTION')->where('amount_centavos', '<>', 0)->whereNull('evidence_file_id')->exists()) {
            throw new RuntimeException('Cannot require receipts again while retained collections without receipt evidence exist.');
        }

        DB::statement('ALTER TABLE physical_payment_records DROP CONSTRAINT physical_payment_evidence_check');
        DB::statement("ALTER TABLE physical_payment_records ADD CONSTRAINT physical_payment_evidence_check CHECK (amount_centavos = 0 OR (record_kind = 'ONLINE_BALANCE_CREDIT' AND online_payment_id IS NOT NULL) OR (record_kind <> 'ONLINE_BALANCE_CREDIT' AND evidence_file_id IS NOT NULL AND recorded_by_user_id IS NOT NULL))");
    }
};
