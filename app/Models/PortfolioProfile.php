<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PortfolioProfile extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'full_name',
        'headline',
        'bio',
        'developer_intro',
        'photography_intro',
        'creative_philosophy',
        'portrait_image',
        'resume_url',
        'location',
        'email',
        'phone',
        'is_available_for_hire',
    ];

    protected $casts = [
        'is_available_for_hire' => 'boolean',
    ];

    /**
     * Get or initialize the singleton profile record.
     */
    public static function current(): self
    {
        return static::firstOrCreate([], [
            'full_name' => 'Sajnush Hossain',
            'headline' => 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
            'bio' => 'Laravel Full-Stack Developer, Interactive 3D Web Creator, and Documentary Photographer based in Jashore, Bangladesh. Building scalable Laravel & React platforms, immersive Three.js 3D websites, and authentic visual narratives.',
            'developer_intro' => 'Full-stack web engineer specializing in Laravel 13, PHP 8.4, React, and TypeScript — architecting custom SaaS platforms, CMS engines, REST APIs, and interactive 3D websites powered by Three.js, React Three Fiber, and WebGL.',
            'photography_intro' => 'Documenting the raw atmospheric reality of northern borderlands, street life, and negative space through 35mm optical framing.',
            'creative_philosophy' => 'Where logic meets the shutter. Engineering provides the structural architecture; photography preserves the fleeting soul.',
            'portrait_image' => '/images/profile/sajnush-portrait.jpg',
            'resume_url' => '/resume.pdf',
            'location' => 'Jashore, Bangladesh',
            'email' => 'contact@sajnushhossain.info',
            'phone' => '+880 1700 000000',
            'is_available_for_hire' => true,
        ]);
    }
}
