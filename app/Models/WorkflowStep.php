<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkflowStep extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'step_number',
        'title',
        'subtitle',
        'description',
        'deliverables',
    ];

    protected $casts = [
        'step_number' => 'integer',
        'deliverables' => 'array',
    ];
}
