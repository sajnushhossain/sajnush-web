<?php

namespace App\Http\Controllers;

use App\Models\PortfolioProfile;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SkillCategory;
use Inertia\Inertia;
use Inertia\Response;

class SkillController extends Controller
{
    /**
     * Display the full technical arsenal, framework matrices, and development services from database.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $categories = SkillCategory::with(['skills' => fn ($q) => $q->published()->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        $skills = Skill::published()->with('skillCategory')->orderBy('sort_order')->get();
        $services = Service::active()->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('Skills', [
            'profile' => $profile,
            'categories' => $categories,
            'skills' => $skills,
            'services' => $services,
            'meta' => [
                'title' => "Technical Arsenal · {$author}",
                'description' => $profile->developer_intro ?: 'Complete framework matrix spanning React, TypeScript, PHP 8.4, Laravel, Three.js, GSAP, and engineering services.',
                'keywords' => $settings['seo_keywords'] ?? null,
                'og_image' => $settings['seo_og_image'] ?? $profile->portrait_image ?? null,
                'canonical_url' => route('skills'),
            ],
        ]);
    }
}
