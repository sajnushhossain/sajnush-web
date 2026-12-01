<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    RateLimiter::clear('admin-login:'.request()->ip());
});

test('guest access to admin dashboard redirects to admin login', function () {
    $response = $this->get('/admin');

    $response->assertRedirect('/admin/login');
});

test('admin login screen can be rendered', function () {
    $response = $this->get('/admin/login');

    $response->assertStatus(200);
});

test('successful administrator login redirects to admin dashboard', function () {
    $admin = User::factory()->create([
        'email' => 'admin@sajnushhossain.info',
        'password' => Hash::make('SecretPass123!'),
        'is_admin' => true,
    ]);

    $response = $this->post('/admin/login', [
        'email' => 'admin@sajnushhossain.info',
        'password' => 'SecretPass123!',
    ]);

    $this->assertAuthenticatedAs($admin);
    $response->assertRedirect('/admin');
});

test('invalid password cannot authenticate administrator', function () {
    $admin = User::factory()->create([
        'email' => 'admin@sajnushhossain.info',
        'password' => Hash::make('SecretPass123!'),
        'is_admin' => true,
    ]);

    $response = $this->post('/admin/login', [
        'email' => 'admin@sajnushhossain.info',
        'password' => 'WrongPassword!',
    ]);

    $this->assertGuest();
    $response->assertSessionHasErrors(['email']);
});

test('unauthorized regular user cannot access admin login or dashboard', function () {
    $user = User::factory()->create([
        'email' => 'regular@sajnushhossain.info',
        'password' => Hash::make('SecretPass123!'),
        'is_admin' => false,
    ]);

    $loginResponse = $this->post('/admin/login', [
        'email' => 'regular@sajnushhossain.info',
        'password' => 'SecretPass123!',
    ]);

    $this->assertGuest();
    $loginResponse->assertSessionHasErrors(['email']);

    // Direct access as authenticated non-admin must return 403 Forbidden
    $authResponse = $this->actingAs($user)->get('/admin');
    $authResponse->assertStatus(403);
});

test('admin login attempts are rate limited after 5 failed attempts', function () {
    for ($i = 0; $i < 5; $i++) {
        $this->post('/admin/login', [
            'email' => 'admin@sajnushhossain.info',
            'password' => 'WrongPassword!',
        ]);
    }

    $response = $this->post('/admin/login', [
        'email' => 'admin@sajnushhossain.info',
        'password' => 'WrongPassword!',
    ]);

    $response->assertSessionHasErrors(['email']);
    $errors = session('errors')->get('email');
    expect(implode(' ', $errors))->toContain('Too many login attempts');
});

test('administrator can logout successfully', function () {
    $admin = User::factory()->create([
        'is_admin' => true,
    ]);

    $response = $this->actingAs($admin)->post('/admin/logout');

    $this->assertGuest();
    $response->assertRedirect('/admin/login');
});

test('protected crud routes require administrator authorization', function () {
    // 1. Guest redirected
    $this->get('/admin/projects')->assertRedirect('/admin/login');
    $this->post('/admin/projects', ['title' => 'Test'])->assertRedirect('/admin/login');
    $this->put('/admin/projects/1', ['title' => 'Test'])->assertRedirect('/admin/login');
    $this->delete('/admin/projects/1')->assertRedirect('/admin/login');

    // 2. Non-admin forbidden (403)
    $nonAdmin = User::factory()->create(['is_admin' => false]);
    $this->actingAs($nonAdmin)->get('/admin/projects')->assertStatus(403);
    $this->actingAs($nonAdmin)->post('/admin/projects', ['title' => 'Test'])->assertStatus(403);
    $this->actingAs($nonAdmin)->put('/admin/projects/1', ['title' => 'Test'])->assertStatus(403);
    $this->actingAs($nonAdmin)->delete('/admin/projects/1')->assertStatus(403);

    // 3. Admin authorized
    $admin = User::factory()->create(['is_admin' => true]);
    $this->actingAs($admin)->get('/admin/projects')->assertStatus(200);
    $this->actingAs($admin)->postJson('/admin/projects', [
        'title' => 'Test Project',
        'description' => 'Test Description',
        'category' => 'Engineering',
    ])->assertStatus(201);
    $this->actingAs($admin)->putJson('/admin/projects/1', [
        'title' => 'Updated Project',
        'category' => 'Engineering',
        'description' => 'Updated Description',
    ])->assertStatus(200);
    $this->actingAs($admin)->deleteJson('/admin/projects/1')->assertStatus(200);
});

test('public registration routes are disabled and return 404', function () {
    $this->get('/register')->assertStatus(404);
    $this->post('/register', [
        'name' => 'Attacker',
        'email' => 'attacker@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertStatus(404);
});

test('admin login never redirects to legacy /dashboard even when url.intended is /dashboard', function () {
    $admin = User::factory()->create([
        'email' => 'admin@sajnushhossain.info',
        'password' => Hash::make('SecretPass123!'),
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);

    $response = $this->withSession(['url.intended' => url('/dashboard')])
        ->post('/admin/login', [
            'email' => 'admin@sajnushhossain.info',
            'password' => 'SecretPass123!',
        ]);

    $this->assertAuthenticatedAs($admin);
    $response->assertRedirect(route('admin.dashboard'));
});

test('authenticated admin visiting /admin/login or /dashboard redirects to /admin', function () {
    $admin = User::factory()->create([
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);

    $this->actingAs($admin)->get('/admin/login')->assertRedirect(route('admin.dashboard'));
    $this->actingAs($admin)->get('/dashboard')->assertRedirect(route('admin.dashboard'));
});

test('every admin sidebar route renders a valid existing Inertia component', function () {
    $admin = User::factory()->create([
        'is_admin' => true,
        'email_verified_at' => now(),
    ]);

    $routes = [
        '/admin' => 'Admin/Overview',
        '/admin/media' => 'Admin/MediaLibrary',
        '/admin/photography' => 'Admin/Photography',
        '/admin/collections' => 'Admin/Collections',
        '/admin/projects' => 'Admin/Projects',
        '/admin/skills' => 'Admin/Skills',
        '/admin/services' => 'Admin/Services',
        '/admin/profile' => 'Admin/Profile',
        '/admin/testimonials' => 'Admin/Testimonials',
        '/admin/equipment' => 'Admin/Equipment',
        '/admin/workflow' => 'Admin/Workflow',
        '/admin/messages' => 'Admin/Messages',
        '/admin/settings' => 'Admin/Settings',
    ];

    foreach ($routes as $uri => $component) {
        $this->actingAs($admin)
            ->get($uri)
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component($component));

        expect(file_exists(resource_path("js/pages/{$component}.tsx")))->toBeTrue();
    }
});
