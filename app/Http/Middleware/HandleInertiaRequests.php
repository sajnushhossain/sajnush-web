<?php

namespace App\Http\Middleware;

use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $site = [
            'site_name' => 'SAJNUSH',
            'site_tagline' => 'The Art of Becoming',
            'brand_moniker' => 'AYESHA.SH',
            'author_name' => 'Sajnush Hossain',
            'location_city' => 'Jashore, Bangladesh',
            'contact_email' => 'sajnushhossain.cse@gmail.com',
            'contact_phone' => '+8801949387422',
            'seo_title' => '',
            'seo_keywords' => '',
            'seo_description' => '',
            'seo_og_image' => '',
            'seo_canonical_url' => '',
            'seo_og_type' => 'website',
            'seo_og_site_name' => '',
            'seo_twitter_card' => 'summary_large_image',
            'seo_twitter_handle' => '',
            'footer_copy' => '',
            'site_logo' => null,
        ];

        try {
            if (Schema::hasTable('site_settings')) {
                $dbSettings = SiteSetting::pluck('value', 'key')->all();
                foreach ($site as $key => $default) {
                    if (isset($dbSettings[$key]) && $dbSettings[$key] !== '') {
                        $site[$key] = $dbSettings[$key];
                    }
                }
            }
            if (Schema::hasTable('portfolio_profiles')) {
                $profile = PortfolioProfile::first();
                if ($profile) {
                    if ($profile->full_name) {
                        $site['author_name'] = $profile->full_name;
                    }
                    if ($profile->location) {
                        $site['location_city'] = $profile->location;
                    }
                    if ($profile->email) {
                        $site['contact_email'] = $profile->email;
                    }
                    if ($profile->phone) {
                        $site['contact_phone'] = $profile->phone;
                    }
                }
            }
        } catch (\Throwable $e) {
            // Gracefully fall back during fresh migrations
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'site' => $site,
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
