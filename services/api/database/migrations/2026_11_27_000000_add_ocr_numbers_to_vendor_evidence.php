<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['vendor_pending_documents', 'vendor_document_versions'] as $table) {
            Schema::table($table, function (Blueprint $table): void {
                $table->text('ocr_document_number_encrypted')->nullable();
            });
        }
    }

    public function down(): void
    {
        foreach (['vendor_document_versions', 'vendor_pending_documents'] as $table) {
            Schema::table($table, function (Blueprint $table): void {
                $table->dropColumn('ocr_document_number_encrypted');
            });
        }
    }
};
