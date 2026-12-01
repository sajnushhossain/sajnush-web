<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\SiteSetting;
use App\Rules\SafeUploadFile;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SeoManagerController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $settings = SiteSetting::pluck('value', 'key')->all();

        return Inertia::render('Admin/SeoManager', [
            'seo' => [
                'seo_title' => $settings['seo_title'] ?? ($settings['site_name'] ?? 'SAJNUSH — The Art of Becoming'),
                'seo_description' => $settings['seo_description'] ?? '',
                'seo_keywords' => $settings['seo_keywords'] ?? '',
                'seo_og_image' => $settings['seo_og_image'] ?? '',
                'seo_canonical_url' => $settings['seo_canonical_url'] ?? config('app.url'),
                'seo_og_type' => $settings['seo_og_type'] ?? 'website',
                'seo_og_site_name' => $settings['seo_og_site_name'] ?? ($settings['brand_moniker'] ?? 'AYESHA.SH'),
                'seo_twitter_card' => $settings['seo_twitter_card'] ?? 'summary_large_image',
                'seo_twitter_handle' => $settings['seo_twitter_handle'] ?? '',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'seo_title' => ['required', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:500'],
            'seo_keywords' => ['nullable', 'string', 'max:500'],
            'seo_og_image' => ['nullable', 'string', 'max:500'],
            'seo_canonical_url' => ['nullable', 'url', 'max:500'],
            'seo_og_type' => ['nullable', 'string', 'max:50'],
            'seo_og_site_name' => ['nullable', 'string', 'max:120'],
            'seo_twitter_card' => ['nullable', 'in:summary,summary_large_image'],
            'seo_twitter_handle' => ['nullable', 'string', 'max:60'],
            'og_image_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:5120', SafeUploadFile::image()],
        ]);

        DB::transaction(function () use ($request, $validated) {
            $ogImage = $validated['seo_og_image'] ?? '';
            if ($request->hasFile('og_image_file')) {
                $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('og_image_file'), 'og-share-image');
                $ogImage = $meta['src'];
            }

            $map = [
                'seo_title' => $validated['seo_title'],
                'seo_description' => $validated['seo_description'] ?? '',
                'seo_keywords' => $validated['seo_keywords'] ?? '',
                'seo_og_image' => $ogImage,
                'seo_canonical_url' => $validated['seo_canonical_url'] ?? '',
                'seo_og_type' => $validated['seo_og_type'] ?? 'website',
                'seo_og_site_name' => $validated['seo_og_site_name'] ?? '',
                'seo_twitter_card' => $validated['seo_twitter_card'] ?? 'summary_large_image',
                'seo_twitter_handle' => $validated['seo_twitter_handle'] ?? '',
            ];

            foreach ($map as $key => $value) {
                SiteSetting::set($key, (string) $value, 'seo');
            }
        });

        ActivityLog::log(
            'Content Updated',
            'SeoMetadata',
            $validated['seo_title'],
            'Updated global SEO title, meta description, canonical URL, Open Graph image, and social sharing tags'
        );

        return redirect()->back()->with('success', 'SEO metadata and social sharing settings saved.');
    }
}
