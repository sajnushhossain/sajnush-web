<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

class ContentRevision extends Model
{
    protected $fillable = [
        'content_type',
        'content_id',
        'title',
        'action',
        'snapshot',
        'user_id',
        'user_name',
    ];

    protected $casts = [
        'content_id' => 'integer',
        'snapshot' => 'array',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Record a persistent revision snapshot for safe rollback.
     *
     * @param  array<string, mixed>  $snapshot
     */
    public static function record(
        string $contentType,
        ?int $contentId,
        string $title,
        array $snapshot,
        string $action = 'updated'
    ): self {
        $user = Auth::user();

        return static::create([
            'content_type' => $contentType,
            'content_id' => $contentId,
            'title' => $title,
            'action' => $action,
            'snapshot' => $snapshot,
            'user_id' => $user?->id,
            'user_name' => $user !== null ? $user->name : 'System',
        ]);
    }
}
