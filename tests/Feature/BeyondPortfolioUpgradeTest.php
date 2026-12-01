<?php

use App\Models\ContentRevision;
use App\Models\Project;
use App\Models\SecretArchive;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function makeUpgradeAdmin(): User
{
    return User::factory()->create([
        'name' => 'Sajnush Admin',
        'email' => 'upgrade-admin@example.com',
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);
}

function makeUpgradeGuestUser(): User
{
    return User::factory()->create([
        'name' => 'Regular Visitor',
        'email' => 'visitor@example.com',
        'is_admin' => false,
        'email_verified_at' => now(),
    ]);
}

it('persists Living Architecture 3D animation config in Laravel DB and exposes it to the homepage', function () {
    $admin = makeUpgradeAdmin();

    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'headline' => 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
            'homepage_intro' => 'Living Architecture exhibition intro.',
            'anim_enabled' => true,
            'anim_quality' => 'balanced',
            'anim_scrub_inertia' => 1.15,
            'anim_fragment_density' => 0.75,
            'anim_parallax_strength' => 0.35,
            'anim_lighting_mood' => 'obsidian_monolith',
            'anim_ambient_float' => false,
            'anim_mobile_fallback' => true,
        ])
        ->assertRedirect();

    expect(SiteSetting::where('key', 'anim_quality')->value('value'))->toBe('balanced');
    expect(SiteSetting::where('key', 'anim_lighting_mood')->value('value'))->toBe('obsidian_monolith');
    expect(SiteSetting::where('key', 'anim_scrub_inertia')->value('value'))->toBe('1.15');
    expect(SiteSetting::where('key', 'anim_ambient_float')->value('value'))->toBe('0');

    // Recorded automatic revision snapshot
    expect(ContentRevision::where('content_type', 'homepage')->count())->toBe(1);

    // Delivered cleanly to public homepage
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('settings.anim_quality', 'balanced')
            ->where('settings.anim_lighting_mood', 'obsidian_monolith')
        );
});

it('persists drag-and-drop content ordering for projects and collections and blocks unauthorized users', function () {
    $admin = makeUpgradeAdmin();
    $regularUser = makeUpgradeGuestUser();

    $p1 = Project::create([
        'slug' => 'alpha-build',
        'title' => 'Alpha Build',
        'category' => 'Full-Stack',
        'description' => 'Alpha description',
        'is_published' => true,
        'publish_status' => 'published',
        'sort_order' => 1,
    ]);
    $p2 = Project::create([
        'slug' => 'beta-build',
        'title' => 'Beta Build',
        'category' => '3D Web',
        'description' => 'Beta description',
        'is_published' => true,
        'publish_status' => 'published',
        'sort_order' => 2,
    ]);

    // Guest blocked
    $this->post('/admin/reorder/project', ['ordered_ids' => [$p2->id, $p1->id]])
        ->assertRedirect('/admin/login');

    // Non-admin blocked
    $this->actingAs($regularUser)
        ->post('/admin/reorder/project', ['ordered_ids' => [$p2->id, $p1->id]])
        ->assertForbidden();

    // Admin persists new order
    $this->actingAs($admin)
        ->post('/admin/reorder/project', ['ordered_ids' => [$p2->id, $p1->id]])
        ->assertRedirect();

    expect($p2->fresh()->sort_order)->toBe(1);
    expect($p1->fresh()->sort_order)->toBe(2);
});

it('records content revisions on project edits and restores previous revisions safely', function () {
    $admin = makeUpgradeAdmin();

    $project = Project::create([
        'slug' => 'obsidian-engine',
        'title' => 'Original Title',
        'category' => '3D Web',
        'description' => 'Original architecture description',
        'problem' => 'Original problem statement',
        'solution' => 'Original solution statement',
        'technologies' => ['Laravel 13', 'Three.js'],
        'is_published' => true,
        'publish_status' => 'published',
        'sort_order' => 1,
    ]);

    $this->actingAs($admin)
        ->put("/admin/projects/{$project->id}", [
            'title' => 'Modified Title',
            'category' => '3D Web',
            'description' => 'Modified architecture description',
            'problem' => 'Modified problem',
            'solution' => 'Modified solution',
            'technologies' => 'Laravel 13, Three.js, React 19',
        ])
        ->assertRedirect();

    expect($project->fresh()->title)->toBe('Modified Title');
    $revision = ContentRevision::where('content_type', 'project')
        ->where('content_id', $project->id)
        ->first();
    expect($revision)->not->toBeNull();
    expect($revision->snapshot['title'])->toBe('Original Title');

    // Restore revision safely
    $this->actingAs($admin)
        ->post("/admin/revisions/{$revision->id}/restore")
        ->assertRedirect();

    expect($project->fresh()->title)->toBe('Original Title');
    // Pre-restore safety snapshot also captured
    expect(ContentRevision::where('content_type', 'project')->where('action', 'pre_restore')->count())->toBe(1);
});

it('strictly protects the Secret Room with Laravel authorization and never leaks private entries publicly', function () {
    Storage::fake('local');

    $admin = makeUpgradeAdmin();
    $regularUser = makeUpgradeGuestUser();

    // Guests redirected to login
    $this->get('/secret-room')->assertRedirect('/admin/login');
    $this->get('/admin/secret-room')->assertRedirect('/admin/login');

    // Non-admin receives 403 Forbidden
    $this->actingAs($regularUser)->get('/secret-room')->assertForbidden();
    $this->actingAs($regularUser)->get('/admin/secret-room')->assertForbidden();
    $this->actingAs($regularUser)->post('/admin/secret-room', [
        'title' => 'Unauthorized Entry',
        'category' => 'Prototype',
        'status' => 'private_draft',
    ])->assertForbidden();

    // Admin creates sealed study with private off-webroot file
    $file = UploadedFile::fake()->image('experimental-study.jpg', 600, 400);
    $this->actingAs($admin)
        ->post('/admin/secret-room', [
            'title' => 'Monolith Shader Prototype 09',
            'category' => 'Experimental 3D',
            'status' => 'experimental',
            'summary' => 'Unpublished basalt refraction experiment.',
            'notes' => 'Confidential shader uniforms and field test notes.',
            'tags' => 'glsl, basalt, private',
            'asset_file' => $file,
        ])
        ->assertRedirect();

    $entry = SecretArchive::where('title', 'Monolith Shader Prototype 09')->firstOrFail();
    expect($entry->private_asset_path)->not->toBeNull();
    Storage::disk('local')->assertExists($entry->private_asset_path);

    // Non-admin & guest CANNOT access private streamed asset
    $this->actingAs($regularUser)->get("/admin/secret-room/{$entry->id}/asset")->assertForbidden();

    // Admin CAN view Secret Room and stream private asset
    $this->actingAs($admin)
        ->get('/secret-room')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/SecretRoom')
            ->has('entries', 1)
            ->where('entries.0.title', 'Monolith Shader Prototype 09')
        );

    $this->actingAs($admin)
        ->get("/admin/secret-room/{$entry->id}/asset")
        ->assertOk();

    // Public endpoints NEVER expose Secret Room entries
    $this->get('/')->assertDontSee('Monolith Shader Prototype 09');
    $this->get('/projects')->assertDontSee('Monolith Shader Prototype 09');
    $this->get('/photography')->assertDontSee('Monolith Shader Prototype 09');
    $this->get('/about')->assertDontSee('Monolith Shader Prototype 09');
});
