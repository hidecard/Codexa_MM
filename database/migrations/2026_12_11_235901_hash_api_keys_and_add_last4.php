<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * API keys were stored encrypted (recoverable with APP_KEY + DB access)
 * even though they are shown once and only ever listed by last 4.
 * Convert existing rows to hash('sha256', $plain) + last4, matching the
 * ApiKey model mutator. Rows that cannot be decrypted (e.g. APP_KEY was
 * rotated) are hashed as-is so no recoverable value remains; such keys
 * were already unusable and should be regenerated.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('api_keys', function (Blueprint $table) {
            $table->string('last4', 4)->nullable()->after('key_value');
        });

        DB::table('api_keys')->orderBy('id')->each(function ($row) {
            $stored = (string) $row->key_value;

            // Already a SHA-256 hex hash (e.g. re-run after a partial
            // deploy): nothing recoverable to convert.
            if (preg_match('/\A[0-9a-f]{64}\z/', $stored) === 1) {
                return;
            }

            $plain = null;
            try {
                $plain = Crypt::decryptString($stored);
            } catch (Throwable) {
                try {
                    $decrypted = Crypt::decrypt($stored);
                    $plain = is_string($decrypted) ? $decrypted : null;
                } catch (Throwable) {
                    $plain = null;
                }
            }

            DB::table('api_keys')->where('id', $row->id)->update([
                'key_value' => hash('sha256', $plain ?? $stored),
                'last4' => $plain !== null && $plain !== '' ? substr($plain, -4) : null,
            ]);
        });
    }

    public function down(): void
    {
        // Hashing is one-way: key_value cannot be restored to the old
        // encrypted plaintext. Only the display column is dropped;
        // existing keys keep working by hash comparison / last4 is lost.
        Schema::table('api_keys', function (Blueprint $table) {
            $table->dropColumn('last4');
        });
    }
};
