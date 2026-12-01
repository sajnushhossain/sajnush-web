<?php

namespace App\Http\Controllers;

use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use App\Models\WorkflowStep;
use Inertia\Inertia;
use Inertia\Response;

class WorkflowController extends Controller
{
    /**
     * Display the creative and engineering production methodology from database.
     */
    public function index(): Response
    {
        $steps = WorkflowStep::orderBy('step_number')->get();
        $profile = PortfolioProfile::current();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('Workflow', [
            'steps' => $steps,
            'meta' => [
                'title' => "Creative Workflow · {$author}",
                'description' => 'The structured engineering and photographic production methodology: Discovery, Prototyping, Execution, and Master Verification.',
                'keywords' => $settings['seo_keywords'] ?? null,
                'og_image' => $settings['seo_og_image'] ?? $profile->portrait_image ?? null,
                'canonical_url' => route('workflow'),
            ],
        ]);
    }
}
