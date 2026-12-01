<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePhotoCollectionRequest;
use App\Http\Requests\Admin\UpdatePhotoCollectionRequest;
use App\Models\ActivityLog;
use App\Models\ContentRevision;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CollectionController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', PhotoCollection::class);

        $collections = PhotoCollection::withCount('photographs')
            ->orderBy('sort_order')
            ->get()
            ->map(function (PhotoCollection $col) {
                $col->setAttribute('referenced_photos_count', $col->countPhotographsUsedInOtherPublishedContent());

                return $col;
            });

        return Inertia::render('Admin/Collections', [
            'collections' => $collections,
        ]);
    }

    public function store(StorePhotoCollectionRequest $request): RedirectResponse
    {
        Gate::authorize('create', PhotoCollection::class);

        $validated = $request->validated();

        $slug = ! empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['title']);
        $uniqueSlug = $slug;
        $counter = 1;
        while (PhotoCollection::where('slug', $uniqueSlug)->exists()) {
            $uniqueSlug = "{$slug}-{$counter}";
            $counter++;
        }

        $coverImage = $validated['cover_image'] ?? null;
        if ($request->hasFile('cover_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('cover_file'), $validated['title']);
            $coverImage = $meta['src'];
        }

        if (! $coverImage) {
            $coverImage = '/images/photography/harbin/DSCF8197.jpg';
        }

        $collection = PhotoCollection::create([
            'slug' => $uniqueSlug,
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? '',
            'cover_image' => $coverImage,
            'description' => $validated['description'] ?? '',
            'is_published' => $request->boolean('is_published', true),
            'sort_order' => $validated['sort_order'] ?? ((PhotoCollection::max('sort_order') ?? 0) + 1),
        ]);

        ActivityLog::log('Created Collection', 'PhotoCollection', $collection->title, "Slug: {$collection->slug}");

        return redirect()->back()->with('success', "Collection [{$collection->title}] created successfully.");
    }

    public function update(UpdatePhotoCollectionRequest $request, PhotoCollection $collection): RedirectResponse
    {
        Gate::authorize('update', $collection);

        $validated = $request->validated();

        $coverImage = $validated['cover_image'] ?? $collection->cover_image;
        if ($request->hasFile('cover_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('cover_file'), $validated['title']);
            $coverImage = $meta['src'];
        }

        $slug = $collection->slug;
        if (! empty($validated['slug']) && $validated['slug'] !== $collection->slug) {
            $slug = Str::slug($validated['slug']);
        }

        $wasPublished = (bool) $collection->is_published;

        // Record revision snapshot before updating collection exhibition settings
        ContentRevision::record('collection', $collection->id, $collection->title, $collection->toArray(), 'updated');

        DB::transaction(function () use ($collection, $validated, $coverImage, $slug, $request) {
            $oldSlug = $collection->slug;
            $publishStatus = $request->input('publish_status');
            $isPublished = $request->has('publish_status')
                ? $publishStatus === 'published'
                : $request->boolean('is_published', $collection->is_published);

            $collection->update([
                'slug' => $slug,
                'title' => $validated['title'],
                'subtitle' => $validated['subtitle'] ?? $collection->subtitle,
                'cover_image' => $coverImage,
                'description' => $validated['description'] ?? $collection->description,
                'publish_status' => in_array($publishStatus, ['draft', 'published', 'unpublished'], true)
                    ? $publishStatus
                    : ($isPublished ? 'published' : ($collection->publish_status === 'unpublished' ? 'unpublished' : 'draft')),
                'is_published' => $isPublished,
                'sort_order' => $validated['sort_order'] ?? $collection->sort_order,
            ]);

            // Keep child photograph collection_slug in sync if slug changed
            if ($oldSlug !== $slug) {
                Photograph::where('collection_id', $collection->id)->update(['collection_slug' => $slug]);
            }
        });

        $collection->refresh();
        if (! $wasPublished && $collection->is_published) {
            ActivityLog::log('Content Published', 'PhotoCollection', $collection->title, 'Collection published to public gallery');
        } elseif ($wasPublished && ! $collection->is_published) {
            ActivityLog::log('Content Unpublished', 'PhotoCollection', $collection->title, 'Collection hidden from public gallery');
        } else {
            ActivityLog::log('Updated Collection', 'PhotoCollection', $collection->title, 'Curator metadata and settings updated');
        }

        return redirect()->back()->with('success', "Collection [{$collection->title}] updated successfully.");
    }

    public function destroy(PhotoCollection $collection): RedirectResponse
    {
        Gate::authorize('delete', $collection);

        $title = $collection->title;
        $detachedCount = 0;
        $crossReferencedCount = $collection->countPhotographsUsedInOtherPublishedContent();

        DB::transaction(function () use ($collection, &$detachedCount) {
            // Detach all photographs linked by collection_id or collection_slug —
            // never delete photograph rows, metadata, or physical image files used elsewhere.
            $detachedCount = Photograph::where('collection_id', $collection->id)
                ->orWhere('collection_slug', $collection->slug)
                ->update([
                    'collection_id' => null,
                    'collection_slug' => null,
                ]);

            $collection->delete();
        });

        $details = "Safely removed collection; preserved {$detachedCount} photograph(s) ({$crossReferencedCount} referenced by other published content)";
        ActivityLog::log('Deleted Collection', 'PhotoCollection', $title, $details);

        $message = $crossReferencedCount > 0
            ? "Collection [{$title}] deleted. All {$detachedCount} photograph(s) — including {$crossReferencedCount} actively used by other published content — were preserved and moved to Uncategorized."
            : "Collection [{$title}] deleted. Associated photographs ({$detachedCount}) were safely preserved as Uncategorized.";

        return redirect()->back()->with('success', $message);
    }
}
