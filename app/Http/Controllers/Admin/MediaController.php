<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BulkUpdateMediaRequest;
use App\Http\Requests\Admin\ReplaceMediaFileRequest;
use App\Http\Requests\Admin\UpdatePhotographRequest;
use App\Http\Requests\Admin\UploadMediaRequest;
use App\Models\ActivityLog;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function __construct(
        protected ImageMetadataService $metadataService
    ) {}

    /**
     * Display the architectural Media Library hub.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Photograph::class);

        $query = Photograph::with(['collection', 'metadata']);

        // Search by title, filename, file path, camera, lens, location, tags
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('original_filename', 'like', "%{$search}%")
                    ->orWhere('src', 'like', "%{$search}%")
                    ->orWhere('camera', 'like', "%{$search}%")
                    ->orWhere('lens', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('caption', 'like', "%{$search}%");
            });
        }

        // Filter by collection
        if ($col = $request->input('collection')) {
            if ($col === 'uncategorized' || $col === 'none') {
                $query->where(function ($q) {
                    $q->whereNull('collection_slug')
                        ->orWhere('collection_slug', '')
                        ->orWhereNull('collection_id');
                });
            } elseif ($col !== 'all') {
                $query->where(function ($q) use ($col) {
                    $q->where('collection_slug', $col)
                        ->orWhereHas('collection', fn ($cq) => $cq->where('slug', $col));
                });
            }
        }

        // Filter by orientation (Landscape, Portrait, Square)
        if ($orient = $request->input('orientation')) {
            if ($orient === 'landscape') {
                $query->whereRaw('width > height');
            } elseif ($orient === 'portrait') {
                $query->whereRaw('height > width');
            } elseif ($orient === 'square') {
                $query->whereRaw('width = height');
            }
        }

        // Filter by status (published, draft, featured)
        if ($status = $request->input('status')) {
            if ($status === 'published') {
                $query->where('is_published', true);
            } elseif ($status === 'draft') {
                $query->where('is_published', false);
            } elseif ($status === 'featured') {
                $query->where('is_featured', true);
            }
        }

        // Sorting
        $sort = $request->input('sort', 'manual');
        match ($sort) {
            'manual', 'order' => $query->orderBy('sort_order', 'asc')->latest('id'),
            'date', 'date_desc' => $query->orderByRaw('CASE WHEN date IS NULL OR date = "" THEN 1 ELSE 0 END, date DESC')->latest('id'),
            'date_asc' => $query->orderByRaw('CASE WHEN date IS NULL OR date = "" THEN 1 ELSE 0 END, date ASC')->oldest('id'),
            'oldest', 'created_asc' => $query->oldest('id'),
            'title_asc' => $query->orderBy('title', 'asc'),
            'title_desc' => $query->orderByDesc('title'),
            'size_desc' => $query->orderByDesc('file_size'),
            'size_asc' => $query->orderBy('file_size'),
            default => $query->latest('id'),
        };

        // Bound page size to prevent memory/query DoS while giving curators flexibility on large collections
        $requestedPerPage = $request->integer('per_page', 36);
        $perPage = max(12, min(96, $requestedPerPage));
        $media = $query->paginate($perPage)->withQueryString();

        // Batch-preload usage_references for the entire page in O(1) SQL queries (eliminates 4xN N+1)
        Photograph::preloadUsageReferences($media->getCollection());

        // Compute DAM telemetry in ONE single SQL aggregate query (O(1) PHP memory even at 50k+ rows)
        $agg = DB::table('photographs')->selectRaw("
            COUNT(*) AS total_count,
            COALESCE(SUM(file_size), 0) AS total_bytes,
            SUM(CASE WHEN width IS NOT NULL AND height IS NOT NULL AND width > height THEN 1 ELSE 0 END) AS landscape_count,
            SUM(CASE WHEN width IS NOT NULL AND height IS NOT NULL AND height > width THEN 1 ELSE 0 END) AS portrait_count,
            SUM(CASE WHEN width IS NOT NULL AND height IS NOT NULL AND width = height THEN 1 ELSE 0 END) AS square_count,
            SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS published_count,
            SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) AS draft_count,
            SUM(CASE WHEN is_featured = 1 THEN 1 ELSE 0 END) AS featured_count,
            SUM(CASE WHEN collection_id IS NULL OR collection_slug IS NULL OR collection_slug = '' THEN 1 ELSE 0 END) AS uncategorized_count
        ")->first();

        $totalBytes = (int) ($agg->total_bytes ?? 0);
        $totalSizeFormatted = '0 MB';
        if ($totalBytes >= 1073741824) {
            $totalSizeFormatted = round($totalBytes / 1073741824, 2).' GB';
        } elseif ($totalBytes >= 1048576) {
            $totalSizeFormatted = round($totalBytes / 1048576, 1).' MB';
        } elseif ($totalBytes > 0) {
            $totalSizeFormatted = round($totalBytes / 1024, 0).' KB';
        }

        $stats = [
            'total_count' => (int) ($agg->total_count ?? 0),
            'total_size_bytes' => $totalBytes,
            'total_size_formatted' => $totalSizeFormatted,
            'landscape_count' => (int) ($agg->landscape_count ?? 0),
            'portrait_count' => (int) ($agg->portrait_count ?? 0),
            'square_count' => (int) ($agg->square_count ?? 0),
            'published_count' => (int) ($agg->published_count ?? 0),
            'draft_count' => (int) ($agg->draft_count ?? 0),
            'featured_count' => (int) ($agg->featured_count ?? 0),
            'collections_count' => PhotoCollection::count(),
            'uncategorized_count' => (int) ($agg->uncategorized_count ?? 0),
        ];

        $collections = PhotoCollection::withCount('photographs')
            ->orderBy('sort_order')
            ->get(['id', 'title', 'slug', 'cover_image']);

        $projects = Project::orderBy('sort_order')->get(['id', 'title', 'slug', 'image']);

        return Inertia::render('Admin/MediaLibrary', [
            'media' => $media,
            'collections' => $collections,
            'projects' => $projects,
            'stats' => $stats,
            'filters' => [
                'search' => $request->input('search', ''),
                'collection' => $request->input('collection', 'all'),
                'orientation' => $request->input('orientation', 'all'),
                'status' => $request->input('status', 'all'),
                'sort' => $request->input('sort', 'newest'),
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Upload one or multiple media assets with automatic technical EXIF extraction.
     */
    public function upload(UploadMediaRequest $request): RedirectResponse
    {
        Gate::authorize('create', Photograph::class);

        $validated = $request->validated();
        $files = [];

        if ($request->hasFile('files')) {
            $files = $request->file('files');
        } elseif ($request->hasFile('file')) {
            $files = [$request->file('file')];
        }

        if (empty($files)) {
            return back()->with('error', 'No media files were detected in the upload payload.');
        }

        $collectionSlug = $validated['collection_slug'] ?? null;
        $collection = $collectionSlug ? PhotoCollection::where('slug', $collectionSlug)->first() : null;

        $tags = [];
        if (! empty($validated['tags'])) {
            if (is_array($validated['tags'])) {
                $tags = array_values(array_filter($validated['tags']));
            } elseif (is_string($validated['tags'])) {
                $tags = array_values(array_filter(array_map('trim', explode(',', $validated['tags']))));
            }
        }

        $isPublished = $request->boolean('is_published', true);
        $isFeatured = $request->boolean('is_featured', false);
        $location = $validated['location'] ?? 'Field Archive';
        $category = $validated['category'] ?? 'Monochrome';

        DB::transaction(function () use ($files, $collection, $collectionSlug, $tags, $isPublished, $isFeatured, $location, $category) {
            $maxOrder = Photograph::max('sort_order') ?? 0;

            foreach ($files as $idx => $file) {
                $cleanTitle = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
                $cleanTitle = ucwords(str_replace(['-', '_'], ' ', $cleanTitle));

                // Process file through technical metadata service
                $meta = $this->metadataService->storeUploadedFile($file, $cleanTitle);

                $photo = Photograph::create([
                    'collection_id' => $collection?->id,
                    'collection_slug' => $collectionSlug,
                    'title' => $cleanTitle,
                    'location' => $location,
                    'category' => $category,
                    'date' => $meta['date'] ?? date('Y'),
                    'camera' => $meta['camera'] ?? 'Fujifilm X-T5',
                    'lens' => $meta['lens'] ?? 'XF 35mm f/1.4 R',
                    'focal_length' => $meta['focal_length'] ?? '35mm',
                    'aperture' => $meta['aperture'] ?? 'f/2.8',
                    'shutter_speed' => $meta['shutter_speed'] ?? '1/250s',
                    'iso' => $meta['iso'] ?? '160',
                    'src' => $meta['src'],
                    'variants' => $meta['variants'] ?? null,
                    'width' => $meta['width'] ?? null,
                    'height' => $meta['height'] ?? null,
                    'aspect_ratio' => $meta['aspect_ratio'] ?? null,
                    'file_size' => $meta['file_size'] ?? null,
                    'mime_type' => $meta['mime_type'] ?? null,
                    'original_filename' => $meta['original_filename'] ?? null,
                    'alt_text' => "Photograph: {$cleanTitle}",
                    'color_palette' => $meta['color_palette'] ?? null,
                    'exif_raw' => $meta['exif_raw'] ?? null,
                    'caption' => '',
                    'tags' => ! empty($tags) ? $tags : ['35mm', 'documentary', strtolower($category)],
                    'is_featured' => $isFeatured,
                    'is_published' => $isPublished,
                    'sort_order' => $maxOrder + $idx + 1,
                ]);

                $photo->syncPhotographicMetadata($meta);

                ActivityLog::log('Media Asset Uploaded', 'Photograph', $photo->title, "Extracted technical metadata ({$photo->dimensions_label}, {$photo->formatted_file_size})");
            }
        });

        $count = count($files);

        return back()->with('success', "Successfully imported {$count} media asset(s) with extracted EXIF metadata.");
    }

    /**
     * Replace an existing photograph file with a new file while preserving ID and relational integrity.
     */
    public function replace(ReplaceMediaFileRequest $request, Photograph $photo): RedirectResponse
    {
        Gate::authorize('update', $photo);

        $file = $request->file('file');
        $oldSrc = $photo->src;
        $oldVariants = $photo->variants;

        // Store new file and extract metadata
        $meta = $this->metadataService->storeUploadedFile($file, $photo->title);

        $photo->update([
            'src' => $meta['src'],
            'variants' => $meta['variants'] ?? null,
            'width' => $meta['width'],
            'height' => $meta['height'],
            'aspect_ratio' => $meta['aspect_ratio'],
            'file_size' => $meta['file_size'],
            'mime_type' => $meta['mime_type'],
            'original_filename' => $meta['original_filename'],
            'color_palette' => $meta['color_palette'],
            'exif_raw' => $meta['exif_raw'] ?? $photo->exif_raw,
            'camera' => $meta['camera'] ?: $photo->camera,
            'lens' => $meta['lens'] ?: $photo->lens,
            'focal_length' => $meta['focal_length'] ?: $photo->focal_length,
            'aperture' => $meta['aperture'] ?: $photo->aperture,
            'shutter_speed' => $meta['shutter_speed'] ?: $photo->shutter_speed,
            'iso' => $meta['iso'] ?: $photo->iso,
        ]);

        $photo->syncPhotographicMetadata($meta);

        // Cascade reference updates and safely cleanup old original + separate thumbnails/optimized copies
        if ($oldSrc && $oldSrc !== $meta['src']) {
            PhotoCollection::where('cover_image', $oldSrc)->update(['cover_image' => $meta['src']]);
            Project::where('image', $oldSrc)->update(['image' => $meta['src']]);
            ProjectImage::where('image_path', $oldSrc)->update(['image_path' => $meta['src']]);
            PortfolioProfile::where('portrait_image', $oldSrc)->update(['portrait_image' => $meta['src']]);

            $stillReferenced = Photograph::where('src', $oldSrc)->exists()
                || PhotoCollection::where('cover_image', $oldSrc)->exists()
                || Project::where('image', $oldSrc)->exists()
                || ProjectImage::where('image_path', $oldSrc)->exists()
                || PortfolioProfile::where('portrait_image', $oldSrc)->exists();

            if (! $stillReferenced) {
                $this->metadataService->deleteStoredAsset($oldSrc, $oldVariants);
            }
        }

        ActivityLog::log('Media Asset Replaced', 'Photograph', $photo->title, "Replaced physical file with new asset ({$photo->dimensions_label})");

        return back()->with('success', "Image asset '{$photo->title}' updated and re-indexed successfully.");
    }

    /**
     * Update individual photograph metadata (editorial copy, optical EXIF, taxonomy).
     */
    public function update(UpdatePhotographRequest $request, Photograph $photo): RedirectResponse
    {
        Gate::authorize('update', $photo);

        $validated = $request->validated();

        $collectionId = $photo->collection_id;
        $collectionSlug = $photo->collection_slug;

        if (array_key_exists('collection_slug', $validated)) {
            $targetSlug = $validated['collection_slug'];
            if ($targetSlug === 'none' || $targetSlug === 'uncategorized' || empty($targetSlug)) {
                $collectionId = null;
                $collectionSlug = null;
            } else {
                $collection = PhotoCollection::where('slug', $targetSlug)->first();
                $collectionId = $collection?->id;
                $collectionSlug = $targetSlug;
            }
        }

        $tags = $photo->tags;
        if (array_key_exists('tags', $validated)) {
            if (is_array($validated['tags'])) {
                $tags = array_values(array_filter(array_map('trim', $validated['tags'])));
            } elseif (is_string($validated['tags'])) {
                $tags = array_values(array_filter(array_map('trim', explode(',', $validated['tags']))));
            } else {
                $tags = [];
            }
        }

        $photo->update([
            'title' => $validated['title'],
            'alt_text' => $validated['alt_text'] ?? $photo->alt_text,
            'caption' => $validated['caption'] ?? $photo->caption,
            'collection_id' => $collectionId,
            'collection_slug' => $collectionSlug,
            'category' => $validated['category'] ?? $photo->category,
            'location' => $validated['location'] ?? $photo->location,
            'date' => $validated['date'] ?? $photo->date,
            'camera' => $validated['camera'] ?? $photo->camera,
            'lens' => $validated['lens'] ?? $photo->lens,
            'focal_length' => $validated['focal_length'] ?? $photo->focal_length,
            'aperture' => $validated['aperture'] ?? $photo->aperture,
            'shutter_speed' => $validated['shutter_speed'] ?? $photo->shutter_speed,
            'iso' => $validated['iso'] ?? $photo->iso,
            'tags' => $tags,
            'is_featured' => $request->boolean('is_featured', $photo->is_featured),
            'is_published' => $request->boolean('is_published', $photo->is_published),
            'sort_order' => $validated['sort_order'] ?? $photo->sort_order,
        ]);

        $photo->syncPhotographicMetadata([
            'camera_model' => $photo->camera,
            'lens_model' => $photo->lens,
            'focal_length' => $photo->focal_length,
            'aperture' => $photo->aperture,
            'shutter_speed' => $photo->shutter_speed,
            'iso' => $photo->iso,
        ]);

        ActivityLog::log('Media Metadata Updated', 'Photograph', $photo->title, 'Updated technical optical metadata and editorial copy');

        return back()->with('success', "Metadata for '{$photo->title}' updated successfully.");
    }

    /**
     * Toggle the featured hero status of an individual photograph.
     */
    public function toggleFeatured(Photograph $photo): RedirectResponse
    {
        Gate::authorize('update', $photo);

        $newStatus = ! $photo->is_featured;
        $photo->update(['is_featured' => $newStatus]);

        $label = $newStatus ? 'Marked as Featured Hero' : 'Removed from Featured Heroes';
        ActivityLog::log('Media Feature Toggled', 'Photograph', $photo->title, $label);

        $message = $newStatus
            ? "'{$photo->title}' is now designated as a Featured Hero showcase."
            : "'{$photo->title}' was removed from Featured Hero showcases.";

        return back()->with('success', $message);
    }

    /**
     * Set photograph as cover image (for collection, project, or profile portrait).
     */
    public function setAsCover(Request $request, Photograph $photo): RedirectResponse
    {
        Gate::authorize('update', $photo);

        $targetType = $request->input('target_type', 'collection'); // 'collection' | 'project' | 'profile'
        $targetId = $request->input('target_id');

        if ($targetType === 'project') {
            $project = $targetId ? Project::whereKey($targetId)->first() : Project::first();
            if (! $project) {
                return back()->with('error', 'Target project could not be found.');
            }
            $project->update(['image' => $photo->src]);
            ActivityLog::log('Project Cover Updated', 'Project', $project->title, "Set '{$photo->title}' as primary showcase cover");

            return back()->with('success', "'{$photo->title}' has been designated as the cover showcase for project '{$project->title}'.");
        }

        if ($targetType === 'profile') {
            $profile = PortfolioProfile::first();
            if (! $profile) {
                $profile = PortfolioProfile::create(['full_name' => 'Portfolio Author']);
            }
            $profile->update(['portrait_image' => $photo->src]);
            ActivityLog::log('Profile Portrait Updated', 'PortfolioProfile', $profile->full_name, "Set '{$photo->title}' as profile portrait");

            return back()->with('success', "'{$photo->title}' has been set as your public profile portrait.");
        }

        // Target: collection
        $collection = null;
        if ($targetId) {
            $collection = PhotoCollection::whereKey($targetId)->first();
        } elseif ($request->filled('collection_slug')) {
            $collection = PhotoCollection::where('slug', $request->input('collection_slug'))->first();
        } elseif ($photo->collection_id) {
            $collection = $photo->collection ?: PhotoCollection::whereKey($photo->collection_id)->first();
        } elseif ($photo->collection_slug) {
            $collection = PhotoCollection::where('slug', $photo->collection_slug)->first();
        }

        if (! $collection) {
            return back()->with('error', 'This photograph is not assigned to any collection. Please select a collection to designate it as cover.');
        }

        $collection->update([
            'cover_image' => $photo->src,
        ]);

        ActivityLog::log('Collection Cover Updated', 'PhotoCollection', $collection->title, "Set '{$photo->title}' as primary cover");

        return back()->with('success', "'{$photo->title}' has been designated as the cover for {$collection->title}.");
    }

    /**
     * Perform batch operations across multiple media assets.
     */
    public function bulkUpdate(BulkUpdateMediaRequest $request): RedirectResponse
    {
        Gate::authorize('update', Photograph::class);

        $validated = $request->validated();
        $ids = $validated['ids'];
        $action = $validated['action'];

        DB::transaction(function () use ($ids, $action, $validated) {
            match ($action) {
                'assign_collection' => (function () use ($ids, $validated) {
                    $targetSlug = $validated['collection_slug'] ?? null;
                    if ($targetSlug === 'none' || $targetSlug === 'uncategorized' || empty($targetSlug)) {
                        Photograph::whereIn('id', $ids)->update([
                            'collection_id' => null,
                            'collection_slug' => null,
                        ]);
                        ActivityLog::log('Bulk Media Updated', 'Photograph', count($ids).' items', 'Unassigned from collection');
                    } else {
                        $collection = PhotoCollection::where('slug', $targetSlug)->first();
                        Photograph::whereIn('id', $ids)->update([
                            'collection_id' => $collection?->id,
                            'collection_slug' => $targetSlug,
                        ]);
                        ActivityLog::log('Bulk Media Updated', 'Photograph', count($ids).' items', "Assigned to {$targetSlug}");
                    }
                })(),

                'add_tags' => (function () use ($ids, $validated) {
                    $newTags = is_array($validated['tags']) ? $validated['tags'] : array_map('trim', explode(',', $validated['tags']));
                    foreach (Photograph::whereIn('id', $ids)->get() as $p) {
                        $current = is_array($p->tags) ? $p->tags : [];
                        $merged = array_values(array_unique(array_merge($current, $newTags)));
                        $p->update(['tags' => $merged]);
                    }
                    ActivityLog::log('Bulk Media Tagged', 'Photograph', count($ids).' items', 'Added tags: '.implode(', ', $newTags));
                })(),

                'publish' => (function () use ($ids) {
                    Photograph::whereIn('id', $ids)->update(['is_published' => true, 'publish_status' => 'published']);
                    ActivityLog::log('Content Published', 'Photograph', count($ids).' items', 'Batch marked as published');
                })(),

                'unpublish' => (function () use ($ids) {
                    Photograph::whereIn('id', $ids)->update(['is_published' => false, 'publish_status' => 'unpublished']);
                    ActivityLog::log('Content Unpublished', 'Photograph', count($ids).' items', 'Batch marked as unpublished');
                })(),

                'feature' => (function () use ($ids) {
                    Photograph::whereIn('id', $ids)->update(['is_featured' => true]);
                    ActivityLog::log('Bulk Media Featured', 'Photograph', count($ids).' items', 'Marked as featured hero');
                })(),

                'unfeature' => (function () use ($ids) {
                    Photograph::whereIn('id', $ids)->update(['is_featured' => false]);
                    ActivityLog::log('Bulk Media Unfeatured', 'Photograph', count($ids).' items', 'Removed featured status');
                })(),

                default => null,
            };
        });

        $count = count($ids);

        return back()->with('success', "Batch action '{$action}' applied to {$count} asset(s).");
    }

    /**
     * Delete an individual photograph with safety verification against active site references.
     */
    public function destroy(Photograph $photo): RedirectResponse
    {
        Gate::authorize('delete', $photo);

        // Check if photo is actively referenced
        if ($collection = PhotoCollection::where('cover_image', $photo->src)->first()) {
            return back()->with('error', "Cannot delete '{$photo->title}' because it is designated as the cover image for collection '{$collection->title}'. Change the collection cover first.");
        }

        if ($project = Project::where('image', $photo->src)->first()) {
            return back()->with('error', "Cannot delete '{$photo->title}' because it is used as the cover showcase for project '{$project->title}'. Change the project showcase image first.");
        }

        if (ProjectImage::where('image_path', $photo->src)->exists()) {
            return back()->with('error', "Cannot delete '{$photo->title}' because it is included in project case study gallery screenshots.");
        }

        if (PortfolioProfile::where('portrait_image', $photo->src)->exists()) {
            return back()->with('error', "Cannot delete '{$photo->title}' because it is set as your public profile portrait.");
        }

        $src = $photo->src;
        $variants = $photo->variants;
        $title = $photo->title;
        $photo->delete();

        // Safely remove original and separate thumbnail/optimized copies if no other photograph references it
        if ($src && ! Photograph::where('src', $src)->exists()) {
            $this->metadataService->deleteStoredAsset($src, $variants);
        }

        ActivityLog::log('Media Asset Deleted', 'Photograph', $title, 'Removed from Media Library');

        return back()->with('success', "Photograph '{$title}' was removed from the Media Library.");
    }

    /**
     * Bulk delete photographs with strict safety verification against active site usage.
     */
    public function bulkDelete(Request $request): RedirectResponse
    {
        Gate::authorize('delete', Photograph::class);

        $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:photographs,id'],
        ]);

        $ids = $request->input('ids');
        $photos = Photograph::whereIn('id', $ids)->get();

        // Batch-check references across all selected srcs in O(1) queries
        $candidateSrcs = $photos->pluck('src')->filter()->unique()->values()->all();
        $protectedSrcs = [];
        if (! empty($candidateSrcs)) {
            $protectedSrcs = array_flip(array_merge(
                PhotoCollection::whereIn('cover_image', $candidateSrcs)->pluck('cover_image')->all(),
                Project::whereIn('image', $candidateSrcs)->pluck('image')->all(),
                ProjectImage::whereIn('image_path', $candidateSrcs)->pluck('image_path')->all(),
                PortfolioProfile::whereIn('portrait_image', $candidateSrcs)->pluck('portrait_image')->all()
            ));
        }

        $deletedCount = 0;
        $blockedCount = 0;
        $blockedTitles = [];

        foreach ($photos as $photo) {
            if ($photo->src && isset($protectedSrcs[$photo->src])) {
                $blockedCount++;
                $blockedTitles[] = $photo->title;

                continue;
            }

            $src = $photo->src;
            $variants = $photo->variants;
            $photo->delete();
            $deletedCount++;

            // Safely remove original and separate thumbnail/optimized copies if no other photo uses this file
            if ($src && ! Photograph::where('src', $src)->exists()) {
                $this->metadataService->deleteStoredAsset($src, $variants);
            }
        }

        if ($deletedCount > 0) {
            ActivityLog::log('Bulk Media Deleted', 'Photograph', "{$deletedCount} items", 'Removed from Media Library');
        }

        if ($blockedCount > 0) {
            $names = implode(', ', array_slice($blockedTitles, 0, 3));

            return back()->with('warning', "Deleted {$deletedCount} asset(s). {$blockedCount} asset(s) were protected from deletion because they are actively in use ({$names}).");
        }

        return back()->with('success', "Permanently removed {$deletedCount} asset(s) from the Media Library.");
    }

    /**
     * Rescan all media assets on disk to re-extract technical EXIF and color palettes.
     */
    public function rescan(): RedirectResponse
    {
        Gate::authorize('update', Photograph::class);

        $updated = 0;

        // Stream in chunks of 100 so rescanning large collections stays in constant O(1) memory
        Photograph::orderBy('id')->chunkById(100, function ($photos) use (&$updated) {
            foreach ($photos as $photo) {
                $absolutePath = $this->metadataService->resolveAbsolutePath($photo->src);

                if (! $absolutePath || ! file_exists($absolutePath)) {
                    continue;
                }

                $meta = $this->metadataService->extractMetadata($absolutePath, basename($absolutePath));

                // Backfill separated thumbnails & optimized copies for stored originals if missing
                $variants = $photo->variants;
                if (empty($variants) && str_starts_with((string) $photo->src, '/storage/')) {
                    $variants = $this->metadataService->generateVariants(
                        $absolutePath,
                        basename($absolutePath),
                        $meta['mime_type'] ?? ($photo->mime_type ?: 'image/jpeg')
                    );
                }

                $photo->update([
                    'width' => $meta['width'] ?? $photo->width,
                    'height' => $meta['height'] ?? $photo->height,
                    'aspect_ratio' => $meta['aspect_ratio'] ?? $photo->aspect_ratio,
                    'file_size' => $meta['file_size'] ?? $photo->file_size,
                    'mime_type' => $meta['mime_type'] ?? $photo->mime_type,
                    'color_palette' => $meta['color_palette'] ?? $photo->color_palette,
                    'exif_raw' => $meta['exif_raw'] ?? $photo->exif_raw,
                    'variants' => ! empty($variants) ? $variants : $photo->variants,
                ]);

                $photo->syncPhotographicMetadata($meta);

                $updated++;
            }
        });

        ActivityLog::log('Media Library Re-indexed', 'System', "{$updated} items", 'Recalculated technical EXIF and color palettes');

        return back()->with('success', "Media Library re-indexed: {$updated} asset(s) updated with fresh technical metadata.");
    }

    /**
     * Reorder photographs safely by persisting explicit sort_order positions in a transaction.
     */
    public function reorder(Request $request): RedirectResponse
    {
        Gate::authorize('update', Photograph::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:photographs,id'],
        ]);

        $ids = array_values(array_unique($validated['ids']));

        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $photoId) {
                Photograph::where('id', $photoId)->update(['sort_order' => $index + 1]);
            }
        });

        ActivityLog::log('Content Updated', 'Photograph', count($ids).' photographs', 'Reordered display sequence in Media Library');

        return back()->with('success', 'Photograph display order updated.');
    }
}
