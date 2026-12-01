<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string|null $publish_status
 */
class Testimonial extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'author',
        'designation',
        'organization',
        'content',
        'avatar',
        'publish_status',
        'is_verified',
        'is_featured',
        'is_published',
    ];

    protected $casts = [
        'is_verified' => 'boolean',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::saving(function (self $testimonial) {
            if ($testimonial->isDirty('publish_status') && in_array($testimonial->publish_status, ['draft', 'published', 'unpublished'], true)) {
                $testimonial->is_published = $testimonial->is_verified && $testimonial->publish_status === 'published';
                if (! $testimonial->is_verified && $testimonial->publish_status === 'published') {
                    $testimonial->publish_status = 'draft';
                }
            } elseif ($testimonial->isDirty('is_published') || ! $testimonial->publish_status) {
                $testimonial->publish_status = $testimonial->is_published ? 'published' : ($testimonial->publish_status === 'unpublished' ? 'unpublished' : 'draft');
            }
        });
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_verified', true)->where('is_published', true);
    }
}
