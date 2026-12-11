<?php

namespace App\Http\Controllers;

use App\Models\NotificationPreference;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NotificationPreferenceController extends Controller
{
    /** Update the signed-in user's own notification channel preferences. */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email_enabled' => ['required', 'boolean'],
            'in_app_enabled' => ['required', 'boolean'],
            'push_enabled' => ['sometimes', 'boolean'],
        ]);

        NotificationPreference::updateOrCreate(
            ['user_id' => $request->user()->id],
            $validated,
        );

        return back()->with('success', 'Notification preferences saved.');
    }
}
