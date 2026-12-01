<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Rules\SafeUploadFile;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SettingsManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $settings = SiteSetting::pluck('value', 'key');
        $socialLinks = SocialLink::orderBy('sort_order')->get();

        return Inertia::render('Admin/Settings', [
            'settings' => $settings,
            'socialLinks' => $socialLinks,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'site_name' => ['nullable', 'string', 'max:255'],
            'site_tagline' => ['nullable', 'string', 'max:255'],
            'author_name' => ['nullable', 'string', 'max:255'],
            'brand_moniker' => ['nullable', 'string', 'max:100'],
            'location_city' => ['nullable', 'string', 'max:255'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:100'],
            'seo_keywords' => ['nullable', 'string'],
            'seo_description' => ['nullable', 'string'],
            'footer_copy' => ['nullable', 'string'],
            'github_url' => ['nullable', 'url:http,https', 'max:255'],
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            'theme_background' => ['nullable', 'string', 'max:20'],
            'theme_card_surface' => ['nullable', 'string', 'max:20'],
            'logo_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:5120', SafeUploadFile::image()],
            'social_links' => ['nullable', 'array'],
            'social_links.*.id' => ['nullable', 'integer', 'exists:social_links,id'],
            'social_links.*.platform' => ['required_with:social_links', 'string', 'max:80'],
            'social_links.*.url' => ['required_with:social_links', 'url:http,https', 'max:255'],
            'social_links.*.label' => ['nullable', 'string', 'max:120'],
            'social_links.*.is_active' => ['nullable', 'boolean'],
            'social_links.*._delete' => ['nullable', 'boolean'],
        ], [
            'contact_email.email' => 'Please enter a valid contact email address.',
            'github_url.url' => 'GitHub URL must be a valid http:// or https:// link.',
            'linkedin_url.url' => 'LinkedIn URL must be a valid http:// or https:// link.',
            'social_links.*.platform.required_with' => 'Every social link must include a platform name.',
            'social_links.*.url.required_with' => 'Every social link must include a valid destination URL.',
            'social_links.*.url.url' => 'Every social link must use a valid http:// or https:// URL.',
        ]);

        DB::transaction(function () use ($request, $validated) {
            if ($request->hasFile('logo_file')) {
                $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('logo_file'), 'site-logo');
                SiteSetting::set('site_logo', $meta['src'], 'general');
            }

            foreach ($validated as $key => $val) {
                if (! in_array($key, ['logo_file', 'social_links'], true) && $val !== null) {
                    SiteSetting::set($key, (string) $val, 'general');
                }
            }

            // Keep PortfolioProfile contact coordinates synchronized with Website Settings
            $profileUpdates = [];
            if (array_key_exists('contact_email', $validated) && $validated['contact_email'] !== null) {
                $profileUpdates['email'] = $validated['contact_email'];
            }
            if (array_key_exists('contact_phone', $validated) && $validated['contact_phone'] !== null) {
                $profileUpdates['phone'] = $validated['contact_phone'];
            }
            if (array_key_exists('location_city', $validated) && $validated['location_city'] !== null) {
                $profileUpdates['location'] = $validated['location_city'];
            }
            if (array_key_exists('author_name', $validated) && ! empty($validated['author_name'])) {
                $profileUpdates['full_name'] = $validated['author_name'];
            }
            if (! empty($profileUpdates)) {
                PortfolioProfile::current()->update($profileUpdates);
            }

            // Create, update, or remove validated social links if provided in payload
            if (! empty($validated['social_links']) && is_array($validated['social_links'])) {
                $nextSort = (int) (SocialLink::max('sort_order') ?? 0) + 1;
                foreach ($validated['social_links'] as $sl) {
                    if (! empty($sl['id'])) {
                        if (! empty($sl['_delete'])) {
                            SocialLink::where('id', $sl['id'])->delete();
                        } else {
                            SocialLink::where('id', $sl['id'])->update([
                                'platform' => $sl['platform'] ?? '',
                                'url' => $sl['url'] ?? '',
                                'label' => $sl['label'] ?? null,
                                'is_active' => ! empty($sl['is_active']),
                            ]);
                        }
                    } elseif (empty($sl['_delete']) && ! empty($sl['platform']) && ! empty($sl['url'])) {
                        SocialLink::create([
                            'platform' => $sl['platform'],
                            'url' => $sl['url'],
                            'label' => $sl['label'] ?? null,
                            'is_active' => ! empty($sl['is_active']),
                            'sort_order' => $nextSort++,
                        ]);
                    }
                }
            }
        });

        ActivityLog::log('Updated System Settings', 'SiteSetting', 'Global Site Parameters', 'Configuration and branding synchronized in database');

        return redirect()->back()->with('success', 'System settings and social links updated successfully.');
    }
}
