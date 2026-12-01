<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContentRevision;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Support\ExhibitionConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class HomepageManagerController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $profile = PortfolioProfile::current();
        $projects = Project::orderBy('sort_order')->latest('id')->get([
            'id', 'slug', 'title', 'category', 'image', 'is_featured', 'is_published', 'publish_status', 'sort_order',
        ]);
        $collections = PhotoCollection::withCount('publishedPhotographs')->orderBy('sort_order')->get([
            'id', 'slug', 'title', 'subtitle', 'cover_image', 'is_published', 'publish_status', 'sort_order',
        ]);
        $photographs = Photograph::orderByDesc('is_featured')->orderBy('sort_order')->latest('id')->take(60)->get();
        $photographs->each->setPreloadedUsageReferences([]);

        $settings = SiteSetting::pluck('value', 'key')->all();
        $exhibition = ExhibitionConfig::fromSettings($settings);

        return Inertia::render('Admin/HomepageManager', [
            'homepage' => [
                'hero_project_id' => ! empty($settings['homepage_hero_project_id']) ? (int) $settings['homepage_hero_project_id'] : null,
                'featured_collection_id' => ! empty($settings['homepage_featured_collection_id']) ? (int) $settings['homepage_featured_collection_id'] : null,
                'homepage_intro' => $settings['homepage_intro'] ?? ($profile->bio ?? ''),
                'headline' => $profile->headline ?? '',
                'developer_intro' => $profile->developer_intro ?? '',
                'photography_intro' => $profile->photography_intro ?? '',
                'featured_project_ids' => $projects->where('is_featured', true)->pluck('id')->values()->all(),
                'featured_photograph_ids' => $photographs->where('is_featured', true)->pluck('id')->values()->all(),
                // Exhibition Scene Order & Per-Section Visibility
                'scene_order' => $exhibition['scene_order'],
                'scene_visibility' => $exhibition['scene_visibility'],
                // Living Architecture 3D & Animation Configuration (persisted in SiteSetting)
                'anim_enabled' => ($settings['anim_enabled'] ?? '1') !== '0',
                'anim_quality' => $settings['anim_quality'] ?? 'auto',
                'anim_scrub_inertia' => isset($settings['anim_scrub_inertia']) ? (float) $settings['anim_scrub_inertia'] : 0.85,
                'anim_fragment_density' => isset($settings['anim_fragment_density']) ? (float) $settings['anim_fragment_density'] : 1.0,
                'anim_parallax_strength' => isset($settings['anim_parallax_strength']) ? (float) $settings['anim_parallax_strength'] : 0.42,
                'anim_lighting_mood' => $settings['anim_lighting_mood'] ?? 'gallery_quartz',
                'anim_ambient_float' => ($settings['anim_ambient_float'] ?? '1') !== '0',
                'anim_mobile_fallback' => ($settings['anim_mobile_fallback'] ?? '1') !== '0',
                'anim_reduced_motion_mode' => $exhibition['anim_reduced_motion_mode'],
            ],
            'projects' => $projects,
            'collections' => $collections,
            'photographs' => $photographs->map(fn (Photograph $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'collection_slug' => $p->collection_slug,
                'thumbnail_url' => $p->thumbnail_url,
                'is_featured' => $p->is_featured,
                'is_published' => $p->is_published,
                'publish_status' => $p->publish_status,
            ])->values(),
            'recentRevisionsCount' => ContentRevision::where('content_type', 'homepage')->count(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'hero_project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'featured_collection_id' => ['nullable', 'integer', 'exists:photo_collections,id'],
            'homepage_intro' => ['nullable', 'string', 'max:2000'],
            'headline' => ['nullable', 'string', 'max:255'],
            'developer_intro' => ['nullable', 'string', 'max:2000'],
            'photography_intro' => ['nullable', 'string', 'max:2000'],
            'featured_project_ids' => ['nullable', 'array'],
            'featured_project_ids.*' => ['integer', 'exists:projects,id'],
            'featured_photograph_ids' => ['nullable', 'array'],
            'featured_photograph_ids.*' => ['integer', 'exists:photographs,id'],
            // Exhibition Scene Order & Per-Section Visibility
            'scene_order' => ['nullable', 'array'],
            'scene_order.*' => ['string', Rule::in(ExhibitionConfig::SCENE_KEYS)],
            'scene_visibility' => ['nullable', 'array'],
            'scene_visibility.*' => ['boolean'],
            // Living Architecture Animation Configuration
            'anim_enabled' => ['nullable', 'boolean'],
            'anim_quality' => ['nullable', 'in:auto,high,balanced,minimal'],
            'anim_scrub_inertia' => ['nullable', 'numeric', 'min:0.2', 'max:2.0'],
            'anim_fragment_density' => ['nullable', 'numeric', 'min:0.35', 'max:1.0'],
            'anim_parallax_strength' => ['nullable', 'numeric', 'min:0', 'max:1.0'],
            'anim_lighting_mood' => ['nullable', 'in:gallery_quartz,obsidian_monolith,dramatic_chiaroscuro'],
            'anim_ambient_float' => ['nullable', 'boolean'],
            'anim_mobile_fallback' => ['nullable', 'boolean'],
            'anim_reduced_motion_mode' => ['nullable', Rule::in(ExhibitionConfig::REDUCED_MOTION_MODES)],
        ], [
            'scene_order.*.in' => 'Each exhibition scene key must be a valid museum room.',
            'anim_quality.in' => 'Render quality must be auto, high, balanced, or minimal.',
            'anim_lighting_mood.in' => 'Select a supported studio lighting mood.',
            'anim_reduced_motion_mode.in' => 'Select a valid reduced-motion fallback mode.',
        ]);

        if (isset($validated['scene_visibility'])) {
            $anyVisible = false;
            foreach (ExhibitionConfig::SCENE_KEYS as $key) {
                if (! empty($validated['scene_visibility'][$key])) {
                    $anyVisible = true;
                    break;
                }
            }
            if (! $anyVisible) {
                throw ValidationException::withMessages([
                    'scene_visibility' => 'At least one exhibition scene must remain visible on the homepage.',
                ]);
            }
        }

        DB::transaction(function () use ($validated, $request) {
            $profile = PortfolioProfile::current();

            // Capture pre-update revision snapshot for safe rollback
            $trackedKeys = [
                'homepage_hero_project_id',
                'homepage_featured_collection_id',
                'homepage_intro',
                'homepage_scene_order',
                'homepage_scene_visibility',
                'anim_enabled',
                'anim_quality',
                'anim_scrub_inertia',
                'anim_fragment_density',
                'anim_parallax_strength',
                'anim_lighting_mood',
                'anim_ambient_float',
                'anim_mobile_fallback',
                'anim_reduced_motion_mode',
            ];
            ContentRevision::record('homepage', $profile->id, 'Homepage Scene & Animation Configuration', [
                'profile' => $profile->only(['headline', 'developer_intro', 'photography_intro']),
                'settings' => SiteSetting::whereIn('key', $trackedKeys)->pluck('value', 'key')->all(),
            ], 'updated');

            SiteSetting::set(
                'homepage_hero_project_id',
                ! empty($validated['hero_project_id']) ? (string) $validated['hero_project_id'] : '',
                'homepage'
            );
            SiteSetting::set(
                'homepage_featured_collection_id',
                ! empty($validated['featured_collection_id']) ? (string) $validated['featured_collection_id'] : '',
                'homepage'
            );
            SiteSetting::set(
                'homepage_intro',
                trim((string) ($validated['homepage_intro'] ?? '')),
                'homepage'
            );

            // Persist Exhibition Scene Order & Per-Scene Visibility
            if (! empty($validated['scene_order'])) {
                $normalizedOrder = array_values(array_unique($validated['scene_order']));
                foreach (ExhibitionConfig::SCENE_KEYS as $key) {
                    if (! in_array($key, $normalizedOrder, true)) {
                        $normalizedOrder[] = $key;
                    }
                }
                SiteSetting::set('homepage_scene_order', json_encode($normalizedOrder), 'homepage');
            }
            if (isset($validated['scene_visibility'])) {
                $normalizedVisibility = [];
                foreach (ExhibitionConfig::SCENE_KEYS as $key) {
                    $normalizedVisibility[$key] = ! empty($validated['scene_visibility'][$key]);
                }
                SiteSetting::set('homepage_scene_visibility', json_encode($normalizedVisibility), 'homepage');
            }

            // Persist Living Architecture Animation Config if present
            if ($request->has('anim_enabled')) {
                SiteSetting::set('anim_enabled', $request->boolean('anim_enabled') ? '1' : '0', 'animation');
            }
            if (! empty($validated['anim_quality'])) {
                SiteSetting::set('anim_quality', $validated['anim_quality'], 'animation');
            }
            if (array_key_exists('anim_scrub_inertia', $validated) && $validated['anim_scrub_inertia'] !== null) {
                SiteSetting::set('anim_scrub_inertia', (string) $validated['anim_scrub_inertia'], 'animation');
            }
            if (array_key_exists('anim_fragment_density', $validated) && $validated['anim_fragment_density'] !== null) {
                SiteSetting::set('anim_fragment_density', (string) $validated['anim_fragment_density'], 'animation');
            }
            if (array_key_exists('anim_parallax_strength', $validated) && $validated['anim_parallax_strength'] !== null) {
                SiteSetting::set('anim_parallax_strength', (string) $validated['anim_parallax_strength'], 'animation');
            }
            if (! empty($validated['anim_lighting_mood'])) {
                SiteSetting::set('anim_lighting_mood', $validated['anim_lighting_mood'], 'animation');
            }
            if ($request->has('anim_ambient_float')) {
                SiteSetting::set('anim_ambient_float', $request->boolean('anim_ambient_float') ? '1' : '0', 'animation');
            }
            if ($request->has('anim_mobile_fallback')) {
                SiteSetting::set('anim_mobile_fallback', $request->boolean('anim_mobile_fallback') ? '1' : '0', 'animation');
            }
            if (! empty($validated['anim_reduced_motion_mode'])) {
                SiteSetting::set('anim_reduced_motion_mode', $validated['anim_reduced_motion_mode'], 'animation');
            }

            $profile->update([
                'headline' => $validated['headline'] ?? $profile->headline,
                'developer_intro' => $validated['developer_intro'] ?? $profile->developer_intro,
                'photography_intro' => $validated['photography_intro'] ?? $profile->photography_intro,
            ]);

            if ($request->has('featured_project_ids')) {
                $featuredProjectIds = $validated['featured_project_ids'] ?? [];
                Project::query()->update(['is_featured' => false]);
                if (! empty($featuredProjectIds)) {
                    Project::whereIn('id', $featuredProjectIds)->update(['is_featured' => true]);
                }
            }

            if ($request->has('featured_photograph_ids')) {
                $featuredPhotoIds = $validated['featured_photograph_ids'] ?? [];
                Photograph::query()->update(['is_featured' => false]);
                if (! empty($featuredPhotoIds)) {
                    Photograph::whereIn('id', $featuredPhotoIds)->update(['is_featured' => true]);
                }
            }
        });

        ActivityLog::log(
            'Content Updated',
            'HomepageFeature',
            'Homepage Scene & Animation Config',
            'Updated homepage curation, Living Architecture 3D animation config, and recorded revision snapshot'
        );

        return redirect()->back()->with('success', 'Homepage scene, featured curation, and 3D animation configuration saved.');
    }
}
