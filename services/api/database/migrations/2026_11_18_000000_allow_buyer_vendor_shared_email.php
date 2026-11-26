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
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['email']);
            $table->unique(['id', 'account_type']);
        });
        DB::statement('DROP INDEX users_email_normalized_unique');
        // Admin addresses occupy both namespaces, including concurrent registrations.
        DB::statement("CREATE UNIQUE INDEX users_buyer_email_normalized_unique ON users (LOWER(email)) WHERE account_type IN ('BUYER', 'ADMIN')");
        DB::statement("CREATE UNIQUE INDEX users_vendor_email_normalized_unique ON users (LOWER(email)) WHERE account_type IN ('VENDOR', 'ADMIN')");

        Schema::table('external_identities', function (Blueprint $table): void {
            $table->string('account_type', 16)->nullable();
            $table->dropUnique(['provider', 'provider_subject']);
        });
        DB::statement('UPDATE external_identities SET account_type = users.account_type FROM users WHERE users.id = external_identities.user_id');
        DB::statement('ALTER TABLE external_identities ALTER COLUMN account_type SET NOT NULL');
        Schema::table('external_identities', function (Blueprint $table): void {
            $table->unique(['provider', 'provider_subject', 'account_type'], 'external_identities_provider_subject_account_type_unique');
            $table->foreign(['user_id', 'account_type'])->references(['id', 'account_type'])->on('users')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        // Restoring global uniqueness must fail atomically if shared identities exist.
        DB::statement('CREATE UNIQUE INDEX users_email_normalized_unique ON users (LOWER(email))');
        Schema::table('users', function (Blueprint $table): void {
            $table->unique('email');
        });
        Schema::table('external_identities', function (Blueprint $table): void {
            $table->unique(['provider', 'provider_subject']);
            $table->dropForeign(['user_id', 'account_type']);
            $table->dropUnique('external_identities_provider_subject_account_type_unique');
            $table->dropColumn('account_type');
        });
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['id', 'account_type']);
        });
        DB::statement('DROP INDEX users_buyer_email_normalized_unique');
        DB::statement('DROP INDEX users_vendor_email_normalized_unique');
    }
};
