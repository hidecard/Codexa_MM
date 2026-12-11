<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * User::$fillable already listed `theme` and the /api/v1 profile
     * endpoint validates/persists/returns it, but the column never
     * existed (only user_preferences.theme did) — add it, mirroring
     * the locale column fix. Nullable: null means "no stored
     * preference" (system default).
     */
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'theme')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('theme', 10)->nullable()->after('locale');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'theme')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('theme');
            });
        }
    }
};
