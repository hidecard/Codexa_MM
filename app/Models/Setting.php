<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $fillable = ['key', 'value', 'type', 'group'];

    /**
     * Settings are read on hot paths (homepage, checkout, maintenance
     * check) and change rarely, so reads are cached forever and busted
     * on every write through this model. A row inserted directly in the
     * database, bypassing the model, needs a manual cache clear.
     */
    protected static function booted(): void
    {
        static::saved(fn (Setting $setting) => static::forgetCached($setting));
        static::deleted(fn (Setting $setting) => static::forgetCached($setting));
    }

    protected static function forgetCached(Setting $setting): void
    {
        Cache::forget('setting:'.$setting->key);
        Cache::forget('setting-group:'.$setting->group);

        $originalGroup = $setting->getOriginal('group');
        if ($originalGroup !== null && $originalGroup !== $setting->group) {
            Cache::forget('setting-group:'.$originalGroup);
        }
    }

    /**
     * Read a setting, decoded according to its stored type.
     * Returns $default when the key does not exist.
     */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        // Sentinel wrapper: "missing" must be cacheable too, and callers
        // pass different defaults for the same missing key.
        $cached = Cache::rememberForever('setting:'.$key, function () use ($key) {
            $setting = static::query()->where('key', $key)->first();

            return $setting
                ? ['exists' => true, 'value' => static::decode($setting->value, $setting->type)]
                : ['exists' => false, 'value' => null];
        });

        return $cached['exists'] ? $cached['value'] : $default;
    }

    /**
     * Write a setting, encoding the value and inferring its type.
     */
    public static function setValue(string $key, mixed $value, string $group = 'general'): static
    {
        $setting = static::query()->updateOrCreate(
            ['key' => $key],
            [
                'value' => static::encode($value),
                'type' => static::inferType($value),
                'group' => $group,
            ],
        );

        // The saved event already busts these; forget explicitly as well
        // so the write path is correct even if model events are muted.
        Cache::forget('setting:'.$key);
        Cache::forget('setting-group:'.$group);

        return $setting;
    }

    /**
     * Ensure every key in $defaults exists, creating missing ones.
     * $defaults is [key => ['value' => mixed, 'group' => string]].
     */
    public static function ensureDefaults(array $defaults): void
    {
        $existing = static::query()->whereIn('key', array_keys($defaults))->pluck('key')->all();

        foreach ($defaults as $key => $definition) {
            if (! in_array($key, $existing, true)) {
                static::setValue($key, $definition['value'], $definition['group'] ?? 'general');
            }
        }
    }

    /**
     * Read all settings of a group as [key => decoded value].
     */
    public static function valuesForGroup(string $group): array
    {
        return Cache::rememberForever('setting-group:'.$group, fn () => static::query()
            ->where('group', $group)->get()
            ->mapWithKeys(fn (Setting $setting) => [
                $setting->key => static::decode($setting->value, $setting->type),
            ])->all());
    }

    protected static function inferType(mixed $value): string
    {
        if (is_bool($value)) {
            return 'boolean';
        }

        if (is_int($value)) {
            return 'integer';
        }

        if (is_array($value)) {
            return 'json';
        }

        return 'string';
    }

    protected static function encode(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_bool($value)) {
            return $value ? '1' : '0';
        }

        if (is_array($value)) {
            return json_encode($value);
        }

        return (string) $value;
    }

    protected static function decode(?string $value, string $type): mixed
    {
        return match ($type) {
            'boolean' => $value === '1' || $value === 'true',
            'integer' => $value === null ? null : (int) $value,
            'json' => $value === null ? null : json_decode($value, true),
            default => $value,
        };
    }
}
