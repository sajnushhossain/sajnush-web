<?php

namespace Tests\Feature;

use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase4CmsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['is_admin' => true]);
    }

    public function test_can_create_photograph_with_optical_metadata_and_tags(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Harbin Winter',
            'slug' => 'harbin-winter',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post('/admin/photography', [
            'photo_collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'The Songhua Crossing',
            'src' => '/images/photography/harbin-1.jpg',
            'camera' => 'Fujifilm X-T5',
            'lens' => 'XF 23mm f/1.4 R LM WR',
            'focal_length' => '23mm',
            'aperture' => 'f/2.8',
            'shutter_speed' => '1/500s',
            'iso' => '160',
            'tags' => ['winter', 'harbin', 'documentary'],
            'is_published' => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('photographs', [
            'title' => 'The Songhua Crossing',
            'camera' => 'Fujifilm X-T5',
            'is_published' => 1,
        ]);

        $photo = Photograph::where('title', 'The Songhua Crossing')->first();
        $this->assertIsArray($photo->tags);
        $this->assertContains('winter', $photo->tags);
    }

    public function test_can_create_project_with_case_study_and_status(): void
    {
        $response = $this->actingAs($this->admin)->postJson('/admin/projects', [
            'title' => 'E-Commerce Platform',
            'category' => 'Full-Stack Architecture',
            'description' => 'Scalable multi-tenant e-commerce platform built with Laravel and React.',
            'case_study' => 'Comprehensive case study detailing architectural decisions and benchmarks.',
            'technologies' => ['Laravel', 'React', 'TypeScript', 'MySQL'],
            'status' => 'completed',
            'is_featured' => true,
            'is_published' => true,
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('projects', [
            'title' => 'E-Commerce Platform',
            'status' => 'completed',
            'is_featured' => 1,
            'is_published' => 1,
        ]);
    }

    public function test_testimonial_cannot_be_published_without_manual_verification(): void
    {
        // 1. Attempting to create an unverified testimonial marked as published
        $response = $this->actingAs($this->admin)->post('/admin/testimonials', [
            'author' => 'Unverified Reviewer',
            'designation' => 'Director',
            'organization' => 'External Co',
            'content' => 'Promising work.',
            'is_verified' => false,
            'is_published' => true,
        ]);

        $response->assertRedirect();
        // The controller forces is_published to false if not verified
        $this->assertDatabaseHas('testimonials', [
            'author' => 'Unverified Reviewer',
            'is_verified' => 0,
            'is_published' => 0,
        ]);

        // 2. Verified testimonial can be published
        $verifiedResponse = $this->actingAs($this->admin)->post('/admin/testimonials', [
            'author' => 'Verified Reviewer',
            'designation' => 'Engineering Lead',
            'organization' => 'Verified Agency',
            'content' => 'Outstanding execution and visual precision.',
            'is_verified' => true,
            'is_published' => true,
        ]);

        $verifiedResponse->assertRedirect();
        $this->assertDatabaseHas('testimonials', [
            'author' => 'Verified Reviewer',
            'is_verified' => 1,
            'is_published' => 1,
        ]);
    }

    public function test_contact_submission_inserts_record_into_contact_messages(): void
    {
        $response = $this->post(route('contact.submit'), [
            'name' => 'Alice Client',
            'email' => 'alice@example.com',
            'discipline' => 'Development',
            'timeline' => 'Immediate / Flexible',
            'message' => 'We would like to hire you for a custom Laravel + React project.',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Alice Client',
            'email' => 'alice@example.com',
            'discipline' => 'Development',
            'is_read' => 0,
        ]);
    }

    public function test_public_pages_render_with_database_entities(): void
    {
        // 1. Profile
        PortfolioProfile::create([
            'full_name' => 'Sajnush Hossain',
            'headline' => 'Frontend Architect & Documentary Photographer',
            'biography' => 'Comprehensive biography stored in database.',
            'is_active' => true,
        ]);

        // 2. Published Project
        Project::create([
            'title' => 'Admin Control Room',
            'slug' => 'admin-control-room',
            'category' => 'Engineering',
            'description' => 'Modern reactive administrative interface.',
            'overview' => 'Overview content.',
            'is_published' => true,
        ]);

        // 3. Published Collection & Photo
        $collection = PhotoCollection::create([
            'title' => 'Harbin',
            'slug' => 'harbin',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'First Light',
            'src' => '/images/photography/harbin-1.jpg',
            'is_published' => true,
        ]);

        // Verify public routes render 200 OK
        $this->get('/')->assertOk();
        $this->get('/projects')->assertOk();
        $this->get('/projects/admin-control-room')->assertOk();
        $this->get('/photography')->assertOk();
        $this->get('/photography/harbin')->assertOk();
        $this->get('/about')->assertOk();
        $this->get('/skills')->assertOk();
        $this->get('/workflow')->assertOk();
        $this->get('/contact')->assertOk();
    }
}
