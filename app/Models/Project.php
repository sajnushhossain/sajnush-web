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
class Project extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'slug',
        'title',
        'category',
        'role',
        'description',
        'objectives',
        'case_study',
        'problem',
        'solution',
        'technologies',
        'client',
        'url',
        'github_url',
        'image',
        'status',
        'publish_status',
        'is_featured',
        'is_published',
        'sort_order',
    ];

    protected $casts = [
        'technologies' => 'array',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected static function booted(): void
    {
        static::saving(function (self $project) {
            if ($project->isDirty('publish_status') && in_array($project->publish_status, ['draft', 'published', 'unpublished'], true)) {
                $project->is_published = $project->publish_status === 'published';
            } elseif ($project->isDirty('is_published') || ! $project->publish_status) {
                $project->publish_status = $project->is_published ? 'published' : ($project->publish_status === 'unpublished' ? 'unpublished' : 'draft');
            }
        });
    }

    /**
     * @return HasMany<ProjectImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(ProjectImage::class)->orderBy('sort_order');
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
}
