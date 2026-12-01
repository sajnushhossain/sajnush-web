<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GlobalSearchController extends Controller
{
    /**
     * Search across Photographs, Collections, Projects, Skills, Services, and Testimonials.
     * Protected by auth + admin middleware and Gate::authorize('access-admin').
     */
    public function index(Request $request): JsonResponse|Response
    {
        Gate::authorize('access-admin');

        $query = trim((string) $request->input('q', ''));
        $typeFilter = trim((string) $request->input('type', 'all'));
        $limit = min(max((int) $request->input('limit', 8), 1), 25);

        $results = [
            'photographs' => [],
            'collections' => [],
            'projects' => [],
            'skills' => [],
            'services' => [],
            'testimonials' => [],
        ];

        if ($query !== '') {
            $like = '%'.str_replace(['%', '_'], ['\\%', '\\_'], $query).'%';

            if ($typeFilter === 'all' || $typeFilter === 'photographs') {
                $results['photographs'] = Photograph::query()
                    ->where(function ($q) use ($like) {
                        $q->where('title', 'like', $like)
                            ->orWhere('location', 'like', $like)
                            ->orWhere('category', 'like', $like)
                            ->orWhere('camera', 'like', $like)
                            ->orWhere('caption', 'like', $like)
                            ->orWhere('collection_slug', 'like', $like);
                    })
                    ->orderBy('sort_order')
                    ->limit($limit)
                    ->get()
                    ->map(fn (Photograph $p) => [
                        'id' => $p->id,
                        'type' => 'photograph',
                        'title' => $p->title,
                        'subtitle' => trim(implode(' · ', array_filter([$p->collection_slug, $p->location, $p->camera]))),
                        'status' => $p->publish_status ?: ($p->is_published ? 'published' : 'draft'),
                        'thumbnail' => $p->thumbnail_url,
                        'admin_url' => '/admin/photography?search='.urlencode($p->title),
                        'preview_url' => $p->collection_id ? "/admin/preview/collection/{$p->collection_id}" : null,
                    ])
                    ->values()
                    ->all();
            }

            if ($typeFilter === 'all' || $typeFilter === 'collections') {
                $results['collections'] = PhotoCollection::query()
                    ->where(function ($q) use ($like) {
                        $q->where('title', 'like', $like)
                            ->orWhere('subtitle', 'like', $like)
                            ->orWhere('slug', 'like', $like)
                            ->orWhere('description', 'like', $like);
                    })
                    ->orderBy('sort_order')
                    ->limit($limit)
                    ->get()
                    ->map(fn (PhotoCollection $c) => [
                        'id' => $c->id,
                        'type' => 'collection',
                        'title' => $c->title,
                        'subtitle' => $c->subtitle ?: "slug: {$c->slug}",
                        'status' => $c->publish_status ?: ($c->is_published ? 'published' : 'draft'),
                        'thumbnail' => $c->cover_image,
                        'admin_url' => '/admin/collections',
                        'preview_url' => "/admin/preview/collection/{$c->id}",
                    ])
                    ->values()
                    ->all();
            }

            if ($typeFilter === 'all' || $typeFilter === 'projects') {
                $results['projects'] = Project::query()
                    ->where(function ($q) use ($like) {
                        $q->where('title', 'like', $like)
                            ->orWhere('slug', 'like', $like)
                            ->orWhere('category', 'like', $like)
                            ->orWhere('role', 'like', $like)
                            ->orWhere('client', 'like', $like)
                            ->orWhere('description', 'like', $like);
                    })
                    ->orderBy('sort_order')
                    ->limit($limit)
                    ->get()
                    ->map(fn (Project $p) => [
                        'id' => $p->id,
                        'type' => 'project',
                        'title' => $p->title,
                        'subtitle' => trim(implode(' · ', array_filter([$p->category, $p->role]))),
                        'status' => $p->publish_status ?: ($p->is_published ? 'published' : 'draft'),
                        'thumbnail' => $p->image,
                        'admin_url' => '/admin/projects',
                        'preview_url' => "/admin/preview/project/{$p->id}",
                    ])
                    ->values()
                    ->all();
            }

            if ($typeFilter === 'all' || $typeFilter === 'skills') {
                $results['skills'] = Skill::query()
                    ->where(function ($q) use ($like) {
                        $q->where('name', 'like', $like)
                            ->orWhere('category', 'like', $like)
                            ->orWhere('proficiency_text', 'like', $like);
                    })
                    ->orderBy('sort_order')
                    ->limit($limit)
                    ->get()
                    ->map(fn (Skill $s) => [
                        'id' => $s->id,
                        'type' => 'skill',
                        'title' => $s->name,
                        'subtitle' => trim(implode(' · ', array_filter([$s->category, $s->proficiency_text]))),
                        'status' => $s->publish_status ?: 'published',
                        'thumbnail' => null,
                        'admin_url' => '/admin/skills',
                        'preview_url' => null,
                    ])
                    ->values()
                    ->all();
            }

            if ($typeFilter === 'all' || $typeFilter === 'services') {
                $results['services'] = Service::query()
                    ->where(function ($q) use ($like) {
                        $q->where('title', 'like', $like)
                            ->orWhere('subtitle', 'like', $like)
                            ->orWhere('description', 'like', $like);
                    })
                    ->orderBy('sort_order')
                    ->limit($limit)
                    ->get()
                    ->map(fn (Service $s) => [
                        'id' => $s->id,
                        'type' => 'service',
                        'title' => $s->title,
                        'subtitle' => $s->subtitle ?: Str::limit($s->description, 80),
                        'status' => $s->publish_status ?: ($s->is_active ? 'published' : 'draft'),
                        'thumbnail' => $s->image,
                        'admin_url' => '/admin/services',
                        'preview_url' => null,
                    ])
                    ->values()
                    ->all();
            }

            if ($typeFilter === 'all' || $typeFilter === 'testimonials') {
                $results['testimonials'] = Testimonial::query()
                    ->where(function ($q) use ($like) {
                        $q->where('author', 'like', $like)
                            ->orWhere('designation', 'like', $like)
                            ->orWhere('organization', 'like', $like)
                            ->orWhere('content', 'like', $like);
                    })
                    ->latest('id')
                    ->limit($limit)
                    ->get()
                    ->map(fn (Testimonial $t) => [
                        'id' => $t->id,
                        'type' => 'testimonial',
                        'title' => $t->author,
                        'subtitle' => trim(implode(' · ', array_filter([$t->designation, $t->organization]))) ?: Str::limit($t->content, 70),
                        'status' => $t->publish_status ?: ($t->is_published ? 'published' : 'draft'),
                        'thumbnail' => $t->avatar,
                        'admin_url' => '/admin/testimonials',
                        'preview_url' => null,
                    ])
                    ->values()
                    ->all();
            }
        }

        $total = collect($results)->sum(fn ($group) => count($group));

        if ($request->wantsJson() || $request->boolean('json')) {
            return response()->json([
                'query' => $query,
                'type' => $typeFilter,
                'total' => $total,
                'results' => $results,
            ]);
        }

        return Inertia::render('Admin/Search', [
            'query' => $query,
            'type' => $typeFilter,
            'total' => $total,
            'results' => $results,
        ]);
    }
}
