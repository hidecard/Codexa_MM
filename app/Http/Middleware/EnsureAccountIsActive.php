<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAccountIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->status !== 'active') {
            if ($request->is('api/*')) {
                // Suspended accounts lose API access immediately, even
                // with a previously issued Sanctum token.
                return response()->json([
                    'success' => false,
                    'error' => ['code' => 'account_inactive', 'message' => 'Your account is not currently active.'],
                ], 403);
            }

            auth()->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'Your account is not currently active. Please contact Codexa MM support.',
            ]);
        }

        return $next($request);
    }
}
