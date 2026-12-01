<?php

use App\Models\ContactMessage;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function makeQaAdmin(): User
{
    return User::factory()->create([
        'name' => 'QA Admin',
        'email' => 'qa-admin@example.com',
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);
}

it('enforces secure session defaults and blocks every admin route from guests and non-admin users', function () {
    expect(config('session.http_only'))->toBeTrue();
    expect(config('session.same_site'))->toBe('lax');
    expect(config('session.serialization'))->toBe('json');

    $nonAdmin = User::factory()->create(['is_admin' => false]);

    $adminGetRoutes = [
        '/admin',
        '/admin/homepage',
        '/admin/media',
        '/admin/photography',
        '/admin/collections',
        '/admin/projects',
        '/admin/skills',
        '/admin/services',
        '/admin/profile',
        '/admin/testimonials',
        '/admin/equipment',
        '/admin/workflow',
        '/admin/messages',
        '/admin/settings',
        '/admin/seo',
        '/admin/backups',
        '/admin/revisions',
        '/admin/secret-room',
        '/secret-room',
        '/admin/activity',
        '/admin/account',
    ];

    foreach ($adminGetRoutes as $route) {
        $this->get($route)->assertRedirect('/admin/login');
    }

    foreach ($adminGetRoutes as $route) {
        $this->actingAs($nonAdmin)->get($route)->assertForbidden();
    }
});

it('prevents draft, hidden, or private content from leaking on any public endpoint', function () {
    $draftProject = Project::create([
        'slug' => 'secret-unreleased-app',
        'title' => 'Secret Unreleased App',
        'category' => 'Internal',
        'description' => 'Must never appear publicly.',
        'is_published' => false,
        'publish_status' => 'draft',
    ]);

    $draftCollection = PhotoCollection::create([
        'slug' => 'private-family-roll',
        'title' => 'Private Family Roll',
        'subtitle' => 'Draft archive',
        'is_published' => false,
        'publish_status' => 'draft',
    ]);

    Photograph::create([
        'collection_id' => $draftCollection->id,
        'collection_slug' => $draftCollection->slug,
        'title' => 'Private Draft Photo',
        'src' => '/images/uploads/private-draft.jpg',
        'is_featured' => true,
        'is_published' => false,
        'publish_status' => 'draft',
    ]);

    Service::create([
        'title' => 'Hidden Retired Service',
        'description' => 'Not active.',
        'is_active' => false,
        'publish_status' => 'draft',
    ]);

    Skill::create([
        'name' => 'Secret Draft Skill',
        'category' => 'Backend',
        'is_published' => false,
        'publish_status' => 'draft',
    ]);

    Testimonial::create([
        'author' => 'Unverified Private Client',
        'content' => 'Not approved yet.',
        'is_verified' => false,
        'is_published' => false,
        'publish_status' => 'draft',
    ]);

    $this->get('/projects/'.$draftProject->slug)->assertNotFound();
    $this->get('/photography/'.$draftCollection->slug)->assertNotFound();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->has('projects', 0)
            ->has('collections', 0)
            ->has('featuredPhotos', 0)
            ->has('services', 0)
            ->has('skills', 0)
            ->has('testimonials', 0)
        );

    $this->get('/projects')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('projects', 0));

    $this->get('/photography')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('collections', 0)->has('featuredPhotos', 0));

    $this->get('/skills')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('skills', 0)->has('services', 0));

    $this->get('/about')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('services', 0)->has('testimonials', 0));
});

it('handles contact form validation, sanitization, honeypot, and spam rejection end-to-end', function () {
    // 1. Honeypot silently discards bot payload
    $this->post('/contact', [
        'name' => 'Bot Crawler',
        'email' => 'bot@spam.example',
        'message' => 'Automated spam inquiry body.',
        'website' => 'https://spam.example',
    ])->assertRedirect()->assertSessionHas('status');

    expect(ContactMessage::count())->toBe(0);

    // 2. Link-stuffed spam rejected with validation error
    $this->post('/contact', [
        'name' => 'Spammer',
        'email' => 'spammer@example.com',
        'message' => 'Check https://a.com https://b.com https://c.com https://d.com https://e.com now!',
    ])->assertSessionHasErrors(['message']);

    expect(ContactMessage::count())->toBe(0);

    // 3. Valid human submission sanitizes HTML tags and persists cleanly
    $this->post('/contact', [
        'name' => '<b>Ada Lovelace</b>',
        'email' => 'ADA@Example.COM',
        'discipline' => 'Laravel & 3D Website',
        'message' => '<script>alert(1)</script>Hello Sajnush, let us build a bespoke Laravel museum.',
    ])->assertSessionHasNoErrors()->assertRedirect()->assertSessionHas('status');

    $stored = ContactMessage::firstOrFail();
    expect($stored->name)->toBe('Ada Lovelace');
    expect($stored->email)->toBe('ada@example.com');
    expect($stored->message)->not->toContain('<script>');
    expect($stored->message)->toContain('bespoke Laravel museum');
});

it('rejects malicious double-extension and spoofed uploads on media upload endpoint', function () {
    $admin = makeQaAdmin();

    $doubleExtension = UploadedFile::fake()->createWithContent(
        'payload.php.jpg',
        "<?php echo 'pwned'; ?>"
    );

    $this->actingAs($admin)
        ->post('/admin/media/upload', [
            'files' => [$doubleExtension],
        ])
        ->assertSessionHasErrors();
});

it('renders all primary public museum routes cleanly with HTTP 200', function () {
    $publicRoutes = [
        '/',
        '/about',
        '/projects',
        '/skills',
        '/photography',
        '/workflow',
        '/contact',
        '/admin/login',
    ];

    foreach ($publicRoutes as $route) {
        $this->get($route)->assertOk();
    }
});
