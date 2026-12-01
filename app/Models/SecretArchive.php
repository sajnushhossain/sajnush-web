<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SecretArchive extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'category',
        'status',
        'summary',
        'notes',
        'tags',
        'private_asset_path',
        'external_url',
        'sort_order',
        'created_by',
    ];

    protected $casts = [
        'tags' => 'array',
        'sort_order' => 'integer',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
