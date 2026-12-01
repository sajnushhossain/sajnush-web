<?php

use App\Models\ContentRevision;
use App\Models\PhotoCollection;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function makePhase6ControlRoomAdmin(): User
{
    return User::factory()->create([
        'name' => 'Sajnush Control Room Admin',
        'email' => 'control-room-admin@example.com',
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);
}

it('persists exhibition scene order, section visibility, and reduced-motion fallback mode from admin to public homepage', function () {
    $admin = makePhase6ControlRoomAdmin();

    $project = Project::create([
        'slug' => 'exhibition-flagship',
        'title' => 'Exhibition Flagship',
        'category' => 'Full-Stack Architecture',
        'description' => 'Featured Laravel & Three.js architecture.',
        'is_published' => true,
        'publish_status' => 'published',
        'is_featured' => false,
        'sort_order' => 1,
    ]);

    $collection = PhotoCollection::create([
        'slug' => 'monochrome-studies',
        'title' => 'Monochrome Studies',
        'subtitle' => 'Architectural light studies',
        'is_published' => true,
        'publish_status' => 'published',
        'sort_order' => 1,
    ]);

    $customOrder = ['awakening', 'museum', 'laboratory', 'identity', 'connection'];
    $customVisibility = [
        'awakening' => true,
        'identity' => false,
        'laboratory' => true,
        'museum' => true,
        'connection' => true,
    ];

    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'hero_project_id' => $project->id,
            'featured_collection_id' => $collection->id,
            'headline' => 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
            'homepage_intro' => 'Curated digital museum built on Laravel and Three.js.',
            'developer_intro' => 'Engineering reliable backend systems and WebGL worlds.',
            'photography_intro' => 'Documentary frames shaped by patience and contrast.',
            'featured_project_ids' => [$project->id],
            'scene_order' => $customOrder,
            'scene_visibility' => $customVisibility,
            'anim_enabled' => true,
            'anim_quality' => 'balanced',
            'anim_lighting_mood' => 'obsidian_monolith',
            'anim_reduced_motion_mode' => 'force_minimal_3d',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect(json_decode((string) SiteSetting::get('homepage_scene_order'), true))->toBe($customOrder);
    expect(json_decode((string) SiteSetting::get('homepage_scene_visibility'), true))->toBe($customVisibility);
    expect(SiteSetting::get('anim_reduced_motion_mode'))->toBe('force_minimal_3d');
    expect($project->fresh()->is_featured)->toBeTrue();

    // Verify Admin/HomepageManager reloads persisted settings from Laravel DB
    $this->actingAs($admin)
        ->get('/admin/homepage')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/HomepageManager')
            ->where('homepage.scene_order', $customOrder)
            ->where('homepage.scene_visibility.identity', false)
            ->where('homepage.scene_visibility.museum', true)
            ->where('homepage.anim_reduced_motion_mode', 'force_minimal_3d')
            ->where('homepage.featured_collection_id', $collection->id)
        );

    // Verify public homepage receives exact persisted exhibition config
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('exhibition.scene_order', $customOrder)
            ->where('exhibition.scene_visibility.identity', false)
            ->where('exhibition.scene_visibility.laboratory', true)
            ->where('exhibition.anim_reduced_motion_mode', 'force_minimal_3d')
            ->where('settings.anim_reduced_motion_mode', 'force_minimal_3d')
            ->where('settings.anim_lighting_mood', 'obsidian_monolith')
        );
});

it('rejects disabling all homepage scenes and invalid exhibition presentation inputs', function () {
    $admin = makePhase6ControlRoomAdmin();

    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'scene_visibility' => [
                'awakening' => false,
                'identity' => false,
                'laboratory' => false,
                'museum' => false,
                'connection' => false,
            ],
        ])
        ->assertSessionHasErrors(['scene_visibility']);

    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'scene_order' => ['nonexistent_room'],
            'anim_reduced_motion_mode' => 'unsupported_mode',
        ])
        ->assertSessionHasErrors(['scene_order.0', 'anim_reduced_motion_mode']);
});

it('rolls back homepage exhibition scene order and visibility via revision restore', function () {
    $admin = makePhase6ControlRoomAdmin();

    SiteSetting::set('homepage_scene_order', json_encode(['awakening', 'identity', 'laboratory', 'museum', 'connection']), 'homepage');
    SiteSetting::set('homepage_scene_visibility', json_encode([
        'awakening' => true,
        'identity' => true,
        'laboratory' => true,
        'museum' => true,
        'connection' => true,
    ]), 'homepage');
    SiteSetting::set('anim_reduced_motion_mode', 'respect_system', 'animation');

    // Update to a new order & static fallback (creates pre-save revision snapshot)
    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'scene_order' => ['connection', 'museum', 'laboratory', 'identity', 'awakening'],
            'scene_visibility' => [
                'awakening' => true,
                'identity' => false,
                'laboratory' => true,
                'museum' => true,
                'connection' => true,
            ],
            'anim_reduced_motion_mode' => 'force_static',
        ])
        ->assertSessionHasNoErrors();

    $revision = ContentRevision::where('content_type', 'homepage')->latest('id')->firstOrFail();

    $this->actingAs($admin)
        ->post("/admin/revisions/{$revision->id}/restore")
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect(json_decode((string) SiteSetting::get('homepage_scene_order'), true))
        ->toBe(['awakening', 'identity', 'laboratory', 'museum', 'connection']);
    expect(json_decode((string) SiteSetting::get('homepage_scene_visibility'), true)['identity'])
        ->toBeTrue();
    expect(SiteSetting::get('anim_reduced_motion_mode'))->toBe('respect_system');
});

