<?php

namespace App\Http\Middleware;

use App\Models\Menu;
use App\Modules\Cms\Models\Service;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'services' => fn () => Service::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'slug']),
            'menus' => \Inertia\Inertia::always(fn () => Menu::forNavigation()),
            'flash' => [
                'tracked' => fn () => $request->session()->get('tracked'),
                'success' => fn () => $request->session()->get('success'),
            ],
        ];
    }
}
