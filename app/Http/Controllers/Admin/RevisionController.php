<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContentRevision;
use App\Models\PhotoCollection;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RevisionController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        $type = trim((string) $request->query('type', 'all'));

        $query = ContentRevision::query()->latest('id');
        if ($type !== '' && $type !== 'all') {
            $query->where('content_type', $type);
        }

        $revisions = $query->take(80)->get();

        $counts = ContentRevision::query()
            ->selectRaw('content_type, count(*) as total')
            ->groupBy('content_type')
            ->pluck('total', 'content_type')
            ->all();

        return Inertia::render('Admin/Revisions', [
            'revisions' => $revisions,
            'activeType' => $type,
            'counts' => $counts,
        ]);
    }

    public function restore(ContentRevision $revision): RedirectResponse
    {
        Gate::authorize('access-admin');

        $snapshot = $revision->snapshot ?? [];
        if (empty($snapshot)) {
            return redirect()->back()->with('error', 'Revision snapshot is empty and cannot be restored.');
        }

        $restoredLabel = $revision->title;

        DB::transaction(function () use ($revision, $snapshot) {
            if ($revision->content_type === 'project' && $revision->content_id) {
                $project = Project::findOrFail($revision->content_id);
                ContentRevision::record('project', $project->id, $project->title, $project->toArray(), 'pre_restore');

                $project->update([
                    'title' => $snapshot['title'] ?? $project->title,
                    'category' => $snapshot['category'] ?? $project->category,
                    'role' => $snapshot['role'] ?? $project->role,
                    'description' => $snapshot['description'] ?? $project->description,
                    'objectives' => $snapshot['objectives'] ?? $project->objectives,
                    'case_study' => $snapshot['case_study'] ?? $project->case_study,
                    'problem' => $snapshot['problem'] ?? $project->problem,
                    'solution' => $snapshot['solution'] ?? $project->solution,
                    'technologies' => $snapshot['technologies'] ?? $project->technologies,
                    'client' => $snapshot['client'] ?? $project->client,
                    'url' => $snapshot['url'] ?? $project->url,
                    'github_url' => $snapshot['github_url'] ?? $project->github_url,
                    'status' => $snapshot['status'] ?? $project->status,
                    'publish_status' => $snapshot['publish_status'] ?? $project->publish_status,
                    'is_published' => isset($snapshot['is_published']) ? (bool) $snapshot['is_published'] : $project->is_published,
                    'is_featured' => isset($snapshot['is_featured']) ? (bool) $snapshot['is_featured'] : $project->is_featured,
                ]);
            } elseif ($revision->content_type === 'collection' && $revision->content_id) {
                $collection = PhotoCollection::findOrFail($revision->content_id);
                ContentRevision::record('collection', $collection->id, $collection->title, $collection->toArray(), 'pre_restore');

                $collection->update([
                    'title' => $snapshot['title'] ?? $collection->title,
                    'subtitle' => $snapshot['subtitle'] ?? $collection->subtitle,
                    'cover_image' => $snapshot['cover_image'] ?? $collection->cover_image,
                    'description' => $snapshot['description'] ?? $collection->description,
                    'publish_status' => $snapshot['publish_status'] ?? $collection->publish_status,
                    'is_published' => isset($snapshot['is_published']) ? (bool) $snapshot['is_published'] : $collection->is_published,
                ]);
            } elseif ($revision->content_type === 'homepage') {
                $profile = PortfolioProfile::current();
                $settingsKeys = [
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

                $currentSettings = SiteSetting::whereIn('key', $settingsKeys)->pluck('value', 'key')->all();
                ContentRevision::record('homepage', $profile->id, 'Homepage & Animation Configuration', [
                    'profile' => $profile->only(['headline', 'developer_intro', 'photography_intro']),
                    'settings' => $currentSettings,
                ], 'pre_restore');

                if (! empty($snapshot['profile']) && is_array($snapshot['profile'])) {
                    $profile->update([
                        'headline' => $snapshot['profile']['headline'] ?? $profile->headline,
                        'developer_intro' => $snapshot['profile']['developer_intro'] ?? $profile->developer_intro,
                        'photography_intro' => $snapshot['profile']['photography_intro'] ?? $profile->photography_intro,
                    ]);
                }

                if (! empty($snapshot['settings']) && is_array($snapshot['settings'])) {
                    foreach ($snapshot['settings'] as $key => $val) {
                        if (in_array($key, $settingsKeys, true)) {
                            $group = str_starts_with($key, 'anim_') ? 'animation' : 'homepage';
                            SiteSetting::set($key, (string) $val, $group);
                        }
                    }
                }
            }
        });

        ActivityLog::log(
            'Revision Restored',
            ucfirst($revision->content_type),
            $restoredLabel,
            "Restored revision #{$revision->id} from {$revision->created_at?->toDateTimeString()}"
        );

        return redirect()->back()->with('success', "Revision #{$revision->id} ({$restoredLabel}) restored safely.");
    }
}
