<?php

namespace App\Http\Controllers;

use App\Models\Equipment;
use App\Models\PortfolioProfile;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    /**
     * Display the personal profile, philosophy, services, equipment, and testimonials from database.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $equipment = Equipment::where('in_kit', true)->orderBy('sort_order')->get();
        $services = Service::active()->orderBy('sort_order')->get();
        $testimonials = Testimonial::published()->latest('id')->get();
        $socialLinks = SocialLink::where('is_active', true)->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('About', [
            'profile' => $profile,
            'equipment' => $equipment,
            'services' => $services,
            'testimonials' => $testimonials,
            'socialLinks' => $socialLinks,
            'settings' => $settings,
            'meta' => [
                'title' => "About · {$author}",
                'description' => $profile->bio ?: ($settings['seo_description'] ?? 'Personal profile, creative statement, and engineering background.'),
                'keywords' => $settings['seo_keywords'] ?? null,
                'brand' => $settings['brand_moniker'] ?? 'AYESHA.SH',
                'og_image' => $profile->portrait_image ?? ($settings['seo_og_image'] ?? null),
                'canonical_url' => route('about'),
            ],
        ]);
    }
}
