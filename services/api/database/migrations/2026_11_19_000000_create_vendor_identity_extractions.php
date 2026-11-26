<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendor_identity_extractions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('vendor_organization_id')->constrained()->restrictOnDelete();
            $table->foreignUuid('file_id')->constrained()->restrictOnDelete();
            $table->foreignId('requested_by_user_id')->constrained('users')->restrictOnDelete();
            $table->string('id_type', 24);
            $table->string('provider', 24)->default('TESSERACT');
            $table->string('status', 16);
            $table->decimal('confidence', 5, 4)->nullable();
            $table->text('suggestions_encrypted');
            $table->timestampTz('created_at');
            $table->index(['file_id', 'id_type']);
        });
        DB::statement("ALTER TABLE vendor_identity_extractions ADD CONSTRAINT vendor_identity_extractions_status_check CHECK (status IN ('EXTRACTED','FAILED','UNAVAILABLE','UNSUPPORTED') AND (confidence IS NULL OR confidence BETWEEN 0 AND 1))");
        DB::statement("ALTER TABLE vendor_identity_extractions ADD CONSTRAINT vendor_identity_extractions_type_check CHECK (id_type IN ('NATIONAL_ID','DRIVERS_LICENSE','PASSPORT','UMID'))");
        DB::unprepared('CREATE TRIGGER vendor_identity_extractions_immutable BEFORE UPDATE OR DELETE ON vendor_identity_extractions FOR EACH ROW EXECUTE FUNCTION prevent_phase_three_history_mutation()');
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_identity_extractions');
    }
};
