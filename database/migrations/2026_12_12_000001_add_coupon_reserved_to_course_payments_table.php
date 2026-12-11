<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Coupon uses are now reserved (used_count incremented) when an order
     * is placed, not when an admin approves the payment (security review
     * M7). This flag marks payments whose coupon use is already counted,
     * so approval does not double-count and rejection can release it.
     * Existing rows default to false: their use is still counted on
     * approval exactly as before.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('course_payments', 'coupon_reserved')) {
            Schema::table('course_payments', function (Blueprint $table) {
                $table->boolean('coupon_reserved')->default(false)->after('coupon_code');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('course_payments', 'coupon_reserved')) {
            Schema::table('course_payments', function (Blueprint $table) {
                $table->dropColumn('coupon_reserved');
            });
        }
    }
};
