<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\Project;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ContentPreviewController extends Controller
{
    /**
     * Authenticated administrator preview of any Project (including Draft or Unpublished).
     * Never accessible to public visitors or non-admin users.
     */
    public function project(Project $project): Response
    {
        Gate::authorize('access-admin');

        $project->load('images');
        $otherProjects = Project::published()
            ->where('id', '!=', $project->id)
            ->orderBy('sort_order')
            ->take(3)
            ->get();

        return Inertia::render('Projects/Show', [
            'project' => $project,
            'otherProjects' => $otherProjects,
            'isPreview' => true,
            'previewStatus' => $project->publish_status ?: ($project->is_published ? 'published' : 'draft'),
            'meta' => [
                'title' => "[PREVIEW] {$project->title} · Case Study",
                'description' => $project->description,
                'og_image' => $project->image,
            ],
        ]);
    }

    /**
     * Authenticated administrator preview of any Photography Collection (including Draft or Unpublished
     * collections and draft photographs inside it).
     */
    public function collection(PhotoCollection $collection): Response
    {
        Gate::authorize('access-admin');

        $collection->load(['photographs.metadata']);
        $collection->photographs->each(fn (Photograph $p) => $p->setPreloadedUsageReferences([]));

        $otherCollections = PhotoCollection::published()
            ->where('id', '!=', $collection->id)
            ->orderBy('sort_order')
            ->get(['id', 'title', 'slug', 'cover_image']);

        return Inertia::render('Photography/Show', [
            'collection' => $collection,
            'collectionId' => $collection->slug,
            'photographs' => $collection->photographs,
            'otherCollections' => $otherCollections,
            'isPreview' => true,
            'previewStatus' => $collection->publish_status ?: ($collection->is_published ? 'published' : 'draft'),
            'meta' => [
                'title' => "[PREVIEW] {$collection->title} · Visual Collection",
                'description' => $collection->description,
                'og_image' => $collection->cover_image,
            ],
        ]);
    }
}