it('validates social link URLs strictly and persists website settings and social links', function () {
    $admin = makePhase6ControlRoomAdmin();

    $social = SocialLink::create([
        'platform' => 'GitHub',
        'label' => 'GitHub Archive',
        'url' => 'https://github.com/sajnushhossain',
        'is_active' => true,
        'sort_order' => 1,
    ]);

    // Reject javascript: XSS and malformed URLs
    $this->actingAs($admin)
        ->post('/admin/settings', [
            'github_url' => 'javascript:alert(1)',
            'linkedin_url' => 'ftp://invalid.example.com',
            'social_links' => [
                [
                    'id' => $social->id,
                    'platform' => 'GitHub',
                    'label' => 'Unsafe',
                    'url' => 'javascript:void(0)',
                    'is_active' => true,
                ],
            ],
        ])
        ->assertSessionHasErrors(['github_url', 'linkedin_url', 'social_links.0.url']);

    // Accept valid HTTPS links and persist contact details
    $this->actingAs($admin)
        ->post('/admin/settings', [
            'site_name' => 'SAJNUSH — Digital Museum',
            'contact_email' => 'studio@sajnushhossain.info',
            'github_url' => 'https://github.com/sajnushhossain',
            'linkedin_url' => 'https://linkedin.com/in/sajnushhossain',
            'social_links' => [
                [
                    'id' => $social->id,
                    'platform' => 'GitHub',
                    'label' => 'Sajnush GitHub',
                    'url' => 'https://github.com/sajnushhossain',
                    'is_active' => true,
                ],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect(SiteSetting::get('contact_email'))->toBe('studio@sajnushhossain.info');
    expect($social->fresh()->label)->toBe('Sajnush GitHub');
    expect(SiteSetting::where('key', 'social_links')->exists())->toBeFalse();
});

it('updates developer and photographer profile introductions and blocks unauthorized control room access', function () {
    $admin = makePhase6ControlRoomAdmin();
    $nonAdmin = User::factory()->create(['is_admin' => false]);

    // Guests redirect to login; non-admins receive 403
    $this->get('/admin/homepage')->assertRedirect('/admin/login');
    $this->actingAs($nonAdmin)->get('/admin/homepage')->assertForbidden();
    $this->actingAs($nonAdmin)->post('/admin/settings', ['site_name' => 'Hacked'])->assertForbidden();

    PortfolioProfile::current();

    $this->actingAs($admin)
        ->post('/admin/profile', [
            'full_name' => 'Sajnush Hossain',
            'brand_moniker' => 'AYESHA.SH',
            'headline' => 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
            'location' => 'Jashore, Bangladesh',
            'email' => 'sajnushhossain.cse@gmail.com',
            'bio' => 'Full-stack Laravel engineer and documentary photographer.',
            'developer_intro' => 'Building resilient Laravel applications and interactive Three.js museums.',
            'photography_intro' => 'Documenting light, shadow, and quiet urban geometry.',
            'is_available_for_hire' => true,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('profile.developer_intro', 'Building resilient Laravel applications and interactive Three.js museums.')
            ->where('profile.photography_intro', 'Documenting light, shadow, and quiet urban geometry.')
        );
});

it('creates, updates, and deletes social links and syncs contact details from website settings to public routes', function () {
    $admin = makePhase6ControlRoomAdmin();
    PortfolioProfile::current();

    $existing = SocialLink::create([
        'platform' => 'GitHub',
        'label' => 'Old GitHub',
        'url' => 'https://github.com/old-handle',
        'is_active' => true,
        'sort_order' => 1,
    ]);

    // Update existing link, add a brand-new Instagram link, and update contact details
    $this->actingAs($admin)
        ->post('/admin/settings', [
            'contact_email' => 'curatorial@sajnushhossain.info',
            'contact_phone' => '+8801900000000',
            'location_city' => 'Dhaka, Bangladesh',
            'social_links' => [
                [
                    'id' => $existing->id,
                    'platform' => 'GitHub',
                    'label' => 'Verified GitHub',
                    'url' => 'https://github.com/sajnushhossain',
                    'is_active' => true,
                    '_delete' => false,
                ],
                [
                    'id' => null,
                    'platform' => 'Instagram',
                    'label' => '@ayesha.sh',
                    'url' => 'https://instagram.com/ayesha.sh',
                    'is_active' => true,
                    '_delete' => false,
                ],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Contact')
            ->where('profile.email', 'curatorial@sajnushhossain.info')
            ->where('profile.location', 'Dhaka, Bangladesh')
            ->has('socialLinks', 2)
            ->where('socialLinks.1.platform', 'Instagram')
        );

    $instagram = SocialLink::where('platform', 'Instagram')->firstOrFail();

    // Remove the Instagram link via Website Settings
    $this->actingAs($admin)
        ->post('/admin/settings', [
            'social_links' => [
                [
                    'id' => $instagram->id,
                    'platform' => 'Instagram',
                    'url' => 'https://instagram.com/ayesha.sh',
                    'is_active' => true,
                    '_delete' => true,
                ],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseMissing('social_links', ['id' => $instagram->id]);
});

it('does not fabricate default project technologies or unrelated cover images when creating a project without them', function () {
    $admin = makePhase6ControlRoomAdmin();

    $this->actingAs($admin)
        ->post(route('admin.projects.store'), [
            'title' => 'Minimal CLI Engine',
            'category' => 'Backend Systems',
            'description' => 'Pure PHP diagnostic utility.',
            'is_published' => true,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $project = Project::where('title', 'Minimal CLI Engine')->firstOrFail();
    expect($project->technologies)->toBe([]);
    expect($project->image)->toBeNull();
    expect($project->images()->count())->toBe(0);
});
