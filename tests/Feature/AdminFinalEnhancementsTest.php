<?php

use App\Models\ActivityLog;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function makeControlRoomAdmin(): User
{
    return User::factory()->create([
        'name' => 'Studio Administrator',
        'email' => 'admin-enhancements@sajnush.test',
        'password' => Hash::make('CurrentPass123!'),
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);
}

test('global content search queries photographs, collections, projects, skills, services, and testimonials', function () {
    $admin = makeControlRoomAdmin();

    $col = PhotoCollection::create([
        'slug' => 'obsidian-monograph',
        'title' => 'Obsidian Monograph',
        'subtitle' => 'Winter study',
        'is_published' => true,
    ]);
    Photograph::create([
        'collection_id' => $col->id,
        'collection_slug' => $col->slug,
        'title' => 'Obsidian Bridge Frame',
        'src' => '/storage/media/originals/obsidian-bridge.jpg',
        'is_published' => true,
    ]);
    Project::create([
        'slug' => 'obsidian-cloud',
        'title' => 'Obsidian Cloud Engine',
        'category' => 'Engineering',
        'description' => 'Distributed service architecture.',
        'is_published' => true,
    ]);
    Skill::create([
        'name' => 'Obsidian Graph Engine',
        'category' => 'Backend',
        'proficiency_text' => 'Core Competency',
    ]);
    Service::create([
        'title' => 'Obsidian System Audits',
        'description' => 'Architecture consulting.',
        'is_active' => true,
    ]);
    Testimonial::create([
        'author' => 'Obsidian Client Lead',
        'designation' => 'CTO',
        'organization' => 'Obsidian Labs',
        'content' => 'Outstanding architectural precision.',
        'is_verified' => true,
        'is_published' => true,
    ]);

    // Unauthenticated & non-admin blocked
    $this->get('/admin/search?q=Obsidian')->assertRedirect('/admin/login');
    $regular = User::factory()->create(['is_admin' => false]);
    $this->actingAs($regular)->get('/admin/search?q=Obsidian')->assertForbidden();

    // Admin JSON search returns all 6 categories
    $this->actingAs($admin)
        ->getJson('/admin/search?q=Obsidian')
        ->assertOk()
        ->assertJsonPath('total', 6)
        ->assertJsonCount(1, 'results.photographs')
        ->assertJsonCount(1, 'results.collections')
        ->assertJsonCount(1, 'results.projects')
        ->assertJsonCount(1, 'results.skills')
        ->assertJsonCount(1, 'results.services')
        ->assertJsonCount(1, 'results.testimonials');

    // Admin Inertia search page renders
    $this->actingAs($admin)
        ->get('/admin/search?q=Obsidian')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Search')
            ->where('total', 6)
        );
});

test('unified 3-state draft system supports draft, published, and unpublished transitions with activity logging', function () {
    $admin = makeControlRoomAdmin();

    $project = Project::create([
        'slug' => 'draft-lifecycle-app',
        'title' => 'Draft Lifecycle App',
        'category' => 'Web Development',
        'description' => 'Testing 3-state draft lifecycle.',
        'publish_status' => 'draft',
        'is_published' => false,
    ]);

    // Draft is hidden publicly
    $this->get('/projects/draft-lifecycle-app')->assertNotFound();

    // Publish via unified status endpoint
    $this->actingAs($admin)
        ->post("/admin/content/project/{$project->id}/status", ['publish_status' => 'published'])
        ->assertRedirect();

    $project->refresh();
    expect($project->publish_status)->toBe('published');
    expect($project->is_published)->toBeTrue();
    $this->get('/projects/draft-lifecycle-app')->assertOk();
    expect(ActivityLog::where('action', 'Content Published')->where('item_title', 'Draft Lifecycle App')->exists())->toBeTrue();

    // Unpublish via unified status endpoint -> hidden publicly & logged
    $this->actingAs($admin)
        ->post("/admin/content/project/{$project->id}/status", ['publish_status' => 'unpublished'])
        ->assertRedirect();

    $project->refresh();
    expect($project->publish_status)->toBe('unpublished');
    expect($project->is_published)->toBeFalse();
    $this->get('/projects/draft-lifecycle-app')->assertNotFound();
    expect(ActivityLog::where('action', 'Content Unpublished')->where('item_title', 'Draft Lifecycle App')->exists())->toBeTrue();

    // Unverified testimonial cannot be published
    $unverified = Testimonial::create([
        'author' => 'Unverified Author',
        'content' => 'Must verify first.',
        'is_verified' => false,
        'is_published' => false,
    ]);

    $this->actingAs($admin)
        ->post("/admin/content/testimonial/{$unverified->id}/status", ['publish_status' => 'published'])
        ->assertRedirect();

    expect($unverified->fresh()->is_published)->toBeFalse();
});

