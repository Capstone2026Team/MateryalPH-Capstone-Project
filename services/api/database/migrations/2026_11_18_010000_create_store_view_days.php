<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Behavioural analytics only: one Buyer per store per Manila day, with no device or location data.
        Schema::create('store_view_days', function (Blueprint $table): void {
            $table->foreignUuid('vendor_organization_id')->constrained()->restrictOnDelete();
            $table->date('view_date');
            $table->foreignUuid('buyer_profile_id')->constrained()->cascadeOnDelete();
            $table->timestampTz('first_viewed_at');
            $table->primary(['vendor_organization_id', 'view_date', 'buyer_profile_id']);
            $table->index('buyer_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_view_days');
    }
};
