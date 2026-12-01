<?php

namespace App\Http\Controllers;

use App\Models\Equipment;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SkillCategory;
use App\Models\SocialLink;
use App\Models\Testimonial;
use App\Models\WorkflowStep;
use App\Support\ExhibitionConfig;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Render the continuous cinematic 3D portfolio experience connected to all CMS entities.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $projects = Project::published()->with('images')->orderBy('sort_order')->latest('id')->get();
        $collections = PhotoCollection::published()->with(['publishedPhotographs.metadata'])->orderBy('sort_order')->get();
        $collections->each(fn (PhotoCollection $col) => $col->publishedPhotographs->each(fn (Photograph $p) => $p->setPreloadedUsageReferences([])));

        $featuredPhotos = Photograph::published()
            ->featured()
            ->where(function ($q) {
                $q->whereNull('collection_id')
                    ->orWhereHas('collection', fn ($c) => $c->published());
            })
            ->with(['collection:id,title,slug', 'metadata'])
            ->orderBy('sort_order')
            ->latest('id')
            ->get();
        $featuredPhotos->each->setPreloadedUsageReferences([]);

        $skillCategories = SkillCategory::with(['skills' => fn ($q) => $q->published()->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();
        $skills = Skill::published()->with('skillCategory')->orderBy('sort_order')->get();
        $services = Service::active()->orderBy('sort_order')->get();
        $equipment = Equipment::where('in_kit', true)->orderBy('sort_order')->get();
        $workflowSteps = WorkflowStep::orderBy('step_number')->get();
        $testimonials = Testimonial::published()->latest('id')->get();
        $socialLinks = SocialLink::where('is_active', true)->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $exhibition = ExhibitionConfig::fromSettings($settings);

        $heroProject = null;
        if (! empty($settings['homepage_hero_project_id'])) {
            $heroProject = $projects->firstWhere('id', (int) $settings['homepage_hero_project_id']);
        }
        $heroProject = $heroProject ?: $projects->firstWhere('is_featured', true) ?: $projects->first();

        $featuredCollection = null;
        if (! empty($settings['homepage_featured_collection_id'])) {
            $featuredCollection = $collections->firstWhere('id', (int) $settings['homepage_featured_collection_id']);
        }
        $featuredCollection = $featuredCollection ?: $collections->first();

        return Inertia::render('Home', [
            'profile' => $profile,
            'projects' => $projects,
            'heroProject' => $heroProject,
            'collections' => $collections,
            'featuredCollection' => $featuredCollection,
            'featuredPhotos' => $featuredPhotos,
            'homepageIntro' => ($settings['homepage_intro'] ?? '') ?: ($profile->bio ?? ''),
            'skillCategories' => $skillCategories,
            'skills' => $skills,
            'services' => $services,
            'equipment' => $equipment,
            'workflowSteps' => $workflowSteps,
            'testimonials' => $testimonials,
            'socialLinks' => $socialLinks,
            'settings' => $settings,
            'exhibition' => $exhibition,
            'status' => session('status'),
            'meta' => [
                'title' => ($settings['seo_title'] ?? '') ?: (($settings['site_name'] ?? '') ?: 'SAJNUSH — The Art of Becoming'),
                'tagline' => ($settings['site_tagline'] ?? '') ?: 'The Art of Becoming',
                'description' => ($settings['seo_description'] ?? '') ?: ($profile->bio ?: 'Laravel Full-Stack Developer, 3D Website Creator & Documentary Photographer based in Jashore, Bangladesh. Where Logic Meets The Shutter.'),
                'keywords' => ($settings['seo_keywords'] ?? '') ?: 'Laravel Full-Stack Developer, 3D Website Developer, Three.js, WebGL, React, TypeScript, PHP 8.4, Documentary Photography',
                'brand' => ($settings['brand_moniker'] ?? '') ?: 'AYESHA.SH',
                'location' => ($profile->location ?: ($settings['location_city'] ?? '')) ?: 'Jashore, Bangladesh',
                'author' => ($profile->full_name ?: ($settings['author_name'] ?? '')) ?: 'Sajnush Hossain',
                'og_image' => ($settings['seo_og_image'] ?? '') ?: ($profile->portrait_image ?? null),
                'canonical_url' => ($settings['seo_canonical_url'] ?? '') ?: null,
                'og_type' => ($settings['seo_og_type'] ?? '') ?: 'website',
                'og_site_name' => ($settings['seo_og_site_name'] ?? '') ?: (($settings['brand_moniker'] ?? '') ?: 'AYESHA.SH'),
                'twitter_card' => ($settings['seo_twitter_card'] ?? '') ?: 'summary_large_image',
                'twitter_handle' => ($settings['seo_twitter_handle'] ?? '') ?: null,
            ],
        ]);
    }
}
