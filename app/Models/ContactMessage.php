<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    public const WHATSAPP_PENDING = 'pending';

    public const WHATSAPP_SENT = 'sent';

    public const WHATSAPP_FAILED = 'failed';

    public const WHATSAPP_UNCONFIGURED = 'unconfigured';

    protected $fillable = [
        'name',
        'email',
        'discipline',
        'timeline',
        'message',
        'submission_fingerprint',
        'is_read',
        'is_archived',
        'whatsapp_status',
        'whatsapp_message_id',
        'whatsapp_attempts',
        'whatsapp_error',
        'whatsapp_sent_at',
        'whatsapp_last_attempt_at',
    ];

    protected $hidden = [
        'submission_fingerprint',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'is_archived' => 'boolean',
        'whatsapp_attempts' => 'integer',
        'whatsapp_sent_at' => 'datetime',
        'whatsapp_last_attempt_at' => 'datetime',
    ];
}
