<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Equipment extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $table = 'equipment';

    protected $fillable = [
        'name',
        'category',
        'specs',
        'focal_aperture',
        'condition',
        'in_kit',
        'sort_order',
    ];

    protected $casts = [
        'in_kit' => 'boolean',
        'sort_order' => 'integer',
    ];
}
