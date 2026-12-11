<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Per-user notification channel preferences (notification_preferences
 * table). A missing row means the defaults: email + in-app on, push off.
 * Queued event mail checks emailEnabledFor() in via(), so turning email
 * off actually stops those notifications instead of only hiding UI.
 */
class NotificationPreference extends Model
{
    protected $fillable = [
        'user_id',
        'email_enabled',
        'in_app_enabled',
        'push_enabled',
        'channel_preferences',
    ];

    protected function casts(): array
    {
        return [
            'email_enabled' => 'boolean',
            'in_app_enabled' => 'boolean',
            'push_enabled' => 'boolean',
            'channel_preferences' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Preferences for a user, falling back to defaults without writing. */
    public static function forUser(?User $user): self
    {
        if ($user === null) {
            return new self(['email_enabled' => true, 'in_app_enabled' => true, 'push_enabled' => false]);
        }

        return $user->notificationPreference ?? new self([
            'user_id' => $user->id,
            'email_enabled' => true,
            'in_app_enabled' => true,
            'push_enabled' => false,
        ]);
    }

    /** Whether queued event email may go to this notifiable. */
    public static function emailEnabledFor(object $notifiable): bool
    {
        if (! $notifiable instanceof User) {
            return true;
        }

        return (bool) self::forUser($notifiable)->email_enabled;
    }

    /** @return array{email_enabled: bool, in_app_enabled: bool, push_enabled: bool} */
    public function toSharedArray(): array
    {
        return [
            'email_enabled' => (bool) $this->email_enabled,
            'in_app_enabled' => (bool) $this->in_app_enabled,
            'push_enabled' => (bool) $this->push_enabled,
        ];
    }
}
