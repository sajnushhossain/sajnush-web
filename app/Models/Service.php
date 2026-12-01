<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string|null $publish_status
 */
class Service extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'title',
        'subtitle',
        'description',
        'image',
        'deliverables',
        'publish_status',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'deliverables' => 'array',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected static function booted(): void
    {
        static::saving(function (self $service) {
            if ($service->isDirty('publish_status') && in_array($service->publish_status, ['draft', 'published', 'unpublished'], true)) {
                $service->is_active = $service->publish_status === 'published';
            } elseif ($service->isDirty('is_active') || ! $service->publish_status) {
                $service->publish_status = $service->is_active ? 'published' : ($service->publish_status === 'unpublished' ? 'unpublished' : 'draft');
            }
        });
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_active', true)->where('publish_status', 'published');
    }
}
