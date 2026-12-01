<?php

use App\Models\PhotoCollection;
use App\Models\Project;

test('homepage returns ok', function () {
    $this->get(route('home'))->assertOk();
});

test('about page returns ok', function () {
    $this->get(route('about'))->assertOk();
});

test('projects index returns ok', function () {
    $this->get(route('projects.index'))->assertOk();
});

test('project case study returns ok', function () {
    Project::create([
        'title' => 'E-Commerce Platform',
        'slug' => 'e-commerce-platform',
        'category' => 'Engineering',
        'overview' => 'Test overview',
        'description' => 'Short description',
        'is_published' => true,
    ]);
    $this->get(route('projects.show', 'e-commerce-platform'))->assertOk();
});

test('skills page returns ok', function () {
    $this->get(route('skills'))->assertOk();
});

test('photography index returns ok', function () {
    $this->get(route('photography.index'))->assertOk();
});

test('photography collection show returns ok', function () {
    PhotoCollection::create([
        'title' => 'Harbin',
        'slug' => 'harbin',
        'location' => 'Harbin, China',
        'is_published' => true,
    ]);
    $this->get(route('photography.show', 'harbin'))->assertOk();
});

test('workflow page returns ok', function () {
    $this->get(route('workflow'))->assertOk();
});

test('contact page returns ok', function () {
    $this->get(route('contact'))->assertOk();
});

test('contact form validates input', function () {
    $this->post(route('contact.submit'), [])
        ->assertSessionHasErrors(['name', 'email', 'message']);
});

test('contact form accepts valid submission', function () {
    $this->post(route('contact.submit'), [
        'name' => 'Reviewer',
        'email' => 'reviewer@example.com',
        'subject' => 'Project Inquiry',
        'message' => 'This is a valid transmission message testing the dispatch terminal.',
    ])->assertSessionHasNoErrors()->assertRedirect();
});
