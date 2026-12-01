<?php

use Inertia\Testing\AssertableInertia as Assert;

test('renders the cinematic home page with inertia and correct meta', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->has('meta.title')
            ->has('meta.brand')
            ->has('meta.location')
            ->where('meta.brand', 'AYESHA.SH')
            ->where('meta.location', 'Jashore, Bangladesh')
        );
});
