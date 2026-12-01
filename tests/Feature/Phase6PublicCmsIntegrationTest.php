<?php

use App\Models\ActivityLog;
use App\Models\ContactMessage;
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
use App\Models\User;
use App\Models\WorkflowStep;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

function createPhase6Admin(): User
{
    return User::factory()->create([
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);
}

test('home page connects all 11 public sections strictly from published CMS records', function () {
    PortfolioProfile::create([
        'full_name' => 'Sajnush Hossain',
        'headline' => 'Full-Stack Architect & Documentary Photographer',
        'bio' => 'Building resilient web architectures and photographing urban light.',
        'developer_intro' => 'Specializing in Laravel 12, React 19, TypeScript, and high-throughput systems.',
        'photography_intro' => 'Visual essays documenting architecture, automotive craft, and night light.',
        'creative_philosophy' => 'Structure and light obey the same discipline.',
        'location' => 'Jashore, Bangladesh',
        'email' => 'studio@sajnush.test',
        'phone' => '+8801900000000',
        'availability_status' => 'Open for Engineering & Commissions',
    ]);

    SiteSetting::updateOrCreate(['key' => 'site_name'], ['value' => 'SAJNUSH STUDIO']);
    SiteSetting::updateOrCreate(['key' => 'site_tagline'], ['value' => 'Architecture & Light']);
    SiteSetting::updateOrCreate(['key' => 'brand_moniker'], ['value' => 'AYESHA.SH']);
    SiteSetting::updateOrCreate(['key' => 'seo_keywords'], ['value' => 'laravel, react, architecture, documentary photography']);

    // Projects: 1 published, 1 draft
    Project::create([
        'slug' => 'published-platform',
        'title' => 'Published Platform',
        'category' => 'Full-Stack Architecture',
        'role' => 'Lead Architect',
        'description' => 'Production distributed commerce system.',
        'case_study' => 'Detailed architecture case study.',
        'problem' => 'High latency under burst traffic.',
        'solution' => 'Event-driven caching and modular service boundaries.',
        'technologies' => ['Laravel', 'React', 'TypeScript'],
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);
    Project::create([
        'slug' => 'hidden-draft-project',
        'title' => 'Hidden Draft Project',
        'category' => 'Internal',
        'description' => 'Must never leak publicly.',
        'is_published' => false,
        'sort_order' => 2,
    ]);

    // Collections & Photographs: 1 published collection (1 published+featured photo, 1 draft photo) + 1 draft collection
    $pubCol = PhotoCollection::create([
        'slug' => 'harbin-winter',
        'title' => 'Harbin Winter',
        'subtitle' => 'Harbin, China',
        'description' => 'Frozen monochrome architectural studies.',
        'cover_image' => '/storage/media/originals/harbin-cover.jpg',
        'is_published' => true,
        'sort_order' => 1,
    ]);
    PhotoCollection::create([
        'slug' => 'unpublished-series',
        'title' => 'Unpublished Series',
        'subtitle' => 'Private',
        'description' => 'Hidden collection.',
        'is_published' => false,
        'sort_order' => 2,
    ]);

    Photograph::create([
        'collection_id' => $pubCol->id,
        'collection_slug' => $pubCol->slug,
        'title' => 'Ice Pavilion at Dusk',
        'src' => '/storage/media/originals/ice-pavilion.jpg',
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);
    Photograph::create([
        'collection_id' => $pubCol->id,
        'collection_slug' => $pubCol->slug,
        'title' => 'Unpublished Darkroom Frame',
        'src' => '/storage/media/originals/draft-frame.jpg',
        'is_published' => false,
        'is_featured' => true,
        'sort_order' => 2,
    ]);

    // Skills & Categories
    $cat = SkillCategory::create([
        'name' => 'Backend Systems',
        'slug' => 'backend-systems',
        'description' => 'High-integrity server-side engineering.',
        'sort_order' => 1,
    ]);
    Skill::create([
        'skill_category_id' => $cat->id,
        'category' => 'Backend Systems',
        'name' => 'Laravel 12',
        'proficiency' => 96,
        'proficiency_text' => 'Principal',
        'sort_order' => 1,
    ]);

    // Services: 1 active, 1 inactive
    Service::create([
        'title' => 'Full-Stack Web Architecture',
        'slug' => 'full-stack-web-architecture',
        'category' => 'Engineering',
        'description' => 'End-to-end Laravel + React systems.',
        'deliverables' => ['System Blueprint', 'Production Deployment'],
        'is_active' => true,
        'sort_order' => 1,
    ]);
    Service::create([
        'title' => 'Retired Legacy Service',
        'slug' => 'retired-legacy-service',
        'category' => 'Legacy',
        'description' => 'Should be hidden.',
        'is_active' => false,
        'sort_order' => 2,
    ]);

    // Equipment: 1 in_kit=true, 1 in_kit=false
    Equipment::create([
        'category' => 'Camera Body',
        'name' => 'Fujifilm X-T5',
        'focal_aperture' => '40MP APS-C',
        'specs' => 'X-Trans CMOS 5 HR',
        'in_kit' => true,
        'sort_order' => 1,
    ]);
    Equipment::create([
        'category' => 'Retired Body',
        'name' => 'Sold Old Camera',
        'in_kit' => false,
        'sort_order' => 2,
    ]);

    // Workflow step
    WorkflowStep::create([
        'step_number' => 1,
        'title' => 'Architectural Discovery',
        'subtitle' => 'Blueprint & Scope',
        'description' => 'Domain modeling and lighting research.',
        'deliverables' => ['ERD Schema', 'Shot List'],
    ]);

    // Testimonials: 1 verified+published, 1 draft
    Testimonial::create([
        'author' => 'Elena Rostova',
        'designation' => 'CTO',
        'organization' => 'Nordic Labs',
        'content' => 'Delivered a rock-solid architecture ahead of schedule.',
        'is_verified' => true,
        'is_published' => true,
    ]);
    Testimonial::create([
        'author' => 'Unverified Reviewer',
        'designation' => 'Guest',
        'content' => 'Should not show publicly.',
        'is_verified' => false,
        'is_published' => false,
    ]);

    // Social links: 1 active, 1 inactive
    SocialLink::create([
        'platform' => 'GitHub',
        'label' => 'github.com/sajnush',
        'url' => 'https://github.com/sajnush',
        'is_active' => true,
        'sort_order' => 1,
    ]);
    SocialLink::create([
        'platform' => 'Disabled Network',
        'label' => 'disabled',
        'url' => 'https://example.com/disabled',
        'is_active' => false,
        'sort_order' => 2,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('profile.full_name', 'Sajnush Hossain')
            ->where('profile.developer_intro', 'Specializing in Laravel 12, React 19, TypeScript, and high-throughput systems.')
            ->has('projects', 1)
            ->where('projects.0.slug', 'published-platform')
            ->has('collections', 1)
            ->where('collections.0.slug', 'harbin-winter')
            ->has('collections.0.published_photographs', 1)
            ->where('collections.0.published_photographs.0.title', 'Ice Pavilion at Dusk')
            ->has('featuredPhotos', 1)
            ->where('featuredPhotos.0.title', 'Ice Pavilion at Dusk')
            ->has('skillCategories', 1)
            ->where('skillCategories.0.skills.0.name', 'Laravel 12')
            ->has('services', 1)
            ->where('services.0.title', 'Full-Stack Web Architecture')
            ->has('equipment', 1)
            ->where('equipment.0.name', 'Fujifilm X-T5')
            ->has('workflowSteps', 1)
            ->where('workflowSteps.0.title', 'Architectural Discovery')
            ->has('testimonials', 1)
            ->where('testimonials.0.author', 'Elena Rostova')
            ->has('socialLinks', 1)
            ->where('socialLinks.0.platform', 'GitHub')
            ->where('meta.keywords', 'laravel, react, architecture, documentary photography')
            ->where('site.site_name', 'SAJNUSH STUDIO')
            ->where('site.site_tagline', 'Architecture & Light')
        );
});

test('creating, updating, and unpublishing a development project in admin reflects immediately on public routes', function () {
    $admin = createPhase6Admin();

    // 1. Create published project via Admin Control Room
    $this->actingAs($admin)
        ->post(route('admin.projects.store'), [
            'title' => 'Obsidian Telemetry Engine',
            'slug' => 'obsidian-telemetry-engine',
            'category' => 'Systems Engineering',
            'role' => 'Principal Engineer',
            'description' => 'Real-time analytics ingestion pipeline.',
            'case_study' => 'Built with strict PHP 8.4 and React 19.',
            'problem' => 'Legacy dashboard stalled under load.',
            'solution' => 'Indexed read replicas and streaming aggregates.',
            'technologies' => 'Laravel, React, TypeScript, Redis',
            'is_published' => true,
            'is_featured' => true,
        ])
        ->assertRedirect();

    $project = Project::where('slug', 'obsidian-telemetry-engine')->firstOrFail();

    // Visible on /, /projects, and /projects/{slug}
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('projects', 1)
            ->where('projects.0.title', 'Obsidian Telemetry Engine')
        );

    $this->get(route('projects.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.slug', 'obsidian-telemetry-engine')
        );

    $this->get(route('projects.show', 'obsidian-telemetry-engine'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.title', 'Obsidian Telemetry Engine')
            ->where('project.problem', 'Legacy dashboard stalled under load.')
            ->where('meta.title', 'Obsidian Telemetry Engine · Case Study')
        );

    // 2. Update project via Admin Control Room
    $this->actingAs($admin)
        ->put(route('admin.projects.update', $project->id), [
            'title' => 'Obsidian Telemetry v2',
            'slug' => 'obsidian-telemetry-engine',
            'category' => 'Distributed Architecture',
            'role' => 'Principal Architect',
            'description' => 'Upgraded zero-downtime telemetry architecture.',
            'is_published' => true,
        ])
        ->assertRedirect();

    $this->get(route('projects.show', 'obsidian-telemetry-engine'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('project.title', 'Obsidian Telemetry v2')
            ->where('project.category', 'Distributed Architecture')
        );

    // 3. Unpublish project via Admin Control Room -> disappears from /, /projects, and 404s on /projects/{slug}
    $this->actingAs($admin)
        ->put(route('admin.projects.update', $project->id), [
            'title' => 'Obsidian Telemetry v2',
            'slug' => 'obsidian-telemetry-engine',
            'category' => 'Distributed Architecture',
            'description' => 'Upgraded zero-downtime telemetry architecture.',
            'is_published' => false,
        ])
        ->assertRedirect();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('projects', 0));

    $this->get(route('projects.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('projects', 0));

    $this->get(route('projects.show', 'obsidian-telemetry-engine'))
        ->assertNotFound();
});

test('creating, updating, and unpublishing a photography collection in admin reflects immediately on public routes', function () {
    $admin = createPhase6Admin();

    // 1. Create published collection via Admin
    $this->actingAs($admin)
        ->post(route('admin.collections.store'), [
            'title' => 'Nocturne Rain',
            'slug' => 'nocturne-rain',
            'subtitle' => 'Dhaka · Monsoon Study',
            'description' => 'Wet asphalt reflections under sodium vapor lamps.',
            'is_published' => true,
        ])
        ->assertRedirect();

    $collection = PhotoCollection::where('slug', 'nocturne-rain')->firstOrFail();

    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Published Wet Street',
        'src' => '/storage/media/originals/wet-street.jpg',
        'is_published' => true,
    ]);
    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Hidden Draft Photo',
        'src' => '/storage/media/originals/hidden.jpg',
        'is_published' => false,
    ]);

    // Visible publicly, and ONLY published photograph inside it is returned
    $this->get(route('photography.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Index')
            ->has('collections', 1)
            ->where('collections.0.title', 'Nocturne Rain')
        );

    $this->get(route('photography.show', 'nocturne-rain'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->where('collection.title', 'Nocturne Rain')
            ->has('photographs', 1)
            ->where('photographs.0.title', 'Published Wet Street')
        );

    // 2. Update collection title via Admin
    $this->actingAs($admin)
        ->put(route('admin.collections.update', $collection), [
            'title' => 'Nocturne Rain — Revised Edition',
            'slug' => 'nocturne-rain',
            'subtitle' => 'Dhaka · Revised',
            'description' => 'Updated curator notes.',
            'is_published' => true,
        ])
        ->assertRedirect();

    $this->get(route('photography.show', 'nocturne-rain'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('collection.title', 'Nocturne Rain — Revised Edition')
            ->where('meta.title', 'Nocturne Rain — Revised Edition · Visual Collection')
        );

    // 3. Unpublish collection via Admin -> disappears publicly and 404s on detail route
    $this->actingAs($admin)
        ->put(route('admin.collections.update', $collection), [
            'title' => 'Nocturne Rain — Revised Edition',
            'slug' => 'nocturne-rain',
            'is_published' => false,
        ])
        ->assertRedirect();

    $this->get(route('photography.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('collections', 0));

    $this->get(route('photography.show', 'nocturne-rain'))
        ->assertNotFound();
});

test('contact form sanitizes and stores legitimate inquiries while blocking honeypot, bot-speed, link-spam, and abuse rate', function () {
    // 1. Legitimate submission (elapsed > 800ms) stores sanitized content & writes ActivityLog
    $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.1'])
        ->post(route('contact.submit'), [
            'name' => '<b>Aria</b> Vance',
            'email' => 'ARIA@EXAMPLE.COM',
            'discipline' => 'Full-Stack Architecture',
            'timeline' => 'Q1 2027',
            'message' => '<script>alert(1)</script>We would like to commission a Laravel + React platform.',
            'website' => '',
            '_form_loaded_at' => (int) round(microtime(true) * 1000) - 5000,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $stored = ContactMessage::first();
    expect($stored)->not->toBeNull();
    expect($stored->name)->toBe('Aria Vance');
    expect($stored->email)->toBe('aria@example.com');
    expect($stored->message)->not->toContain('<script>');
    expect($stored->message)->toContain('We would like to commission a Laravel + React platform.');
    expect(ActivityLog::where('action', 'Inbound Contact Inquiry')->exists())->toBeTrue();

    // 2. Honeypot trap filled -> silently ignored (no DB insert)
    $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.2'])
        ->post(route('contact.submit'), [
            'name' => 'Bot Spammer',
            'email' => 'bot@spam.test',
            'message' => 'Buy cheap SEO backlinks right now today.',
            'website' => 'https://spam-trap.example',
        ])
        ->assertSessionHas('status')
        ->assertRedirect();

    expect(ContactMessage::count())->toBe(1);

    // 3. Instant sub-800ms bot velocity -> silently ignored (no DB insert)
    $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.3'])
        ->post(route('contact.submit'), [
            'name' => 'Fast Bot',
            'email' => 'fastbot@spam.test',
            'message' => 'Automated instant submission payload testing velocity guard.',
            '_form_loaded_at' => (int) round(microtime(true) * 1000),
        ])
        ->assertSessionHas('status')
        ->assertRedirect();

    expect(ContactMessage::count())->toBe(1);

    // 4. Excessive URL link-stuffing spam (5+ links) -> rejected with validation error
    $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.4'])
        ->post(route('contact.submit'), [
            'name' => 'Link Spammer',
            'email' => 'links@spam.test',
            'message' => 'Check https://a.test https://b.test https://c.test https://d.test https://e.test now!',
            '_form_loaded_at' => (int) round(microtime(true) * 1000) - 5000,
        ])
        ->assertSessionHasErrors(['message']);

    expect(ContactMessage::count())->toBe(1);

    // 5. Rate limiter (throttle:6,1) blocks 7th consecutive request from same IP with 429
    RateLimiter::clear('10.10.0.99');
    for ($i = 1; $i <= 6; $i++) {
        $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.99'])
            ->post(route('contact.submit'), [
                'name' => "Sender {$i}",
                'email' => "sender{$i}@example.com",
                'message' => "Legitimate inquiry number {$i} with enough characters.",
                '_form_loaded_at' => (int) round(microtime(true) * 1000) - 4000,
            ])
            ->assertRedirect();
    }

    $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.99'])
        ->post(route('contact.submit'), [
            'name' => 'Sender 7',
            'email' => 'sender7@example.com',
            'message' => 'Seventh request within one minute must be throttled.',
            '_form_loaded_at' => (int) round(microtime(true) * 1000) - 4000,
        ])
        ->assertStatus(429);
});

test('all public editorial dossier pages serve dynamic CMS SEO metadata and published datasets', function () {
    PortfolioProfile::create([
        'full_name' => 'Sajnush Hossain',
        'headline' => 'Principal Software Engineer & Photographer',
        'developer_intro' => 'Architecting distributed Laravel and TypeScript applications.',
        'photography_intro' => 'Documenting light and shadow on 35mm.',
        'location' => 'Jashore, Bangladesh',
        'email' => 'contact@sajnush.test',
    ]);

    SiteSetting::updateOrCreate(['key' => 'seo_keywords'], ['value' => 'software architect, photographer']);

    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('About')
            ->where('profile.developer_intro', 'Architecting distributed Laravel and TypeScript applications.')
            ->where('meta.keywords', 'software architect, photographer')
        );

    $this->get(route('skills'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Skills')
            ->where('profile.developer_intro', 'Architecting distributed Laravel and TypeScript applications.')
            ->where('meta.keywords', 'software architect, photographer')
        );

    $this->get(route('workflow'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Workflow')
            ->where('meta.keywords', 'software architect, photographer')
        );

    $this->get(route('contact'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Contact')
            ->where('profile.email', 'contact@sajnush.test')
            ->where('meta.keywords', 'software architect, photographer')
        );
});
