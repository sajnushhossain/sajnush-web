<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePhotographRequest;
use App\Http\Requests\Admin\UpdatePhotographRequest;
use App\Models\ActivityLog;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PhotographyController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        $query = Photograph::with('collection')->orderBy('sort_order')->latest('id');

        // Search by title, location, camera, or caption
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('camera', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('caption', 'like', "%{$search}%");
            });
        }

        // Filter by collection
        if ($collectionSlug = $request->input('collection')) {
            $query->where('collection_slug', $collectionSlug);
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

        $photographs = $query->paginate(24)->withQueryString();
        $collections = PhotoCollection::orderBy('sort_order')->get(['id', 'title', 'slug']);
        $categories = Photograph::distinct()->whereNotNull('category')->pluck('category');

        return Inertia::render('Admin/Photography', [
            'photographs' => $photographs,
            'collections' => $collections,
            'categories' => $categories,
            'filters' => $request->only(['search', 'collection', 'status']),
        ]);
    }

    public function store(StorePhotographRequest $request): RedirectResponse
    {
        Gate::authorize('create', Photograph::class);

        $validated = $request->validated();

        $col = null;
        if (! empty($validated['collection_slug'])) {
            $col = PhotoCollection::where('slug', $validated['collection_slug'])->first();
        }

        $tags = [];
        if (! empty($validated['tags'])) {
            $tags = is_array($validated['tags'])
                ? $validated['tags']
                : array_filter(array_map('trim', explode(',', $validated['tags'])));
        }

        DB::transaction(function () use ($request, $validated, $col, $tags) {
            $metadataService = app(ImageMetadataService::class);

            // Handle multiple file uploads if provided
            if ($request->hasFile('image_files')) {
                $files = $request->file('image_files');
                $maxOrder = Photograph::max('sort_order') ?? 0;

                foreach ($files as $idx => $file) {
                    $meta = $metadataService->storeUploadedFile($file, $validated['title']);

                    $photo = Photograph::create([
                        'collection_id' => $col?->id,
                        'collection_slug' => $validated['collection_slug'] ?? null,
                        'title' => count($files) > 1 ? "{$validated['title']} #".($idx + 1) : $validated['title'],
                        'location' => $validated['location'] ?? 'Field Archive',
                        'category' => $validated['category'] ?? 'Monochrome',
                        'date' => $validated['date'] ?? ($meta['date'] ?? date('Y')),
                        'camera' => $validated['camera'] ?? ($meta['camera'] ?? 'Fujifilm X-T5'),
                        'lens' => $validated['lens'] ?? ($meta['lens'] ?? 'XF 35mm f/1.4 R'),
                        'focal_length' => $validated['focal_length'] ?? ($meta['focal_length'] ?? '35mm'),
                        'aperture' => $validated['aperture'] ?? ($meta['aperture'] ?? 'f/2.8'),
                        'shutter_speed' => $validated['shutter_speed'] ?? ($meta['shutter_speed'] ?? '1/250s'),
                        'iso' => $validated['iso'] ?? ($meta['iso'] ?? '160'),
                        'src' => $meta['src'],
                        'variants' => $meta['variants'] ?? null,
                        'width' => $meta['width'] ?? null,
                        'height' => $meta['height'] ?? null,
                        'aspect_ratio' => $meta['aspect_ratio'] ?? null,
                        'file_size' => $meta['file_size'] ?? null,
                        'mime_type' => $meta['mime_type'] ?? null,
                        'original_filename' => $meta['original_filename'] ?? null,
                        'color_palette' => $meta['color_palette'] ?? null,
                        'exif_raw' => $meta['exif_raw'] ?? null,
                        'caption' => $validated['caption'] ?? '',
                        'tags' => $tags,
                        'is_featured' => $request->boolean('is_featured', false),
                        'is_published' => $request->boolean('is_published', true),
                        'sort_order' => $maxOrder + $idx + 1,
                    ]);

                    $photo->syncPhotographicMetadata($meta);

                    ActivityLog::log('Created Photograph', 'Photograph', $photo->title, "Uploaded in batch to {$photo->collection_slug}");
                }
            } else {
                // Single photograph upload or src path
                $src = $validated['src'] ?? null;
                $meta = null;

                if ($request->hasFile('image_file')) {
                    $meta = $metadataService->storeUploadedFile($request->file('image_file'), $validated['title']);
                    $src = $meta['src'];
                }

                if (! $src) {
                    $src = '/images/photography/harbin/DSCF8197.jpg';
                }

                $photo = Photograph::create([
                    'collection_id' => $col?->id,
                    'collection_slug' => $validated['collection_slug'] ?? null,
                    'title' => $validated['title'],
                    'location' => $validated['location'] ?? 'Field Archive',
                    'category' => $validated['category'] ?? 'Monochrome',
                    'date' => $validated['date'] ?? ($meta['date'] ?? date('Y')),
                    'camera' => $validated['camera'] ?? ($meta['camera'] ?? 'Fujifilm X-T5'),
                    'lens' => $validated['lens'] ?? ($meta['lens'] ?? 'XF 35mm f/1.4 R'),
                    'focal_length' => $validated['focal_length'] ?? ($meta['focal_length'] ?? '35mm'),
                    'aperture' => $validated['aperture'] ?? ($meta['aperture'] ?? 'f/2.8'),
                    'shutter_speed' => $validated['shutter_speed'] ?? ($meta['shutter_speed'] ?? '1/250s'),
                    'iso' => $validated['iso'] ?? ($meta['iso'] ?? '160'),
                    'src' => $src,
                    'variants' => $meta['variants'] ?? null,
                    'width' => $meta['width'] ?? null,
                    'height' => $meta['height'] ?? null,
                    'aspect_ratio' => $meta['aspect_ratio'] ?? null,
                    'file_size' => $meta['file_size'] ?? null,
                    'mime_type' => $meta['mime_type'] ?? null,
                    'original_filename' => $meta['original_filename'] ?? null,
                    'color_palette' => $meta['color_palette'] ?? null,
                    'exif_raw' => $meta['exif_raw'] ?? null,
                    'caption' => $validated['caption'] ?? '',
                    'tags' => $tags,
                    'is_featured' => $request->boolean('is_featured', false),
                    'is_published' => $request->boolean('is_published', true),
                    'sort_order' => (Photograph::max('sort_order') ?? 0) + 1,
                ]);

                if ($meta !== null) {
                    $photo->syncPhotographicMetadata($meta);
                }

                ActivityLog::log('Created Photograph', 'Photograph', $photo->title, "Registered in {$photo->collection_slug}");
            }
        });

        return redirect()->back()->with('success', 'Photograph(s) saved to database successfully.');
    }

    public function update(UpdatePhotographRequest $request, Photograph $photo): RedirectResponse
    {
        Gate::authorize('update', $photo);

        $validated = $request->validated();

        $col = null;
        if (! empty($validated['collection_slug'])) {
            $col = PhotoCollection::where('slug', $validated['collection_slug'])->first();
        }

        $src = $validated['src'] ?? $photo->src;
        $meta = null;

        // Replace photograph image file via Laravel filesystem abstraction if provided
        if ($request->hasFile('image_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('image_file'), $validated['title']);
            $src = $meta['src'];
        }

        $tags = $photo->tags;
        if (isset($validated['tags'])) {
            $tags = is_array($validated['tags'])
                ? $validated['tags']
                : array_filter(array_map('trim', explode(',', $validated['tags'])));
        }

        $wasPublished = (bool) $photo->is_published;
        $publishStatus = $request->input('publish_status');
        $isPublished = $request->has('publish_status')
            ? $publishStatus === 'published'
            : $request->boolean('is_published', $photo->is_published);

        $photo->update([
            'collection_id' => $col?->id,
            'collection_slug' => $validated['collection_slug'] ?? $photo->collection_slug,
            'title' => $validated['title'],
            'location' => $validated['location'] ?? $photo->location,
            'category' => $validated['category'] ?? $photo->category,
            'date' => $validated['date'] ?? $photo->date,
            'camera' => $validated['camera'] ?? $photo->camera,
            'lens' => $validated['lens'] ?? $photo->lens,
            'focal_length' => $validated['focal_length'] ?? $photo->focal_length,
            'aperture' => $validated['aperture'] ?? $photo->aperture,
            'shutter_speed' => $validated['shutter_speed'] ?? $photo->shutter_speed,
            'iso' => $validated['iso'] ?? $photo->iso,
            'src' => $src,
            'variants' => $meta['variants'] ?? $photo->variants,
            'width' => $meta['width'] ?? $photo->width,
            'height' => $meta['height'] ?? $photo->height,
            'aspect_ratio' => $meta['aspect_ratio'] ?? $photo->aspect_ratio,
            'file_size' => $meta['file_size'] ?? $photo->file_size,
            'mime_type' => $meta['mime_type'] ?? $photo->mime_type,
            'original_filename' => $meta['original_filename'] ?? $photo->original_filename,
            'color_palette' => $meta['color_palette'] ?? $photo->color_palette,
            'exif_raw' => $meta['exif_raw'] ?? $photo->exif_raw,
            'caption' => $validated['caption'] ?? $photo->caption,
            'tags' => $tags,
            'publish_status' => in_array($publishStatus, ['draft', 'published', 'unpublished'], true)
                ? $publishStatus
                : ($isPublished ? 'published' : ($photo->publish_status === 'unpublished' ? 'unpublished' : 'draft')),
            'is_featured' => $request->boolean('is_featured', $photo->is_featured),
            'is_published' => $isPublished,
            'sort_order' => $validated['sort_order'] ?? $photo->sort_order,
        ]);

        if ($meta !== null) {
            $photo->syncPhotographicMetadata($meta);
        }

        if (! $wasPublished && $isPublished) {
            ActivityLog::log('Content Published', 'Photograph', $photo->title, 'Photograph published to public gallery');
        } elseif ($wasPublished && ! $isPublished) {
            ActivityLog::log('Content Unpublished', 'Photograph', $photo->title, 'Photograph hidden from public gallery');
        } else {
            ActivityLog::log('Updated Photograph', 'Photograph', $photo->title, 'Optics and metadata revised in database');
        }

        return redirect()->back()->with('success', "Photograph [{$photo->title}] updated successfully.");
    }

    public function destroy(Photograph $photo): RedirectResponse
    {
        Gate::authorize('delete', $photo);

        $title = $photo->title;
        $src = $photo->src;
        $variants = $photo->variants;

        // Prevent accidental deletion of media referenced elsewhere
        $isReferencedInCollectionCover = PhotoCollection::where('cover_image', $src)->exists();
        $isReferencedInProjects = Project::where('image', $src)->exists();
        $isReferencedInProfile = PortfolioProfile::where('portrait_image', $src)->exists();
        $otherPhotoReferences = Photograph::where('src', $src)->where('id', '!=', $photo->id)->exists();

        $photo->delete();

        // Safely delete stored asset & derivatives via root-contained ImageMetadataService (prevents traversal)
        if ($src && ! $isReferencedInCollectionCover && ! $isReferencedInProjects && ! $isReferencedInProfile && ! $otherPhotoReferences) {
            app(ImageMetadataService::class)->deleteStoredAsset($src, $variants);
        }

        ActivityLog::log('Deleted Photograph', 'Photograph', $title, 'Safely removed from database archive');

        return redirect()->back()->with('success', "Photograph [{$title}] deleted successfully.");
    }
}
