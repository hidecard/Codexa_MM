<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Locale resolution (Myanmar-first):
 *  1. the signed-in user's saved preference (user_preferences.locale,
 *     then users.locale) — this is how an admin keeps English;
 *  2. the guest `locale` cookie set by the language switcher;
 *  3. admin / super-admin accounts default to English;
 *  4. everyone else (public + student) gets config('app.locale'),
 *     which defaults to 'my'. Fallback stays 'en' (config/app.php).
 */
class SetLocale
{
    /** @var list<string> */
    public const SUPPORTED = ['my', 'en'];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        $preferred = $user?->preferences?->locale ?? $user?->locale ?? $request->cookie('locale');

        if (is_string($preferred) && in_array($preferred, self::SUPPORTED, true)) {
            App::setLocale($preferred);
        } elseif ($user && $user->hasAnyRole(['admin', 'super-admin'])) {
            App::setLocale('en');
        } else {
            $default = (string) config('app.locale', 'my');
            App::setLocale(in_array($default, self::SUPPORTED, true) ? $default : 'my');
        }

        return $next($request);
    }
}
