<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

test('login screen can be rendered', function () {
    $response = $this->get(route('admin.login'));

    $response->assertOk();
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create([
        'is_admin' => true,
    ]);

    $response = $this->post(route('admin.login.submit'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect('/admin');
});

test('users with two factor enabled are redirected to two factor challenge', function () {
    $this->markTestSkipped('Replaced by Admin authentication architecture.');
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create([
        'is_admin' => true,
    ]);

    $this->post(route('admin.login.submit'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create([
        'is_admin' => true,
    ]);

    $response = $this->actingAs($user)->post(route('admin.logout'));

    $response->assertRedirect(route('admin.login'));

    $this->assertGuest();
});

test('users are rate limited', function () {
    $user = User::factory()->create([
        'is_admin' => true,
    ]);

    RateLimiter::increment('admin-login:127.0.0.1', amount: 5);

    $response = $this->post(route('admin.login.submit'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertSessionHasErrors(['email']);
});