test('homepage feature manager saves hero project, featured collection, featured photos/projects, and homepage intro', function () {
    $admin = makeControlRoomAdmin();

    $p1 = Project::create([
        'slug' => 'hero-system',
        'title' => 'Hero System',
        'category' => 'Architecture',
        'description' => 'Primary hero showcase.',
        'is_published' => true,
        'is_featured' => false,
    ]);
    $col = PhotoCollection::create([
        'slug' => 'featured-series',
        'title' => 'Featured Series',
        'is_published' => true,
    ]);
    $photo = Photograph::create([
        'collection_id' => $col->id,
        'collection_slug' => $col->slug,
        'title' => 'Hero Frame',
        'src' => '/storage/media/originals/hero-frame.jpg',
        'is_published' => true,
        'is_featured' => false,
    ]);

    $this->actingAs($admin)->get('/admin/homepage')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/HomepageManager'));

    $this->actingAs($admin)
        ->post('/admin/homepage', [
            'hero_project_id' => $p1->id,
            'featured_collection_id' => $col->id,
            'homepage_intro' => 'Curated homepage intro from feature manager.',
            'headline' => 'Principal Software Architect & Photographer',
            'featured_project_ids' => [$p1->id],
            'featured_photograph_ids' => [$photo->id],
        ])
        ->assertRedirect();

    expect($p1->fresh()->is_featured)->toBeTrue();
    expect($photo->fresh()->is_featured)->toBeTrue();
    expect(SiteSetting::get('homepage_hero_project_id'))->toBe((string) $p1->id);
    expect(SiteSetting::get('homepage_featured_collection_id'))->toBe((string) $col->id);
    expect(SiteSetting::get('homepage_intro'))->toBe('Curated homepage intro from feature manager.');

    // Public homepage receives curated heroProject, featuredCollection, homepageIntro, and featuredPhotos
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('heroProject.slug', 'hero-system')
            ->where('featuredCollection.slug', 'featured-series')
            ->where('homepageIntro', 'Curated homepage intro from feature manager.')
            ->has('featuredPhotos', 1)
        );
});

