<?php

namespace App\Models;

use App\Services\ImageMetadataService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property string|null $publish_status
 */
class Photograph extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'collection_id',
        'collection_slug',
        'title',
        'location',
        'category',
        'date',
        'camera',
        'lens',
        'focal_length',
        'aperture',
        'shutter_speed',
        'iso',
        'src',
        'variants',
        'width',
        'height',
        'aspect_ratio',
        'file_size',
        'mime_type',
        'original_filename',
        'alt_text',
        'color_palette',
        'exif_raw',
        'caption',
        'tags',
        'publish_status',
        'is_featured',
        'is_published',
        'sort_order',
    ];

    protected static function booted(): void
    {
        static::saving(function (self $photo) {
            if ($photo->isDirty('publish_status') && in_array($photo->publish_status, ['draft', 'published', 'unpublished'], true)) {
                $photo->is_published = $photo->publish_status === 'published';
            } elseif ($photo->isDirty('is_published') || ! $photo->publish_status) {
                $photo->publish_status = $photo->is_published ? 'published' : ($photo->publish_status === 'unpublished' ? 'unpublished' : 'draft');
            }
        });
    }

    protected $casts = [
        'tags' => 'array',
        'color_palette' => 'array',
        'exif_raw' => 'array',
        'variants' => 'array',
        'width' => 'integer',
        'height' => 'integer',
        'file_size' => 'integer',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $hidden = [
        'exif_raw',
    ];

    protected $appends = [
        'formatted_file_size',
        'orientation',
        'dimensions_label',
        'usage_references',
        'thumbnail_url',
        'optimized_url',
        'srcset',
    ];

    /**
     * Optional preloaded usage references to avoid 4xN N+1 queries on large paginated listings.
     *
     * @var array<int, array{type: string, name: string, url: string}>|null
     */
    protected ?array $preloadedUsageReferences = null;

    /**
     * Set preloaded usage references on this model instance.
     *
     * @param  array<int, array{type: string, name: string, url: string}>  $references
     */
    public function setPreloadedUsageReferences(array $references): static
    {
        $this->preloadedUsageReferences = $references;

        return $this;
    }

    /**
     * Batch-preload usage_references for an entire collection of Photograph models in O(1) SQL queries
     * (4 bulk WHERE IN queries total regardless of page size) to scale cleanly to large libraries.
     *
     * @param  iterable<Photograph>  $photographs
     */
    public static function preloadUsageReferences(iterable $photographs): void
    {
        $items = collect($photographs);
        if ($items->isEmpty()) {
            return;
        }

        $srcs = $items->pluck('src')->filter()->unique()->values()->all();
        if (empty($srcs)) {
            $items->each(fn (self $p) => $p->setPreloadedUsageReferences([]));

            return;
        }

        $coverCollections = PhotoCollection::whereIn('cover_image', $srcs)
            ->get(['title', 'slug', 'cover_image'])
            ->keyBy('cover_image');

        $projectCovers = Project::whereIn('image', $srcs)
            ->get(['title', 'slug', 'image'])
            ->keyBy('image');

        $projectImages = ProjectImage::whereIn('image_path', $srcs)
            ->with('project:id,title,slug')
            ->get(['project_id', 'image_path'])
            ->keyBy('image_path');

        $profiles = PortfolioProfile::whereIn('portrait_image', $srcs)
            ->get(['full_name', 'portrait_image'])
            ->keyBy('portrait_image');

        foreach ($items as $photo) {
            $refs = [];
            $src = $photo->src;

            if ($src) {
                if ($cover = $coverCollections->get($src)) {
                    $refs[] = [
                        'type' => 'Collection Cover',
                        'name' => $cover->title,
                        'url' => "/photography/{$cover->slug}",
                    ];
                }

                if ($project = $projectCovers->get($src)) {
                    $refs[] = [
                        'type' => 'Project Cover',
                        'name' => $project->title,
                        'url' => "/projects/{$project->slug}",
                    ];
                }

                if (($projectImg = $projectImages->get($src)) && $projectImg->project) {
                    $refs[] = [
                        'type' => 'Project Case Study',
                        'name' => $projectImg->project->title,
                        'url' => "/projects/{$projectImg->project->slug}",
                    ];
                }

                if ($profile = $profiles->get($src)) {
                    $refs[] = [
                        'type' => 'Profile Portrait',
                        'name' => $profile->full_name,
                        'url' => '/about',
                    ];
                }
            }

            if ($photo->relationLoaded('collection') && $photo->collection) {
                $refs[] = [
                    'type' => 'Photography Collection',
                    'name' => $photo->collection->title,
                    'url' => "/photography/{$photo->collection->slug}",
                ];
            }

            $photo->setPreloadedUsageReferences($refs);
        }
    }

    /**
     * @return BelongsTo<PhotoCollection, $this>
     */
    public function collection(): BelongsTo
    {
        return $this->belongsTo(PhotoCollection::class, 'collection_id');
    }

    /**
     * Separate relational photographic metadata record preserved independently of stripped derivatives.
     *
     * @return HasOne<PhotographMetadata, $this>
     */
    public function metadata(): HasOne
    {
        return $this->hasOne(PhotographMetadata::class, 'photograph_id');
    }

    /**
     * Persist or update the separated photographic metadata row for this photograph.
     *
     * @param  array<string, mixed>  $data
     */
    public function syncPhotographicMetadata(array $data): PhotographMetadata
    {
        $payload = array_filter([
            'camera_make' => $data['camera_make'] ?? null,
            'camera_model' => $data['camera_model'] ?? ($data['camera'] ?? $this->camera),
            'lens_model' => $data['lens_model'] ?? ($data['lens'] ?? $this->lens),
            'focal_length' => $data['focal_length'] ?? $this->focal_length,
            'focal_length_35mm' => $data['focal_length_35mm'] ?? null,
            'aperture' => $data['aperture'] ?? $this->aperture,
            'shutter_speed' => $data['shutter_speed'] ?? $this->shutter_speed,
            'iso' => $data['iso'] ?? $this->iso,
            'exposure_bias' => $data['exposure_bias'] ?? null,
            'metering_mode' => $data['metering_mode'] ?? null,
            'white_balance' => $data['white_balance'] ?? null,
            'color_space' => $data['color_space'] ?? null,
            'flash' => $data['flash'] ?? null,
            'captured_at' => $data['captured_at'] ?? null,
            'width' => $data['width'] ?? $this->width,
            'height' => $data['height'] ?? $this->height,
            'aspect_ratio' => $data['aspect_ratio'] ?? $this->aspect_ratio,
            'orientation' => $data['orientation'] ?? $this->orientation,
            'mime_type' => $data['mime_type'] ?? $this->mime_type,
            'file_size' => $data['file_size'] ?? $this->file_size,
            'color_palette' => $data['color_palette'] ?? $this->color_palette,
            'technical_exif' => $data['exif_raw'] ?? ($data['technical_exif'] ?? $this->exif_raw),
        ], fn ($value) => $value !== null);

        return PhotographMetadata::updateOrCreate(
            ['photograph_id' => $this->id],
            $payload
        );
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    /**
     * Human readable file size (e.g. 3.2 MB, 840 KB).
     */
    public function getFormattedFileSizeAttribute(): string
    {
        $bytes = $this->file_size;
        if (! $bytes) {
            return '—';
        }

        if ($bytes >= 1048576) {
            return round($bytes / 1048576, 1).' MB';
        }

        if ($bytes >= 1024) {
            return round($bytes / 1024, 0).' KB';
        }

        return $bytes.' B';
    }

    /**
     * Orientation category: Landscape, Portrait, or Square.
     */
    public function getOrientationAttribute(): string
    {
        if ($this->width && $this->height) {
            if ($this->width > $this->height) {
                return 'Landscape';
            } elseif ($this->height > $this->width) {
                return 'Portrait';
            }

            return 'Square';
        }

        if ($this->aspect_ratio) {
            if (str_contains($this->aspect_ratio, 'Landscape')) {
                return 'Landscape';
            }
            if (str_contains($this->aspect_ratio, 'Portrait')) {
                return 'Portrait';
            }
            if (str_contains($this->aspect_ratio, 'Square')) {
                return 'Square';
            }
        }

        return 'Landscape';
    }

    /**
     * Formatted dimensions string (e.g. "6240 × 4160 px").
     */
    public function getDimensionsLabelAttribute(): string
    {
        if ($this->width && $this->height) {
            return "{$this->width} × {$this->height} px";
        }

        return 'Standard Res';
    }

    /**
     * Guard src so a private server filesystem path can never be serialized or exposed publicly.
     */
    public function getSrcAttribute(?string $value): ?string
    {
        return ImageMetadataService::sanitizePublicUrl($value);
    }

    /**
     * Guard original_filename so only a bare filename (never a directory path) is ever exposed.
     */
    public function getOriginalFilenameAttribute(?string $value): ?string
    {
        return ImageMetadataService::sanitizeFilename($value);
    }

    /**
     * Guard variants map so every derivative entry is strictly a safe public web URL.
     *
     * @return array<string, string>|null
     */
    public function getVariantsAttribute(mixed $value): ?array
    {
        if (is_string($value)) {
            $decoded = json_decode($value, true);
            $value = is_array($decoded) ? $decoded : null;
        }

        if (! is_array($value)) {
            return null;
        }

        $safe = [];
        foreach ($value as $key => $url) {
            if (is_string($url) && ImageMetadataService::isSafePublicUrl($url)) {
                $safe[$key] = trim($url);
            }
        }

        return ! empty($safe) ? $safe : null;
    }

    /**
     * Dedicated thumbnail URL (from media/thumbnails/), falling back to original src for legacy/seeded records.
     */
    public function getThumbnailUrlAttribute(): ?string
    {
        return $this->variants['thumbnail'] ?? $this->src;
    }

    /**
     * Dedicated optimized display URL (from media/optimized/), falling back to original src for legacy/seeded records.
     */
    public function getOptimizedUrlAttribute(): ?string
    {
        return $this->variants['large']
            ?? $this->variants['medium']
            ?? $this->variants['thumbnail']
            ?? $this->src;
    }

    /**
     * Responsive srcset built exclusively from separated thumbnail and optimized display copies.
     */
    public function getSrcsetAttribute(): ?string
    {
        $variants = $this->variants;
        if (! is_array($variants) || empty($variants)) {
            return null;
        }

        $origWidth = $this->width ?: 1600;
        $widths = [
            'thumbnail' => min($origWidth, 400),
            'medium' => min($origWidth, 800),
            'large' => min($origWidth, 1600),
        ];

        $entries = [];
        $seenWidths = [];
        foreach ($widths as $key => $w) {
            if (! empty($variants[$key]) && ! isset($seenWidths[$w])) {
                $entries[] = "{$variants[$key]} {$w}w";
                $seenWidths[$w] = true;
            }
        }

        return ! empty($entries) ? implode(', ', $entries) : null;
    }

    /**
     * Inspect all active system entities where this image source is actively referenced.
     * Prevents accidental deletion of live website assets.
     *
     * @return array<int, array{type: string, name: string, url: string}>
     */
    public function getUsageReferencesAttribute(): array
    {
        if ($this->preloadedUsageReferences !== null) {
            return $this->preloadedUsageReferences;
        }

        $refs = [];
        $src = $this->src;

        if (! $src) {
            return $refs;
        }

        // 1. Is this a Collection Cover?
        $coverCollection = PhotoCollection::where('cover_image', $src)->first();
        if ($coverCollection) {
            $refs[] = [
                'type' => 'Collection Cover',
                'name' => $coverCollection->title,
                'url' => "/photography/{$coverCollection->slug}",
            ];
        }

        // 2. Is this inside a Project Cover or Screenshots?
        $projectCover = Project::where('image', $src)->first();
        if ($projectCover) {
            $refs[] = [
                'type' => 'Project Cover',
                'name' => $projectCover->title,
                'url' => "/projects/{$projectCover->slug}",
            ];
        }

        $projectImage = ProjectImage::where('image_path', $src)->with('project')->first();
        if ($projectImage && $projectImage->project) {
            $refs[] = [
                'type' => 'Project Case Study',
                'name' => $projectImage->project->title,
                'url' => "/projects/{$projectImage->project->slug}",
            ];
        }

        // 3. Is this the Profile Portrait?
        $profile = PortfolioProfile::where('portrait_image', $src)->first();
        if ($profile) {
            $refs[] = [
                'type' => 'Profile Portrait',
                'name' => $profile->full_name,
                'url' => '/about',
            ];
        }

        // 4. Primary Collection assignment
        if ($this->collection) {
            $refs[] = [
                'type' => 'Photography Collection',
                'name' => $this->collection->title,
                'url' => "/photography/{$this->collection->slug}",
            ];
        }

        return $refs;
    }
}
