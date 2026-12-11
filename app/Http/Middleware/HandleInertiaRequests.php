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
            'locale' => app()->getLocale(),
            'translations' => fn () => $this->translations(),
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
     * Shared UI strings for the frontend t() helper, nested by group
     * (e.g. translations.nav.courses). English is the complete base; the active
     * locale overlays it, so untranslated keys fall back to English
     * instead of leaking raw keys. Page-body labels live in the 'page' group;
     * longer content copy stays in components until content owners translate it.
     *
     * @return array<string, array<string, string>>
     */
    protected function translations(): array
    {
        $groups = [];

        foreach (['nav', 'auth', 'common', 'portal', 'page'] as $group) {
            $base = trans($group, [], 'en');
            $overlay = trans($group, [], app()->getLocale());
            $merged = array_replace_recursive(
                is_array($base) ? $base : [],
                is_array($overlay) ? $overlay : [],
            );

            $groups[$group] = array_filter($merged, 'is_string');
        }

        return $groups;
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