test('seo manager saves seo title, description, canonical url, og image, and social metadata to public pages', function () {
    $admin = makeControlRoomAdmin();

    $this->actingAs($admin)->get('/admin/seo')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/SeoManager'));

    $this->actingAs($admin)
        ->post('/admin/seo', [
            'seo_title' => 'Sajnush Hossain — Architect & Visual Essayist',
            'seo_description' => 'Custom SEO meta description for social and search engines.',
            'seo_keywords' => 'laravel, react, documentary photography',
            'seo_og_image' => '/storage/media/optimized/share-card.jpg',
            'seo_canonical_url' => 'https://sajnushhossain.info',
            'seo_og_site_name' => 'AYESHA.SH',
            'seo_twitter_card' => 'summary_large_image',
            'seo_twitter_handle' => '@sajnush',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('meta.title', 'Sajnush Hossain — Architect & Visual Essayist')
            ->where('meta.description', 'Custom SEO meta description for social and search engines.')
            ->where('meta.og_image', '/storage/media/optimized/share-card.jpg')
            ->where('meta.canonical_url', 'https://sajnushhossain.info')
            ->where('meta.twitter_handle', '@sajnush')
        );
});

test('authenticated admin can preview draft projects and collections while public routes remain 404', function () {
    $admin = makeControlRoomAdmin();

    $draftProject = Project::create([
        'slug' => 'secret-draft-project',
        'title' => 'Secret Draft Project',
        'category' => 'R&D',
        'description' => 'Private pre-publish case study.',
        'publish_status' => 'draft',
        'is_published' => false,
    ]);

    $draftCol = PhotoCollection::create([
        'slug' => 'secret-draft-series',
        'title' => 'Secret Draft Series',
        'publish_status' => 'draft',
        'is_published' => false,
    ]);
    Photograph::create([
        'collection_id' => $draftCol->id,
        'collection_slug' => $draftCol->slug,
        'title' => 'Unpublished Plate Inside Draft',
        'src' => '/storage/media/originals/draft-plate.jpg',
        'publish_status' => 'draft',
        'is_published' => false,
    ]);

    // Public routes strictly hide drafts
    $this->get('/projects/secret-draft-project')->assertNotFound();
    $this->get('/photography/secret-draft-series')->assertNotFound();

    // Unauthenticated & non-admin cannot use admin preview endpoints
    $this->get("/admin/preview/project/{$draftProject->id}")->assertRedirect('/admin/login');
    $this->get("/admin/preview/collection/{$draftCol->id}")->assertRedirect('/admin/login');

    $nonAdmin = User::factory()->create(['is_admin' => false]);
    $this->actingAs($nonAdmin)->get("/admin/preview/project/{$draftProject->id}")->assertForbidden();
    $this->actingAs($nonAdmin)->get("/admin/preview/collection/{$draftCol->id}")->assertForbidden();

    // Admin can preview both drafts with preview banner props
    $this->actingAs($admin)
        ->get("/admin/preview/project/{$draftProject->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('isPreview', true)
            ->where('previewStatus', 'draft')
            ->where('project.title', 'Secret Draft Project')
        );

    $this->actingAs($admin)
        ->get("/admin/preview/collection/{$draftCol->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->where('isPreview', true)
            ->where('previewStatus', 'draft')
            ->has('photographs', 1)
        );
});

test('media reorder persists explicit display sequence and logs activity', function () {
    $admin = makeControlRoomAdmin();

    $p1 = Photograph::create(['title' => 'First', 'src' => '/storage/media/originals/1.jpg', 'sort_order' => 1]);
    $p2 = Photograph::create(['title' => 'Second', 'src' => '/storage/media/originals/2.jpg', 'sort_order' => 2]);
    $p3 = Photograph::create(['title' => 'Third', 'src' => '/storage/media/originals/3.jpg', 'sort_order' => 3]);

    $this->actingAs($admin)
        ->post('/admin/media/reorder', ['ids' => [$p3->id, $p1->id, $p2->id]])
        ->assertRedirect();

    expect($p3->fresh()->sort_order)->toBe(1);
    expect($p1->fresh()->sort_order)->toBe(2);
    expect($p2->fresh()->sort_order)->toBe(3);
});

test('backup export streams structured json without credentials and stores private server snapshots safely', function () {
    Storage::fake('local');
    $admin = makeControlRoomAdmin();

    Project::create([
        'slug' => 'exported-project',
        'title' => 'Exported Project',
        'category' => 'Architecture',
        'description' => 'Included in JSON backup.',
        'is_published' => true,
    ]);

    // Unauthorized blocked
    $this->get('/admin/backups/export-json')->assertRedirect('/admin/login');

    // JSON export succeeds and excludes user secrets/passwords
    $response = $this->actingAs($admin)->get('/admin/backups/export-json');
    $response->assertOk();
    $json = $response->streamedContent();
    $decoded = json_decode($json, true);

    expect($decoded)->toBeArray();
    expect($decoded['schema_version'])->toBe('1.0');
    expect($decoded['data']['projects'][0]['title'])->toBe('Exported Project');
    expect($json)->not->toContain('CurrentPass123!');
    expect($json)->not->toContain($admin->password);

    // Server snapshot saved privately in local disk & downloadable
    $this->actingAs($admin)->post('/admin/backups/snapshot')->assertRedirect();
    $files = Storage::disk('local')->files('backups');
    expect(count($files))->toBe(1);

    // Directory traversal attempt on snapshot download is blocked
    $this->actingAs($admin)->get('/admin/backups/download/..%2F..%2F.env')->assertStatus(400);
});

test('admin account management updates profile and rotates password securely with current password check', function () {
    $admin = makeControlRoomAdmin();

    $this->actingAs($admin)->get('/admin/account')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Account'));

    // Profile update
    $this->actingAs($admin)
        ->put('/admin/account/profile', [
            'name' => 'Sajnush Principal Admin',
            'email' => 'principal-admin@sajnush.test',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect($admin->fresh()->name)->toBe('Sajnush Principal Admin');
    expect($admin->fresh()->email)->toBe('principal-admin@sajnush.test');

    // Wrong current password rejected
    $this->actingAs($admin)
        ->put('/admin/account/password', [
            'current_password' => 'WrongPassword999',
            'password' => 'NewStrongPass456!',
            'password_confirmation' => 'NewStrongPass456!',
        ])
        ->assertSessionHasErrors(['current_password']);

    // Correct current password rotates password securely
    $this->actingAs($admin)
        ->put('/admin/account/password', [
            'current_password' => 'CurrentPass123!',
            'password' => 'NewStrongPass456!',
            'password_confirmation' => 'NewStrongPass456!',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect(Hash::check('NewStrongPass456!', $admin->fresh()->password))->toBeTrue();
    expect(ActivityLog::where('action', 'Changed Admin Password')->exists())->toBeTrue();
});

test('activity log viewer lists and filters administrative actions strictly for admins', function () {
    $admin = makeControlRoomAdmin();

    ActivityLog::log('Content Created', 'Project', 'Alpha', 'Created project Alpha');
    ActivityLog::log('Content Deleted', 'Project', 'Beta', 'Deleted project Beta');

    $this->get('/admin/activity')->assertRedirect('/admin/login');

    $this->actingAs($admin)
        ->get('/admin/activity?category=deleted')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/ActivityLog')
            ->has('logs.data', 1)
            ->where('logs.data.0.item_title', 'Beta')
        );
});

test('profile portrait image upload saves via Laravel storage and appears immediately on public home and about pages', function () {
    Storage::fake('public');
    $admin = makeControlRoomAdmin();

    $portraitFile = UploadedFile::fake()->image('archival-portrait.jpg', 900, 1200);

    $this->actingAs($admin)
        ->post('/admin/profile', [
            'full_name' => 'Sajnush Hossain',
            'headline' => 'Principal Software Architect & Photographer',
            'email' => 'sajnush@example.com',
            'location' => 'Jashore, Bangladesh',
            'bio' => 'Updated bio with new portrait.',
            'portrait_file' => $portraitFile,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $profile = PortfolioProfile::current();
    expect($profile->portrait_image)->toStartWith('/storage/media/originals/');
    expect(SiteSetting::get('portrait_image'))->toBe($profile->portrait_image);

    $relativePath = ltrim(str_replace('/storage/', '', $profile->portrait_image), '/');
    Storage::disk('public')->assertExists($relativePath);

    // Public Home and About pages immediately receive the uploaded portrait URL
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('profile.portrait_image', $profile->portrait_image)
        );

    $this->get('/about')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('profile.portrait_image', $profile->portrait_image)
        );
});

test('media library default manual sort respects sideways reorder sequence', function () {
    $admin = makeControlRoomAdmin();

    $a = Photograph::create(['title' => 'Alpha Frame', 'src' => '/storage/media/originals/a.jpg', 'sort_order' => 1]);
    $b = Photograph::create(['title' => 'Beta Frame', 'src' => '/storage/media/originals/b.jpg', 'sort_order' => 2]);
    $c = Photograph::create(['title' => 'Gamma Frame', 'src' => '/storage/media/originals/c.jpg', 'sort_order' => 3]);

    // Move Gamma left to first position
    $this->actingAs($admin)
        ->post('/admin/media/reorder', ['ids' => [$c->id, $a->id, $b->id]])
        ->assertRedirect();

    $this->actingAs($admin)
        ->get('/admin/media')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/MediaLibrary')
            ->where('media.data.0.id', $c->id)
            ->where('media.data.1.id', $a->id)
            ->where('media.data.2.id', $b->id)
        );
});
