<?php

namespace App\Http\Controllers;

use App\Http\Middleware\SetLocale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LocaleController extends Controller
{
    /** Switch UI language; persists to session and, when signed in, the user. */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'string', Rule::in(SetLocale::SUPPORTED)],
        ]);

        $request->session()->put('locale', $validated['locale']);
        app()->setLocale($validated['locale']);

        $user = $request->user();
        if ($user && array_key_exists('locale', $user->getAttributes())) {
            $user->forceFill(['locale' => $validated['locale']])->save();
        }

        return back();
    }
}
