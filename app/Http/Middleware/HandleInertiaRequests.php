<?php

namespace App\Http\Middleware;

use App\Models\NotificationPreference;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'site' => [
                'name' => config('app.name', 'Codexa MM'),
                'url' => rtrim(config('app.url', 'http://localhost'), '/'),
            ],
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'roles' => $request->user()->getRoleNames(),
                    'permissions' => $request->user()->getAllPermissions()->pluck('name'),
                ] : null,
            ],
            'ziggy' => fn () => [
                ...$this->ziggyRoutes(),
                'location' => $request->url(),
            ],
            'notification_preferences' => fn () => $request->user()
                ? NotificationPreference::forUser($request->user())->toSharedArray()
                : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }

    /**
     * Get Ziggy route definitions, gracefully degrading when route
     * reflection fails (e.g. SerializableClosure not installed).
     *
     * @return array<string, mixed>
     */
    protected function ziggyRoutes(): array
    {
        try {
            return (new Ziggy)->toArray();
        } catch (\ReflectionException) {
            return [];
        }
    }
}
