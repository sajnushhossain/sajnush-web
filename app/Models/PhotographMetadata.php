<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotographMetadata extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $table = 'photograph_metadata';

    protected $fillable = [
        'photograph_id',
        'camera_make',
        'camera_model',
        'lens_model',
        'focal_length',
        'focal_length_35mm',
        'aperture',
        'shutter_speed',
        'iso',
        'exposure_bias',
        'metering_mode',
        'white_balance',
        'color_space',
        'flash',
        'captured_at',
        'width',
        'height',
        'aspect_ratio',
        'orientation',
        'mime_type',
        'file_size',
        'color_palette',
        'technical_exif',
    ];

    protected $casts = [
        'captured_at' => 'datetime',
        'width' => 'integer',
        'height' => 'integer',
        'file_size' => 'integer',
        'color_palette' => 'array',
        'technical_exif' => 'array',
    ];

    protected $hidden = [
        'technical_exif',
    ];

    /**
     * @return BelongsTo<Photograph, $this>
     */
    public function photograph(): BelongsTo
    {
        return $this->belongsTo(Photograph::class, 'photograph_id');
    }
}
