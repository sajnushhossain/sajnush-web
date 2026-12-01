<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string|null $publish_status
 */
class PhotoCollection extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'slug',
        'title',
        'subtitle',
        'cover_image',
        'description',
        'publish_status',
        'is_published',
        'sort_order',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Model-level safety hook: deleting a collection (via controller, CLI, or Eloquent)
     * detaches associated photographs into Uncategorized without ever deleting their
     * records, metadata, or physical image files used by other published content.
     */
    protected static function booted(): void
    {
        static::saving(function (self $collection) {
            if ($collection->isDirty('publish_status') && in_array($collection->publish_status, ['draft', 'published', 'unpublished'], true)) {
                $collection->is_published = $collection->publish_status === 'published';
            } elseif ($collection->isDirty('is_published') || ! $collection->publish_status) {
                $collection->publish_status = $collection->is_published ? 'published' : ($collection->publish_status === 'unpublished' ? 'unpublished' : 'draft');
            }
        });

        static::deleting(function (PhotoCollection $collection) {
            Photograph::where('collection_id', $collection->id)
                ->orWhere('collection_slug', $collection->slug)
                ->update([
                    'collection_id' => null,
                    'collection_slug' => null,
                ]);
        });
    }

    /**
     * Count how many photographs in this collection are actively referenced by other published content
     * (other collection covers, published projects/screenshots, profile portrait, services, testimonials, or featured heroes).
     */
    public function countPhotographsUsedInOtherPublishedContent(): int
    {
        $photos = Photograph::where('collection_id', $this->id)
            ->orWhere('collection_slug', $this->slug)
            ->get(['id', 'src', 'is_published', 'is_featured']);

        if ($photos->isEmpty()) {
            return 0;
        }

        $srcs = $photos->pluck('src')->filter()->unique()->values();

        $otherCollectionCovers = $srcs->isNotEmpty()
            ? self::published()->where('id', '!=', $this->id)->whereIn('cover_image', $srcs)->pluck('cover_image')->all()
            : [];

        $publishedProjectCovers = $srcs->isNotEmpty()
            ? Project::published()->whereIn('image', $srcs)->pluck('image')->all()
            : [];

        $publishedProjectShots = $srcs->isNotEmpty()
            ? ProjectImage::whereIn('image_path', $srcs)
                ->whereHas('project', fn ($q) => $q->where('is_published', true))
                ->pluck('image_path')
                ->all()
            : [];

        $profilePortraits = $srcs->isNotEmpty()
            ? PortfolioProfile::whereIn('portrait_image', $srcs)->pluck('portrait_image')->all()
            : [];

        $activeServices = $srcs->isNotEmpty()
            ? Service::active()->whereIn('image', $srcs)->pluck('image')->all()
            : [];

        $publishedTestimonials = $srcs->isNotEmpty()
            ? Testimonial::published()->whereIn('avatar', $srcs)->pluck('avatar')->all()
            : [];

        $referencedSrcLookup = array_flip(array_merge(
            $otherCollectionCovers,
            $publishedProjectCovers,
            $publishedProjectShots,
            $profilePortraits,
            $activeServices,
            $publishedTestimonials
        ));

        return $photos->filter(function (Photograph $photo) use ($referencedSrcLookup) {
            return ($photo->is_published && $photo->is_featured)
                || ($photo->src && isset($referencedSrcLookup[$photo->src]));
        })->count();
    }

    /**
     * @return HasMany<Photograph, $this>
     */
    public function photographs(): HasMany
    {
        return $this->hasMany(Photograph::class, 'collection_id')->orderBy('sort_order');
    }

    /**
     * @return HasMany<Photograph, $this>
     */
    public function publishedPhotographs(): HasMany
    {
        return $this->hasMany(Photograph::class, 'collection_id')->where('is_published', true)->orderBy('sort_order');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
