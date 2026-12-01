<?php

namespace App\Http\Controllers;

use App\Models\Equipment;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class PhotographyController extends Controller
{
    /**
     * Display the full photography archive, featured works, equipment, and collections from database.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $collections = PhotoCollection::published()
            ->withCount('publishedPhotographs')
            ->with(['publishedPhotographs' => fn ($q) => $q->with('metadata')->take(8)])
            ->orderBy('sort_order')
            ->get();

        $featuredPhotos = Photograph::published()
            ->featured()
            ->where(function ($q) {
                $q->whereNull('collection_id')
                    ->orWhereHas('collection', fn ($c) => $c->published());
            })
            ->with(['collection:id,title,slug', 'metadata'])
            ->orderBy('sort_order')
            ->get();

        // Avoid N+1 admin usage_references lookups on public gallery serialization
        $collections->each(fn (PhotoCollection $col) => $col->publishedPhotographs->each(fn (Photograph $p) => $p->setPreloadedUsageReferences([])));
        $featuredPhotos->each(fn (Photograph $p) => $p->setPreloadedUsageReferences([]));

        $equipment = Equipment::where('in_kit', true)->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('Photography/Index', [
            'profile' => $profile,
            'collections' => $collections,
            'featuredPhotos' => $featuredPhotos,
            'equipment' => $equipment,
            'meta' => [
                'title' => "Photography Archive · {$author}",
                'description' => $profile->photography_intro ?: 'Documentary street stories, automotive studies, and architectural negative space.',
                'keywords' => $settings['seo_keywords'] ?? null,
                'og_image' => ($featuredPhotos->first() !== null ? $featuredPhotos->first()->src : null) ?? ($settings['seo_og_image'] ?? null),
                'canonical_url' => route('photography.index'),
                'brand' => $settings['brand_moniker'] ?? 'AYESHA.SH',
            ],
        ]);
    }

    /**
     * Display an individual published photography collection from database.
     */
    public function show(string $collection): Response
    {
        $col = PhotoCollection::published()
            ->where(function ($q) use ($collection) {
                $q->where('slug', $collection)->orWhere('id', $collection);
            })
            ->with(['publishedPhotographs.metadata'])
            ->firstOrFail();

        // Avoid N+1 admin usage_references lookups when serializing large public collections
        $col->publishedPhotographs->each(fn (Photograph $p) => $p->setPreloadedUsageReferences([]));

        $allCollections = PhotoCollection::published()->where('id', '!=', $col->id)->orderBy('sort_order')->get(['id', 'title', 'slug', 'cover_image']);

        return Inertia::render('Photography/Show', [
            'collection' => $col,
            'collectionId' => $col->slug,
            'photographs' => $col->publishedPhotographs,
            'otherCollections' => $allCollections,
            'meta' => [
                'title' => "{$col->title} · Visual Collection",
                'description' => $col->description ?: 'Curated photo collection with high-resolution captures and optical metadata.',
                'og_image' => $col->cover_image,
                'canonical_url' => route('photography.show', $col->slug),
            ],
        ]);
    }
}
