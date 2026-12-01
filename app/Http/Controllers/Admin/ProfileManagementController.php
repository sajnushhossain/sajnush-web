<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateProfileRequest;
use App\Models\ActivityLog;
use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProfileManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $profile = PortfolioProfile::current();

        return Inertia::render('Admin/Profile', [
            'profile' => [
                'full_name' => $profile->full_name,
                'headline' => $profile->headline,
                'bio' => $profile->bio,
                'developer_intro' => $profile->developer_intro,
                'photography_intro' => $profile->photography_intro,
                'creative_philosophy' => $profile->creative_philosophy,
                'portrait_image' => $profile->portrait_image,
                'resume_url' => $profile->resume_url,
                'location' => $profile->location,
                'email' => $profile->email,
                'phone' => $profile->phone,
                'is_available_for_hire' => $profile->is_available_for_hire,

                // Legacy keys mapped for existing UI
                'author_name' => $profile->full_name,
                'brand_moniker' => SiteSetting::get('brand_moniker', 'AYESHA.SH'),
                'location_city' => $profile->location,
                'contact_email' => $profile->email,
                'contact_phone' => $profile->phone,
                'biography_excerpt' => $profile->bio,
                'published_experience' => SiteSetting::get('published_experience', 'Over 5 years crafting resilient web applications and documentary photography.'),
            ],
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $profile = PortfolioProfile::current();

        Gate::authorize('update', $profile);

        $validated = $request->validated();

        $metadataService = app(ImageMetadataService::class);

        $portraitImage = $validated['portrait_image'] ?? $profile->portrait_image;
        if ($request->hasFile('portrait_file')) {
            $meta = $metadataService->storeUploadedFile($request->file('portrait_file'), $validated['full_name']);
            $portraitImage = $meta['src'];
        }

        $resumeUrl = $validated['resume_url'] ?? $profile->resume_url;
        if ($request->hasFile('resume_file')) {
            $resumeUrl = $metadataService->storeUploadedDocument($request->file('resume_file'), 'documents/resumes');
        }

        DB::transaction(function () use ($request, $profile, $validated, $portraitImage, $resumeUrl) {
            $profile->update([
                'full_name' => $validated['full_name'],
                'headline' => $validated['headline'] ?? $profile->headline,
                'bio' => $validated['bio'] ?? $validated['biography_excerpt'] ?? $profile->bio,
                'developer_intro' => $validated['developer_intro'] ?? $profile->developer_intro,
                'photography_intro' => $validated['photography_intro'] ?? $profile->photography_intro,
                'creative_philosophy' => $validated['creative_philosophy'] ?? $profile->creative_philosophy,
                'portrait_image' => $portraitImage,
                'resume_url' => $resumeUrl,
                'location' => $validated['location'] ?? $profile->location,
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? $profile->phone,
                'is_available_for_hire' => $request->boolean('is_available_for_hire', $profile->is_available_for_hire),
            ]);

            // Sync with site_settings table for global template consistency
            SiteSetting::set('author_name', $profile->full_name, 'biography');
            if (! empty($validated['brand_moniker'])) {
                SiteSetting::set('brand_moniker', $validated['brand_moniker'], 'general');
            }
            if (! empty($validated['published_experience'])) {
                SiteSetting::set('published_experience', $validated['published_experience'], 'biography');
            }
            SiteSetting::set('contact_email', $profile->email, 'contact');
            SiteSetting::set('contact_phone', $profile->phone ?? '', 'contact');
            SiteSetting::set('location_city', $profile->location, 'general');
            SiteSetting::set('biography_excerpt', $profile->bio ?? '', 'biography');
            SiteSetting::set('creative_philosophy', $profile->creative_philosophy ?? '', 'biography');
            if ($portraitImage) {
                SiteSetting::set('portrait_image', $portraitImage, 'biography');
            }
            if ($resumeUrl) {
                SiteSetting::set('resume_url', $resumeUrl, 'biography');
            }
        });

        ActivityLog::log('Updated Profile', 'PortfolioProfile', $profile->full_name, 'Personal biography, contact, and philosophy updated');

        return redirect()->back()->with('success', 'Portfolio Profile successfully updated in database.');
    }
}
