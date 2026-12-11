<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /** @var list<string> */
    public const SUPPORTED = ['en', 'my'];

    /**
     * The public UI is Burmese-first today, so guests with no stored
     * preference keep seeing Burmese; English is one switch away.
     */
    public const DEFAULT_LOCALE = 'my';

    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale(self::resolve($request));

        return $next($request);
    }

    public static function resolve(Request $request): string
    {
        $sessionLocale = $request->hasSession() ? $request->session()->get('locale') : null;

        if (is_string($sessionLocale) && in_array($sessionLocale, self::SUPPORTED, true)) {
            return $sessionLocale;
        }

        $user = $request->user();
        // Guard the attribute: pre-migration databases have no users.locale
        // column yet, and reading it must not error.
        $userLocale = $user && array_key_exists('locale', $user->getAttributes())
            ? $user->getAttribute('locale')
            : null;

        if (is_string($userLocale) && in_array($userLocale, self::SUPPORTED, true)) {
            return $userLocale;
        }

        return self::DEFAULT_LOCALE;
    }
}
