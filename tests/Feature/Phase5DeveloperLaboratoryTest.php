<?php

use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Skill;
use App\Models\SkillCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('published project exhibit exposes all required fields including gallery, objectives, challenges, links, and case study', function () {
    $category = SkillCategory::create([
        'name' => 'Backend Architecture',
        'slug' => 'backend-architecture',
        'description' => 'Server-side Laravel engineering.',
        'sort_order' => 1,
    ]);

    Skill::create([
        'skill_category_id' => $category->id,
        'name' => 'Laravel 13',
        'category' => 'Backend',
        'proficiency' => 95,
        'proficiency_text' => 'Production Architecture',
        'is_featured' => true,
        'is_published' => true,
        'publish_status' => 'published',
        'sort_order' => 1,
    ]);

    $project = Project::create([
        'slug' => 'basalt-museum-engine',
        'title' => 'Basalt Museum Engine',
        'category' => 'Full-Stack Web & 3D',
        'role' => 'Full-Stack Architect',
        'description' => 'Immersive Laravel 13 + React Three Fiber museum platform.',
        'objectives' => 'Unify real-time 3D sculpture choreography with a strict CMS backend.',
        'problem' => 'Heavy WebGL scenes stalled mobile frames and duplicated CMS state.',
        'solution' => 'Batched GPU instancing with server-driven Inertia props and demand frameloop.',
        'case_study' => 'Detailed technical walkthrough covering instanced meshes, ScrollTrigger sync, and Laravel policies.',
        'technologies' => ['Laravel 13', 'React 19', 'TypeScript', 'Three.js', 'SQLite'],
        'image' => '/images/projects/basalt-cover.jpg',
        'url' => 'https://sajnushhossain.info/',
        'github_url' => 'https://github.com/sajnush/basalt-museum-engine',
        'status' => 'completed',
        'publish_status' => 'published',
        'is_featured' => true,
        'is_published' => true,
        'sort_order' => 1,
    ]);

    ProjectImage::create([
        'project_id' => $project->id,
        'image_path' => '/images/projects/basalt-view-01.jpg',
        'caption' => 'Primary monolith room view',
        'sort_order' => 1,
    ]);

    ProjectImage::create([
        'project_id' => $project->id,
        'image_path' => '/images/projects/basalt-view-02.jpg',
        'caption' => 'Developer laboratory blueprint inspector',
        'sort_order' => 2,
    ]);

    // 1. Homepage Developer Laboratory room
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->has('projects', 1)
            ->where('heroProject.slug', 'basalt-museum-engine')
            ->where('projects.0.objectives', 'Unify real-time 3D sculpture choreography with a strict CMS backend.')
            ->has('projects.0.images', 2)
            ->has('skillCategories', 1)
        );

    // 2. Dedicated /projects listing with technologies, skills & SEO metadata
    $this->get(route('projects.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->has('projects.0.images', 2)
            ->has('skillCategories', 1)
            ->where('meta.canonical_url', route('projects.index'))
            ->has('meta.title')
            ->has('meta.description')
            ->has('meta.keywords')
        );

    // 3. Individual /projects/{slug} case study detail page with full exhibit fields & SEO metadata
    $this->get(route('projects.show', $project->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.title', 'Basalt Museum Engine')
            ->where('project.description', 'Immersive Laravel 13 + React Three Fiber museum platform.')
            ->where('project.objectives', 'Unify real-time 3D sculpture choreography with a strict CMS backend.')
            ->where('project.problem', 'Heavy WebGL scenes stalled mobile frames and duplicated CMS state.')
            ->where('project.solution', 'Batched GPU instancing with server-driven Inertia props and demand frameloop.')
            ->where('project.case_study', 'Detailed technical walkthrough covering instanced meshes, ScrollTrigger sync, and Laravel policies.')
            ->where('project.url', 'https://sajnushhossain.info/')
            ->where('project.github_url', 'https://github.com/sajnush/basalt-museum-engine')
            ->has('project.technologies', 5)
            ->has('project.images', 2)
            ->where('meta.title', 'Basalt Museum Engine · Case Study')
            ->where('meta.canonical_url', route('projects.show', $project->slug))
            ->where('meta.og_image', '/images/projects/basalt-cover.jpg')
            ->where('meta.keywords', 'Laravel 13, React 19, TypeScript, Three.js, SQLite')
        );
});

test('server-side project validation rejects unsafe javascript and non-http project and github links', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $this->actingAs($admin)
        ->post(route('admin.projects.store'), [
            'title' => 'Unsafe Link Project',
            'category' => 'Full-Stack',
            'description' => 'Should reject javascript and ftp schemes.',
            'url' => 'javascript:alert(1)',
            'github_url' => 'ftp://example.com/repo',
            'is_published' => true,
        ])
        ->assertSessionHasErrors(['url', 'github_url']);

    $this->assertDatabaseMissing('projects', ['title' => 'Unsafe Link Project']);
});

test('draft and unpublished projects never leak on homepage, listing, or detail pages', function () {
    Project::create([
        'slug' => 'draft-internal-system',
        'title' => 'Draft Internal System',
        'category' => 'Engineering',
        'description' => 'Private draft case study.',
        'publish_status' => 'draft',
        'is_published' => false,
        'sort_order' => 1,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('projects', 0));

    $this->get(route('projects.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('projects', 0));

    $this->get(route('projects.show', 'draft-internal-system'))->assertNotFound();
});

test('all public museum pages provide title, description, and canonical_url seo metadata', function () {
    $routes = [
        'projects.index',
        'skills',
        'about',
        'photography.index',
        'workflow',
        'contact',
    ];

    foreach ($routes as $routeName) {
        $this->get(route($routeName))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('meta.canonical_url', route($routeName))
                ->has('meta.title')
                ->has('meta.description')
            );
    }
});
