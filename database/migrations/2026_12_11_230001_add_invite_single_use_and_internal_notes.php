<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // SHA-256 hash of the single-use staff invite token (M4).
            // Cleared on acceptance so the emailed link cannot be replayed.
            $table->string('invite_token_hash', 64)->nullable();
            $table->timestamp('invite_accepted_at')->nullable();
        });

        Schema::table('project_updates', function (Blueprint $table) {
            // Internal notes are staff-only; client portal queries exclude them.
            $table->boolean('is_internal')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['invite_token_hash', 'invite_accepted_at']);
        });

        Schema::table('project_updates', function (Blueprint $table) {
            $table->dropColumn('is_internal');
        });
    }
};
