<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApiKey extends Model
{
    use HasFactory;

    public const PROVIDERS = ['general', 'youtube', 'zoom', 'payment', 'analytics'];

    protected $fillable = [
        'name',
        'provider',
        'key_value',
        'last_used_at',
        'is_active',
    ];

    /**
     * The stored key_value is a SHA-256 hash (see the mutator below), and
     * it is hidden from array/JSON output so list responses can never
     * leak even the hash.
     */
    protected $hidden = [
        'key_value',
    ];

    protected function casts(): array
    {
        return [
            'last_used_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Keys are self-issued, shown to the admin exactly once, and only
     * ever listed by their last 4 characters, so the plaintext never
     * needs to be recoverable. Assigning key_value therefore stores
     * only hash('sha256', $plain) plus the last 4 characters for
     * display. (Previously the value was stored encrypted, meaning an
     * APP_KEY + database disclosure recovered every key.)
     *
     * Note: assignment always expects the plaintext key; assigning an
     * already-hashed value would hash the hash.
     */
    protected function keyValue(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value) => $value === null || $value === ''
                ? ['key_value' => $value, 'last4' => null]
                : [
                    'key_value' => static::hashKey($value),
                    'last4' => substr($value, -4),
                ],
        );
    }

    public static function hashKey(string $plainKey): string
    {
        return hash('sha256', $plainKey);
    }

    /**
     * Constant-time check of a presented key against the stored hash,
     * for whenever these keys start authenticating external callers
     * (nothing verifies them yet).
     */
    public function matchesKey(string $plainKey): bool
    {
        return $this->key_value !== null
            && hash_equals($this->key_value, static::hashKey($plainKey));
    }

    /**
     * List-safe shape: only the last 4 characters of the key are exposed.
     */
    public function toDisplayArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'provider' => $this->provider,
            'last4' => $this->last4 ?? '',
            'is_active' => $this->is_active,
            'last_used_at' => $this->last_used_at?->toIso8601String(),
            'created' => $this->created_at?->format('Y-m-d') ?? '',
        ];
    }
}
