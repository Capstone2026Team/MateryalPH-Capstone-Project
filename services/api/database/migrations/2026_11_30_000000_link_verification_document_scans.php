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
        Schema::table('vendor_identity_extractions', function (Blueprint $table): void {
            $table->foreignUuid('back_file_id')->nullable()->constrained('files')->restrictOnDelete();
            // Historical suggestions lacked the current readability and matching gate.
            $table->boolean('readability_checked')->default(false);
        });
        Schema::create('vendor_business_evidence_extractions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('vendor_organization_id')->constrained()->restrictOnDelete();
            $table->foreignUuid('file_id')->constrained()->restrictOnDelete();
            $table->foreignId('requested_by_user_id')->constrained('users')->restrictOnDelete();
            $table->string('requirement_key', 32);
            $table->string('status', 16);
            $table->decimal('confidence', 5, 4)->nullable();
            $table->text('suggestions_encrypted');
            $table->timestampTz('created_at');
            $table->index(['file_id', 'requirement_key', 'id'], 'vendor_business_scan_lookup');
        });
        DB::statement("ALTER TABLE vendor_business_evidence_extractions ADD CONSTRAINT vendor_business_scan_valid CHECK (status IN ('EXTRACTED','FAILED','UNAVAILABLE') AND requirement_key IN ('bir_cor','business_registration','lgu_permit') AND (confidence IS NULL OR confidence BETWEEN 0 AND 1))");
        DB::unprepared('CREATE TRIGGER vendor_business_extractions_immutable BEFORE UPDATE OR DELETE ON vendor_business_evidence_extractions FOR EACH ROW EXECUTE FUNCTION prevent_phase_three_history_mutation()');
        Schema::table('vendor_document_versions', function (Blueprint $table): void {
            $table->foreignUuid('identity_extraction_id')->nullable()->constrained('vendor_identity_extractions')->restrictOnDelete();
            $table->foreignUuid('business_extraction_id')->nullable()->constrained('vendor_business_evidence_extractions')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('vendor_document_versions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('identity_extraction_id');
            $table->dropConstrainedForeignId('business_extraction_id');
        });
        Schema::dropIfExists('vendor_business_evidence_extractions');
        Schema::table('vendor_identity_extractions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('back_file_id');
            $table->dropColumn('readability_checked');
        });
    }
};
