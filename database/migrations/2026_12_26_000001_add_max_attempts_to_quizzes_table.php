<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quizzes', function (Blueprint $table) {
            // Null = unlimited attempts (existing quizzes unchanged).
            // When set, it caps completed attempts per student; the
            // best score still counts for pass/certificate checks.
            $table->unsignedInteger('max_attempts')->nullable()->after('time_limit');
        });
    }

    public function down(): void
    {
        Schema::table('quizzes', function (Blueprint $table) {
            $table->dropColumn('max_attempts');
        });
    }
};
