<?php

namespace App\Http\Controllers;

use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SkillCategory;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /**
     * Display the Developer Laboratory project catalogue, technologies, and services from database.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $projects = Project::published()->with('images')->orderBy('sort_order')->latest('id')->get();
        $skillCategories = SkillCategory::with(['skills' => fn ($q) => $q->published()->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();
        $skills = Skill::published()->with('skillCategory')->orderBy('sort_order')->get();
        $services = Service::active()->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('Projects/Index', [
            'profile' => $profile,
            'projects' => $projects,
            'skillCategories' => $skillCategories,
            'skills' => $skills,
            'services' => $services,
            'meta' => [
                'title' => "Developer Laboratory · {$author}",
                'description' => $profile->developer_intro ?: ($settings['seo_description'] ?? 'Curated development exhibits, full-stack Laravel systems, and interactive 3D web projects.'),
                'keywords' => $settings['seo_keywords'] ?? 'Laravel Full-Stack Developer, 3D Websites, React, TypeScript, Case Studies',
                'og_image' => ($projects->first() !== null ? $projects->first()->image : null) ?? ($settings['seo_og_image'] ?? null),
                'canonical_url' => route('projects.index'),
                'brand' => $settings['brand_moniker'] ?? 'AYESHA.SH',
            ],
        ]);
    }

    /**
     * Display a single published project case study from database.
     */
    public function show(string $slug): Response
    {
        $project = Project::published()->with('images')->where('slug', $slug)->firstOrFail();
        $otherProjects = Project::published()->where('id', '!=', $project->id)->orderBy('sort_order')->take(3)->get();
        $settings = SiteSetting::pluck('value', 'key')->all();

        return Inertia::render('Projects/Show', [
            'project' => $project,
            'otherProjects' => $otherProjects,
            'meta' => [
                'title' => "{$project->title} · Case Study",
                'description' => $project->description ?: ($project->case_study ?: "{$project->title} technical case study."),
                'keywords' => is_array($project->technologies) && count($project->technologies) > 0
                    ? implode(', ', $project->technologies)
                    : ($settings['seo_keywords'] ?? null),
                'og_image' => $project->image,
                'canonical_url' => route('projects.show', $project->slug),
            ],
        ]);
    }
}
