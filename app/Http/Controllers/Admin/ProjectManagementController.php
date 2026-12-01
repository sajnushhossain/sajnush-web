<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProjectRequest;
use App\Http\Requests\Admin\UpdateProjectRequest;
use App\Models\ActivityLog;
use App\Models\ContentRevision;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Services\ImageMetadataService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectManagementController extends Controller
{
    /**
     * Display a listing of development project resources.
     */
    public function index(Request $request): Response|JsonResponse
    {
        Gate::authorize('viewAny', Project::class);

        $projects = Project::with('images')
            ->orderBy('sort_order')
            ->latest('id')
            ->get();

        if ($request->wantsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => 'Administrator authorized to view protected resources.',
                'items' => $projects,
            ]);
        }

        return Inertia::render('Admin/Projects', [
            'projects' => $projects,
        ]);
    }

    /**
     * Store a newly created project resource in storage.
     */
    public function store(StoreProjectRequest $request): JsonResponse|RedirectResponse
    {
        Gate::authorize('create', Project::class);

        $validated = $request->validated();

        $slug = ! empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['title']);
        $uniqueSlug = $slug;
        $counter = 1;
        while (Project::where('slug', $uniqueSlug)->exists()) {
            $uniqueSlug = "{$slug}-{$counter}";
            $counter++;
        }

        $techs = $validated['technologies'] ?? [];
        if (is_string($techs)) {
            $techs = array_values(array_filter(array_map('trim', explode(',', $techs))));
        }

        $metadataService = app(ImageMetadataService::class);

        $image = $validated['image'] ?? null;
        if ($request->hasFile('image_file')) {
            $meta = $metadataService->storeUploadedFile($request->file('image_file'), $validated['title']);
            $image = $meta['src'];
        }

        $project = DB::transaction(function () use ($request, $validated, $uniqueSlug, $techs, $image) {
            $proj = Project::create([
                'slug' => $uniqueSlug,
                'title' => $validated['title'],
                'category' => $validated['category'],
                'role' => $validated['role'] ?? null,
                'description' => $validated['description'],
                'objectives' => $validated['objectives'] ?? null,
                'case_study' => $validated['case_study'] ?? null,
                'problem' => $validated['problem'] ?? null,
                'solution' => $validated['solution'] ?? null,
                'technologies' => $techs,
                'client' => $validated['client'] ?? null,
                'url' => $validated['url'] ?? null,
                'github_url' => $validated['github_url'] ?? null,
                'image' => $image,
                'status' => $validated['status'] ?? 'completed',
                'is_featured' => $request->boolean('is_featured', false),
                'is_published' => $request->boolean('is_published', true),
                'sort_order' => $validated['sort_order'] ?? ((Project::max('sort_order') ?? 0) + 1),
            ]);

            // Save primary cover screenshot to project_images only when an actual cover image exists
            if ($image) {
                ProjectImage::create([
                    'project_id' => $proj->id,
                    'image_path' => $image,
                    'caption' => "{$proj->title} - Primary Interface",
                    'is_cover' => true,
                    'sort_order' => 1,
                ]);
            }

            // Handle additional screenshots if uploaded
            if ($request->hasFile('screenshots')) {
                $metadataService = app(ImageMetadataService::class);
                foreach ($request->file('screenshots') as $idx => $sFile) {
                    $meta = $metadataService->storeUploadedFile($sFile, $proj->title);
                    ProjectImage::create([
                        'project_id' => $proj->id,
                        'image_path' => $meta['src'],
                        'caption' => "{$proj->title} Screenshot #".($idx + 1),
                        'is_cover' => false,
                        'sort_order' => $idx + 2,
                    ]);
                }
            }

            return $proj;
        });

        ActivityLog::log('Created Project', 'Project', $project->title, "Category: {$project->category}");

        if ($request->wantsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => "Resource [{$project->title}] successfully registered.",
                'data' => $project->load('images'),
            ], 201);
        }

        return redirect()->back()->with('success', "Project [{$project->title}] created successfully.");
    }

    /**
     * Update the specified project resource in storage.
     */
    public function update(UpdateProjectRequest $request, string $id): JsonResponse|RedirectResponse
    {
        $project = is_numeric($id) ? Project::find($id) : Project::where('slug', $id)->firstOrFail();

        Gate::authorize('update', $project);

        $validated = $request->validated();

        $techs = $validated['technologies'] ?? $project->technologies;
        if (is_string($techs)) {
            $techs = array_values(array_filter(array_map('trim', explode(',', $techs))));
        }

        $image = $validated['image'] ?? $project->image;
        if ($request->hasFile('image_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('image_file'), $validated['title']);
            $image = $meta['src'];
        }

        $slug = $project->slug;
        if (! empty($validated['slug']) && $validated['slug'] !== $project->slug) {
            $slug = Str::slug($validated['slug']);
        }

        $wasPublished = (bool) $project->is_published;

        // Record revision snapshot before mutating case study / architecture data
        ContentRevision::record('project', $project->id, $project->title, $project->toArray(), 'updated');

        DB::transaction(function () use ($request, $project, $validated, $slug, $techs, $image) {
            $publishStatus = $request->input('publish_status');
            $isPublished = $request->has('publish_status')
                ? $publishStatus === 'published'
                : ($request->has('is_published') ? $request->boolean('is_published') : $project->is_published);

            $project->update([
                'slug' => $slug,
                'title' => $validated['title'],
                'category' => $validated['category'] ?? $project->category,
                'role' => $validated['role'] ?? $project->role,
                'description' => $validated['description'] ?? $project->description,
                'objectives' => array_key_exists('objectives', $validated) ? $validated['objectives'] : $project->objectives,
                'case_study' => $validated['case_study'] ?? $project->case_study,
                'problem' => $validated['problem'] ?? $project->problem,
                'solution' => $validated['solution'] ?? $project->solution,
                'technologies' => $techs,
                'client' => $validated['client'] ?? $project->client,
                'url' => $validated['url'] ?? $project->url,
                'github_url' => $validated['github_url'] ?? $project->github_url,
                'image' => $image,
                'status' => $validated['status'] ?? $project->status,
                'publish_status' => in_array($publishStatus, ['draft', 'published', 'unpublished'], true)
                    ? $publishStatus
                    : ($isPublished ? 'published' : ($project->publish_status === 'unpublished' ? 'unpublished' : 'draft')),
                'is_featured' => $request->has('is_featured') ? $request->boolean('is_featured') : $project->is_featured,
                'is_published' => $isPublished,
                'sort_order' => $validated['sort_order'] ?? $project->sort_order,
            ]);

            // Handle additional screenshots if uploaded
            if ($request->hasFile('screenshots')) {
                $metadataService = app(ImageMetadataService::class);
                $maxOrder = ProjectImage::where('project_id', $project->id)->max('sort_order') ?? 0;
                foreach ($request->file('screenshots') as $idx => $sFile) {
                    $meta = $metadataService->storeUploadedFile($sFile, $project->title);
                    ProjectImage::create([
                        'project_id' => $project->id,
                        'image_path' => $meta['src'],
                        'caption' => "{$project->title} Screenshot #".($idx + 1),
                        'is_cover' => false,
                        'sort_order' => $maxOrder + $idx + 1,
                    ]);
                }
            }
        });

        $project->refresh();
        if (! $wasPublished && $project->is_published) {
            ActivityLog::log('Content Published', 'Project', $project->title, 'Project published to public portfolio');
        } elseif ($wasPublished && ! $project->is_published) {
            ActivityLog::log('Content Unpublished', 'Project', $project->title, 'Project hidden from public portfolio');
        } else {
            ActivityLog::log('Updated Project', 'Project', $project->title, 'Case study & architecture updated in database');
        }

        if ($request->wantsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => "Resource [{$id}] successfully updated.",
                'data' => $project->fresh()->load('images'),
            ]);
        }

        return redirect()->back()->with('success', "Project [{$project->title}] updated successfully.");
    }

    /**
     * Remove the specified project resource from storage.
     */
    public function destroy(Request $request, string $id): JsonResponse|RedirectResponse
    {
        $project = is_numeric($id) ? Project::find($id) : Project::where('slug', $id)->firstOrFail();

        Gate::authorize('delete', $project);

        $title = $project->title;
        $image = $project->image;

        // Prevent accidental deletion of media referenced elsewhere
        $isReferencedInPhotos = Photograph::where('src', $image)->exists();
        $isReferencedInProfile = PortfolioProfile::where('portrait_image', $image)->exists();
        $otherProjectReferences = Project::where('image', $image)->where('id', '!=', $project->id)->exists();

        DB::transaction(function () use ($project, $image, $isReferencedInPhotos, $isReferencedInProfile, $otherProjectReferences) {
            // Delete project images records
            $project->images()->delete();
            $project->delete();

            // Only delete file if unreferenced and safely contained within managed upload roots
            if ($image && ! $isReferencedInPhotos && ! $isReferencedInProfile && ! $otherProjectReferences) {
                app(ImageMetadataService::class)->deleteStoredAsset($image);
            }
        });

        ActivityLog::log('Deleted Project', 'Project', $title, 'Safely removed project record and associated gallery');

        if ($request->wantsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => "Resource [{$id}] successfully removed by administrator.",
            ]);
        }

        return redirect()->back()->with('success', "Project [{$title}] deleted successfully.");
    }
}
