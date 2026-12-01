<?php

namespace Tests\Feature;

use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\User;
use App\Services\ImageMetadataService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaLibraryTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['is_admin' => true]);
        $this->regularUser = User::factory()->create(['is_admin' => false]);
    }

    public function test_guest_cannot_access_media_library(): void
    {
        $response = $this->get('/admin/media');
        $response->assertRedirect('/admin/login');
    }

    public function test_non_admin_cannot_access_media_library(): void
    {
        $response = $this->actingAs($this->regularUser)->get('/admin/media');
        $response->assertStatus(403);
    }

    public function test_admin_can_view_media_library_with_dam_statistics(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Harbin Winter',
            'slug' => 'harbin',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'The Songhua Bridge',
            'src' => '/images/photography/harbin/harbin-001.jpg',
            'width' => 6240,
            'height' => 4160,
            'aspect_ratio' => '3:2 Landscape',
            'file_size' => 3500000,
            'mime_type' => 'image/jpeg',
            'camera' => 'Fujifilm X-T5',
            'lens' => 'XF 35mm f/1.4 R',
            'is_published' => true,
            'is_featured' => true,
        ]);

        $response = $this->actingAs($this->admin)->get('/admin/media');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/MediaLibrary')
            ->has('media.data', 1)
            ->has('stats')
            ->where('stats.total_count', 1)
            ->where('stats.landscape_count', 1)
            ->where('stats.featured_count', 1)
        );
    }

    public function test_admin_can_search_by_filename_and_title(): void
    {
        Photograph::create([
            'title' => 'Harbin Frost Monograph',
            'original_filename' => 'DSCF9021.JPG',
            'src' => '/images/photography/harbin/harbin-001.jpg',
            'is_published' => true,
        ]);

        Photograph::create([
            'title' => 'Jashore Street Life',
            'original_filename' => 'DSCF1100.JPG',
            'src' => '/images/photography/jashore/jashore-001.jpg',
            'is_published' => true,
        ]);

        // 1. Search by Title
        $resTitle = $this->actingAs($this->admin)->get('/admin/media?search=Frost');
        $resTitle->assertOk();
        $resTitle->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Harbin Frost Monograph')
        );

        // 2. Search by Original Filename
        $resFile = $this->actingAs($this->admin)->get('/admin/media?search=DSCF1100');
        $resFile->assertOk();
        $resFile->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Jashore Street Life')
        );

        // 3. Search by Source Path Filename
        $resPath = $this->actingAs($this->admin)->get('/admin/media?search=harbin-001.jpg');
        $resPath->assertOk();
        $resPath->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Harbin Frost Monograph')
        );
    }

    public function test_admin_can_upload_media_file_with_metadata(): void
    {
        Storage::fake('public');

        $collection = PhotoCollection::create([
            'title' => 'Architecture Series',
            'slug' => 'architecture',
            'is_published' => true,
        ]);

        $file = UploadedFile::fake()->image('brutalist-facade.jpg', 3000, 2000);

        $response = $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$file],
            'collection_slug' => 'architecture',
            'category' => 'Architecture',
            'location' => 'Civic Center',
            'tags' => 'brutalism, concrete, 35mm',
            'is_published' => true,
            'is_featured' => false,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('photographs', [
            'collection_slug' => 'architecture',
            'category' => 'Architecture',
            'location' => 'Civic Center',
            'is_published' => 1,
        ]);

        $photo = Photograph::where('collection_slug', 'architecture')->first();
        $this->assertNotNull($photo->width);
        $this->assertNotNull($photo->height);
        $this->assertNotNull($photo->file_size);
        $this->assertIsArray($photo->tags);
        $this->assertContains('brutalism', $photo->tags);
    }

    public function test_admin_can_perform_bulk_operations(): void
    {
        $colA = PhotoCollection::create(['title' => 'Series A', 'slug' => 'series-a', 'is_published' => true]);
        $colB = PhotoCollection::create(['title' => 'Series B', 'slug' => 'series-b', 'is_published' => true]);

        $photo1 = Photograph::create([
            'collection_id' => $colA->id,
            'collection_slug' => $colA->slug,
            'title' => 'Photo 1',
            'src' => '/images/uploads/p1.jpg',
            'is_published' => true,
        ]);

        $photo2 = Photograph::create([
            'collection_id' => $colA->id,
            'collection_slug' => $colA->slug,
            'title' => 'Photo 2',
            'src' => '/images/uploads/p2.jpg',
            'is_published' => true,
        ]);

        // 1. Bulk Unpublish
        $response = $this->actingAs($this->admin)->post('/admin/media/bulk-update', [
            'ids' => [$photo1->id, $photo2->id],
            'action' => 'unpublish',
        ]);
        $response->assertRedirect();
        $this->assertDatabaseHas('photographs', ['id' => $photo1->id, 'is_published' => 0]);
        $this->assertDatabaseHas('photographs', ['id' => $photo2->id, 'is_published' => 0]);

        // 2. Bulk Move Collection
        $response2 = $this->actingAs($this->admin)->post('/admin/media/bulk-update', [
            'ids' => [$photo1->id, $photo2->id],
            'action' => 'assign_collection',
            'collection_slug' => 'series-b',
        ]);
        $response2->assertRedirect();
        $this->assertDatabaseHas('photographs', ['id' => $photo1->id, 'collection_slug' => 'series-b']);
        $this->assertDatabaseHas('photographs', ['id' => $photo2->id, 'collection_slug' => 'series-b']);

        // 3. Bulk Add Tags
        $response3 = $this->actingAs($this->admin)->post('/admin/media/bulk-update', [
            'ids' => [$photo1->id, $photo2->id],
            'action' => 'add_tags',
            'tags' => ['exhibition', 'monograph'],
        ]);
        $response3->assertRedirect();
        $photo1->refresh();
        $this->assertContains('exhibition', $photo1->tags);
    }

    public function test_admin_can_set_photograph_as_collection_cover(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Jashore Series',
            'slug' => 'jashore',
            'cover_image' => '/images/photography/jashore/old-cover.jpg',
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'Bazaar Morning',
            'src' => '/images/photography/jashore/jashore-001.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover");
        $response->assertRedirect();

        $collection->refresh();
        $this->assertEquals('/images/photography/jashore/jashore-001.jpg', $collection->cover_image);
    }

    public function test_safe_bulk_delete_protects_assets_actively_in_use(): void
    {
        $usedPhoto = Photograph::create([
            'title' => 'Flagship Cover Image',
            'src' => '/images/photography/harbin/cover-harbin.jpg',
            'is_published' => true,
        ]);

        // Link as collection cover
        PhotoCollection::create([
            'title' => 'Harbin',
            'slug' => 'harbin',
            'cover_image' => '/images/photography/harbin/cover-harbin.jpg',
            'is_published' => true,
        ]);

        $unusedPhoto = Photograph::create([
            'title' => 'Unused Image Plate',
            'src' => '/images/uploads/unused-sample.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post('/admin/media/bulk-delete', [
            'ids' => [$usedPhoto->id, $unusedPhoto->id],
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('warning');

        // The used photograph was NOT deleted
        $this->assertDatabaseHas('photographs', ['id' => $usedPhoto->id]);

        // The unused photograph WAS deleted
        $this->assertDatabaseMissing('photographs', ['id' => $unusedPhoto->id]);
    }

    public function test_admin_can_filter_by_photography_collection(): void
    {
        $colHarbin = PhotoCollection::create([
            'title' => 'Harbin Winter',
            'slug' => 'harbin',
            'is_published' => true,
        ]);

        $colJashore = PhotoCollection::create([
            'title' => 'Jashore Series',
            'slug' => 'jashore',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => $colHarbin->id,
            'collection_slug' => $colHarbin->slug,
            'title' => 'Harbin Ice Pavilion',
            'src' => '/images/photography/harbin/h1.jpg',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => $colHarbin->id,
            'collection_slug' => $colHarbin->slug,
            'title' => 'Songhua River Solitude',
            'src' => '/images/photography/harbin/h2.jpg',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => $colJashore->id,
            'collection_slug' => $colJashore->slug,
            'title' => 'Jashore Railway Junction',
            'src' => '/images/photography/jashore/j1.jpg',
            'is_published' => true,
        ]);

        Photograph::create([
            'collection_id' => null,
            'collection_slug' => null,
            'title' => 'Unassigned Street Fragment',
            'src' => '/images/photography/loose/u1.jpg',
            'is_published' => true,
        ]);

        // 1. Filter by Harbin collection
        $resHarbin = $this->actingAs($this->admin)->get('/admin/media?collection=harbin');
        $resHarbin->assertOk();
        $resHarbin->assertInertia(fn ($page) => $page
            ->component('Admin/MediaLibrary')
            ->has('media.data', 2)
            ->where('media.data.0.collection_slug', 'harbin')
            ->where('media.data.1.collection_slug', 'harbin')
            ->where('stats.uncategorized_count', 1)
        );

        // 2. Filter by Jashore collection
        $resJashore = $this->actingAs($this->admin)->get('/admin/media?collection=jashore');
        $resJashore->assertOk();
        $resJashore->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Jashore Railway Junction')
        );

        // 3. Filter by uncategorized / unassigned assets
        $resUncat = $this->actingAs($this->admin)->get('/admin/media?collection=uncategorized');
        $resUncat->assertOk();
        $resUncat->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Unassigned Street Fragment')
        );

        // 4. Verify collection counts returned in Inertia collections prop
        $resAll = $this->actingAs($this->admin)->get('/admin/media');
        $resAll->assertOk();
        $resAll->assertInertia(fn ($page) => $page
            ->has('collections', 2)
            ->where('collections.0.photographs_count', 2)
            ->where('collections.1.photographs_count', 1)
        );
    }

    public function test_admin_can_bulk_unassign_photos_to_uncategorized(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Tokyo Nightlife',
            'slug' => 'tokyo',
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'Shinjuku Neon Alley',
            'src' => '/images/photography/tokyo/t1.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post('/admin/media/bulk-update', [
            'ids' => [$photo->id],
            'action' => 'assign_collection',
            'collection_slug' => 'none',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('photographs', [
            'id' => $photo->id,
            'collection_id' => null,
            'collection_slug' => null,
        ]);
    }

    public function test_admin_can_sort_media_by_date(): void
    {
        Photograph::create([
            'title' => 'Vintage Monochrome 2020',
            'date' => '2020',
            'src' => '/images/photography/2020.jpg',
            'created_at' => now()->subDays(10),
            'is_published' => true,
        ]);

        Photograph::create([
            'title' => 'Archive Study 2022',
            'date' => '2022',
            'src' => '/images/photography/2022.jpg',
            'created_at' => now()->subDays(5),
            'is_published' => true,
        ]);

        Photograph::create([
            'title' => 'Contemporary Plate 2024',
            'date' => '2024',
            'src' => '/images/photography/2024.jpg',
            'created_at' => now(),
            'is_published' => true,
        ]);

        // 1. Sort by Date Descending (Newest Capture Date first)
        $resDateDesc = $this->actingAs($this->admin)->get('/admin/media?sort=date_desc');
        $resDateDesc->assertOk();
        $resDateDesc->assertInertia(fn ($page) => $page
            ->has('media.data', 3)
            ->where('media.data.0.title', 'Contemporary Plate 2024')
            ->where('media.data.1.title', 'Archive Study 2022')
            ->where('media.data.2.title', 'Vintage Monochrome 2020')
        );

        // 2. Sort by 'date' shorthand (defaults to Newest Capture Date first)
        $resDate = $this->actingAs($this->admin)->get('/admin/media?sort=date');
        $resDate->assertOk();
        $resDate->assertInertia(fn ($page) => $page
            ->where('media.data.0.title', 'Contemporary Plate 2024')
        );

        // 3. Sort by Date Ascending (Oldest Capture Date first)
        $resDateAsc = $this->actingAs($this->admin)->get('/admin/media?sort=date_asc');
        $resDateAsc->assertOk();
        $resDateAsc->assertInertia(fn ($page) => $page
            ->has('media.data', 3)
            ->where('media.data.0.title', 'Vintage Monochrome 2020')
            ->where('media.data.1.title', 'Archive Study 2022')
            ->where('media.data.2.title', 'Contemporary Plate 2024')
        );

        // 4. Sort by Upload Date Oldest First (created_at)
        $resCreatedOldest = $this->actingAs($this->admin)->get('/admin/media?sort=oldest');
        $resCreatedOldest->assertOk();
        $resCreatedOldest->assertInertia(fn ($page) => $page
            ->has('media.data', 3)
            ->where('media.data.0.title', 'Vintage Monochrome 2020')
        );
    }

    public function test_admin_can_replace_image_file_and_cascade_references(): void
    {
        Storage::fake('public');

        $oldImagePath = '/images/uploads/old-master-scan.jpg';

        $collection = PhotoCollection::create([
            'title' => 'Silk Road Series',
            'slug' => 'silk-road',
            'cover_image' => $oldImagePath,
            'is_published' => true,
        ]);

        $project = Project::create([
            'title' => 'Architectural Showcase',
            'slug' => 'arch-showcase',
            'category' => 'Engineering',
            'description' => 'Architectural showcase',
            'image' => $oldImagePath,
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'Samarkand Mosque Portal',
            'src' => $oldImagePath,
            'width' => 1200,
            'height' => 800,
            'file_size' => 450000,
            'is_published' => true,
        ]);

        // Upload higher-resolution replacement file
        $replacementFile = UploadedFile::fake()->image('samarkand-portal-hq.jpg', 3600, 2400);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/replace", [
            'file' => $replacementFile,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $photo->refresh();
        $collection->refresh();
        $project->refresh();

        // 1. Photo ID remains identical (relational integrity preserved)
        $this->assertEquals(3600, $photo->width);
        $this->assertEquals(2400, $photo->height);
        $this->assertNotEquals($oldImagePath, $photo->src);

        // 2. Collection cover cascaded to the new file path
        $this->assertEquals($photo->src, $collection->cover_image);

        // 3. Project showcase image cascaded to the new file path
        $this->assertEquals($photo->src, $project->image);
    }

    public function test_admin_can_delete_unreferenced_photograph(): void
    {
        $photo = Photograph::create([
            'title' => 'Temporary Archive Plate',
            'src' => '/images/uploads/temporary-plate.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}");

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertDatabaseMissing('photographs', ['id' => $photo->id]);
    }

    public function test_admin_cannot_delete_photograph_referenced_as_collection_cover(): void
    {
        $photo = Photograph::create([
            'title' => 'Sacred Monograph Cover',
            'src' => '/images/photography/sacred/cover.jpg',
            'is_published' => true,
        ]);

        PhotoCollection::create([
            'title' => 'Sacred Monograph',
            'slug' => 'sacred',
            'cover_image' => '/images/photography/sacred/cover.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}");

        $response->assertRedirect();
        $response->assertSessionHas('error');
        $this->assertDatabaseHas('photographs', ['id' => $photo->id]);
    }

    public function test_admin_cannot_delete_photograph_referenced_in_project(): void
    {
        $photo = Photograph::create([
            'title' => 'Project Header Showcase',
            'src' => '/images/projects/header-showcase.jpg',
            'is_published' => true,
        ]);

        Project::create([
            'title' => 'Brand System',
            'slug' => 'brand-system',
            'category' => 'Engineering',
            'description' => 'Brand design system',
            'image' => '/images/projects/header-showcase.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}");

        $response->assertRedirect();
        $response->assertSessionHas('error');
        $this->assertDatabaseHas('photographs', ['id' => $photo->id]);
    }

    public function test_admin_can_update_image_metadata(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Japan Series',
            'slug' => 'japan-series',
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'title' => 'Initial Title',
            'alt_text' => 'Initial Alt',
            'src' => '/images/photography/sample.jpg',
            'camera' => 'Generic Camera',
            'is_published' => false,
            'is_featured' => false,
        ]);

        $response = $this->actingAs($this->admin)->put("/admin/media/{$photo->id}", [
            'title' => 'Kyoto Rain Monograph',
            'alt_text' => 'High contrast street scene of solitary figure under umbrella',
            'caption' => 'Captured along the historic Gion canals at dusk.',
            'collection_slug' => 'japan-series',
            'category' => 'Documentary',
            'location' => 'Kyoto, Japan',
            'date' => '2024-11',
            'camera' => 'Leica M11 Monochrom',
            'lens' => 'Summilux-M 35mm f/1.4 ASPH',
            'focal_length' => '35mm',
            'aperture' => 'f/1.4',
            'shutter_speed' => '1/500s',
            'iso' => '64',
            'tags' => ['leica', 'kyoto', 'monochrome'],
            'is_featured' => true,
            'is_published' => true,
            'sort_order' => 5,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $photo->refresh();
        $this->assertEquals('Kyoto Rain Monograph', $photo->title);
        $this->assertEquals('High contrast street scene of solitary figure under umbrella', $photo->alt_text);
        $this->assertEquals('Captured along the historic Gion canals at dusk.', $photo->caption);
        $this->assertEquals($collection->id, $photo->collection_id);
        $this->assertEquals('japan-series', $photo->collection_slug);
        $this->assertEquals('Kyoto, Japan', $photo->location);
        $this->assertEquals('Leica M11 Monochrom', $photo->camera);
        $this->assertEquals('Summilux-M 35mm f/1.4 ASPH', $photo->lens);
        $this->assertEquals('f/1.4', $photo->aperture);
        $this->assertEquals('1/500s', $photo->shutter_speed);
        $this->assertEquals('64', $photo->iso);
        $this->assertTrue($photo->is_featured);
        $this->assertTrue($photo->is_published);
        $this->assertEquals(5, $photo->sort_order);
        $this->assertContains('leica', $photo->tags);
    }

    public function test_admin_can_set_photograph_as_default_collection_cover(): void
    {
        $collection = PhotoCollection::create([
            'title' => 'Nordic Series',
            'slug' => 'nordic-series',
            'cover_image' => null,
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'Fjord Mist',
            'src' => '/images/photography/nordic/fjord-01.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover");
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $collection->refresh();
        $this->assertEquals('/images/photography/nordic/fjord-01.jpg', $collection->cover_image);
    }

    public function test_admin_can_set_photograph_as_specific_collection_cover(): void
    {
        $collectionA = PhotoCollection::create([
            'title' => 'Collection A',
            'slug' => 'collection-a',
            'cover_image' => null,
            'is_published' => true,
        ]);

        $collectionB = PhotoCollection::create([
            'title' => 'Collection B',
            'slug' => 'collection-b',
            'cover_image' => null,
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'collection_id' => $collectionA->id,
            'collection_slug' => $collectionA->slug,
            'title' => 'Cross-Collection Master',
            'src' => '/images/photography/cross-01.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover", [
            'target_type' => 'collection',
            'target_id' => $collectionB->id,
        ]);
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $collectionB->refresh();
        $this->assertEquals('/images/photography/cross-01.jpg', $collectionB->cover_image);
    }

    public function test_admin_can_set_photograph_as_project_cover(): void
    {
        $project = Project::create([
            'title' => 'Fintech Core UI',
            'slug' => 'fintech-core-ui',
            'category' => 'Frontend Architecture',
            'description' => 'Scalable UI framework',
            'image' => '/images/projects/old-thumb.jpg',
            'is_published' => true,
        ]);

        $photo = Photograph::create([
            'title' => 'Fintech Clean Dashboard',
            'src' => '/images/projects/new-dashboard.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover", [
            'target_type' => 'project',
            'target_id' => $project->id,
        ]);
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $project->refresh();
        $this->assertEquals('/images/projects/new-dashboard.jpg', $project->image);
    }

    public function test_admin_can_set_photograph_as_profile_portrait(): void
    {
        $profile = PortfolioProfile::create([
            'full_name' => 'Sajnush',
            'portrait_image' => '/images/old-portrait.jpg',
        ]);

        $photo = Photograph::create([
            'title' => 'Studio Portrait 2026',
            'src' => '/images/profile/studio-portrait-2026.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover", [
            'target_type' => 'profile',
        ]);
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $profile->refresh();
        $this->assertEquals('/images/profile/studio-portrait-2026.jpg', $profile->portrait_image);
    }

    public function test_setting_cover_fails_when_unassigned_and_no_target_specified(): void
    {
        $photo = Photograph::create([
            'collection_id' => null,
            'collection_slug' => null,
            'title' => 'Loose Photograph',
            'src' => '/images/photography/loose.jpg',
            'is_published' => true,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/set-cover");
        $response->assertRedirect();
        $response->assertSessionHas('error');
    }

    public function test_admin_can_toggle_featured_status_on_photograph(): void
    {
        $photo = Photograph::create([
            'title' => 'Harbin Night Skyline',
            'src' => '/images/photography/harbin/skyline.jpg',
            'is_published' => true,
            'is_featured' => false,
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/toggle-featured");
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $photo->refresh();
        $this->assertTrue($photo->is_featured);

        $response2 = $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/toggle-featured");
        $response2->assertRedirect();
        $response2->assertSessionHas('success');

        $photo->refresh();
        $this->assertFalse($photo->is_featured);
    }

    public function test_admin_can_filter_media_by_featured_status(): void
    {
        Photograph::create([
            'title' => 'Flagship Hero Landscape',
            'src' => '/images/photography/hero.jpg',
            'is_published' => true,
            'is_featured' => true,
        ]);

        Photograph::create([
            'title' => 'Standard Archive Work',
            'src' => '/images/photography/standard.jpg',
            'is_published' => true,
            'is_featured' => false,
        ]);

        $response = $this->actingAs($this->admin)->get('/admin/media?status=featured');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('media.data', 1)
            ->where('media.data.0.title', 'Flagship Hero Landscape')
            ->where('media.data.0.is_featured', true)
        );
    }

    public function test_non_admin_cannot_toggle_featured_status(): void
    {
        $photo = Photograph::create([
            'title' => 'Protected Asset',
            'src' => '/images/photography/protected.jpg',
            'is_featured' => false,
        ]);

        $response = $this->actingAs($this->regularUser)->post("/admin/media/{$photo->id}/toggle-featured");
        $response->assertStatus(403);
    }

    public function test_upload_keeps_thumbnails_and_optimized_copies_strictly_separate_from_originals(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('secret-client-filename.jpg', 2400, 1600);

        $response = $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$file],
            'category' => 'Documentary',
            'is_published' => true,
        ]);

        $response->assertRedirect();

        $photo = Photograph::latest('id')->firstOrFail();

        // 1. Original is stored in dedicated media/originals/ with a cryptographically random 32-hex filename
        $this->assertStringStartsWith('/storage/media/originals/', $photo->src);
        $this->assertStringNotContainsString('secret-client-filename', $photo->src);
        $this->assertMatchesRegularExpression('#^/storage/media/originals/[a-f0-9]{32}\.jpg$#', $photo->src);

        $origRelative = substr($photo->src, strlen('/storage/'));
        Storage::disk('public')->assertExists($origRelative);
        [$origW, $origH] = getimagesize(Storage::disk('public')->path($origRelative));
        $this->assertEquals(2400, $origW);
        $this->assertEquals(1600, $origH);

        // 2. Thumbnail is stored strictly in dedicated media/thumbnails/ (never inside media/originals/)
        $this->assertIsArray($photo->variants);
        $this->assertArrayHasKey('thumbnail', $photo->variants);
        $this->assertStringStartsWith('/storage/media/thumbnails/', $photo->variants['thumbnail']);
        $this->assertNotEquals($photo->src, $photo->variants['thumbnail']);

        $thumbRelative = substr($photo->variants['thumbnail'], strlen('/storage/'));
        Storage::disk('public')->assertExists($thumbRelative);
        [$thumbW] = getimagesize(Storage::disk('public')->path($thumbRelative));
        $this->assertEquals(400, $thumbW);

        // 3. Optimized display copies (medium, large) are stored strictly in dedicated media/optimized/
        $this->assertArrayHasKey('medium', $photo->variants);
        $this->assertArrayHasKey('large', $photo->variants);
        $this->assertStringStartsWith('/storage/media/optimized/', $photo->variants['medium']);
        $this->assertStringStartsWith('/storage/media/optimized/', $photo->variants['large']);

        $mediumRelative = substr($photo->variants['medium'], strlen('/storage/'));
        $largeRelative = substr($photo->variants['large'], strlen('/storage/'));
        Storage::disk('public')->assertExists($mediumRelative);
        Storage::disk('public')->assertExists($largeRelative);

        [$medW] = getimagesize(Storage::disk('public')->path($mediumRelative));
        [$largeW] = getimagesize(Storage::disk('public')->path($largeRelative));
        $this->assertEquals(800, $medW);
        $this->assertEquals(1600, $largeW);

        // 4. Model accessors point to separated copies and expose srcset
        $this->assertEquals($photo->variants['thumbnail'], $photo->thumbnail_url);
        $this->assertEquals($photo->variants['large'], $photo->optimized_url);
        $this->assertStringContainsString('400w', $photo->srcset);
        $this->assertStringContainsString('800w', $photo->srcset);
        $this->assertStringContainsString('1600w', $photo->srcset);
    }

    public function test_small_image_upload_still_separates_thumbnail_and_optimized_copy_without_upscaling(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('compact-plate.png', 300, 200);

        $response = $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$file],
            'is_published' => true,
        ]);

        $response->assertRedirect();

        $photo = Photograph::latest('id')->firstOrFail();

        $this->assertStringStartsWith('/storage/media/originals/', $photo->src);
        $this->assertStringStartsWith('/storage/media/thumbnails/', $photo->variants['thumbnail']);
        $this->assertStringStartsWith('/storage/media/optimized/', $photo->variants['medium']);
        $this->assertArrayNotHasKey('large', $photo->variants);

        $thumbPath = Storage::disk('public')->path(substr($photo->variants['thumbnail'], strlen('/storage/')));
        $medPath = Storage::disk('public')->path(substr($photo->variants['medium'], strlen('/storage/')));
        [$thumbW] = getimagesize($thumbPath);
        [$medW] = getimagesize($medPath);

        $this->assertEquals(300, $thumbW);
        $this->assertEquals(300, $medW);
    }

    public function test_replacing_and_deleting_photograph_cleans_up_originals_thumbnails_and_optimized_copies(): void
    {
        Storage::fake('public');

        $initialFile = UploadedFile::fake()->image('initial-master.jpg', 2000, 1333);
        $this->actingAs($this->admin)->post('/admin/media/upload', ['files' => [$initialFile]])->assertRedirect();

        $photo = Photograph::latest('id')->firstOrFail();
        $oldOrig = substr($photo->src, strlen('/storage/'));
        $oldThumb = substr($photo->variants['thumbnail'], strlen('/storage/'));
        $oldMed = substr($photo->variants['medium'], strlen('/storage/'));
        $oldLarge = substr($photo->variants['large'], strlen('/storage/'));

        Storage::disk('public')->assertExists($oldOrig);
        Storage::disk('public')->assertExists($oldThumb);
        Storage::disk('public')->assertExists($oldMed);
        Storage::disk('public')->assertExists($oldLarge);

        $newFile = UploadedFile::fake()->image('replacement-master.jpg', 1800, 1200);
        $this->actingAs($this->admin)->post("/admin/media/{$photo->id}/replace", ['file' => $newFile])->assertRedirect();

        Storage::disk('public')->assertMissing($oldOrig);
        Storage::disk('public')->assertMissing($oldThumb);
        Storage::disk('public')->assertMissing($oldMed);
        Storage::disk('public')->assertMissing($oldLarge);

        $photo->refresh();
        $newOrig = substr($photo->src, strlen('/storage/'));
        $newThumb = substr($photo->variants['thumbnail'], strlen('/storage/'));
        $newMed = substr($photo->variants['medium'], strlen('/storage/'));
        $newLarge = substr($photo->variants['large'], strlen('/storage/'));

        Storage::disk('public')->assertExists($newOrig);
        Storage::disk('public')->assertExists($newThumb);
        Storage::disk('public')->assertExists($newMed);
        Storage::disk('public')->assertExists($newLarge);

        $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}")->assertRedirect();

        Storage::disk('public')->assertMissing($newOrig);
        Storage::disk('public')->assertMissing($newThumb);
        Storage::disk('public')->assertMissing($newMed);
        Storage::disk('public')->assertMissing($newLarge);
    }

    public function test_upload_validates_supported_formats_and_minimum_dimensions(): void
    {
        Storage::fake('public');

        $tiny = UploadedFile::fake()->image('tiny.jpg', 50, 50);
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$tiny]])
            ->assertSessionHasErrors('files.0');

        $gif = UploadedFile::fake()->image('animated.gif', 400, 400);
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$gif]])
            ->assertSessionHasErrors('files.0');
    }

    public function test_upload_strips_gps_and_private_exif_from_public_derivatives_and_payloads(): void
    {
        Storage::fake('public');

        PhotoCollection::create([
            'title' => 'Privacy Verified Series',
            'slug' => 'privacy-verified',
            'is_published' => true,
        ]);

        $jpegWithGpsAndExif = $this->createJpegWithRealExifAndGps(1200, 800);
        $tmpPath = tempnam(sys_get_temp_dir(), 'gps_exif_').'.jpg';
        file_put_contents($tmpPath, $jpegWithGpsAndExif);

        try {
            $sourceExif = @exif_read_data($tmpPath, 'ANY_TAG', true);
            $this->assertIsArray($sourceExif);
            $this->assertArrayHasKey('GPS', $sourceExif);
            $this->assertEquals('N', $sourceExif['GPS']['GPSLatitudeRef'] ?? null);
            $this->assertEquals('Private Photographer Name', $sourceExif['IFD0']['Artist'] ?? null);

            $uploadedFile = new UploadedFile($tmpPath, 'field-capture.jpg', 'image/jpeg', null, true);

            $response = $this->actingAs($this->admin)->post('/admin/media/upload', [
                'files' => [$uploadedFile],
                'collection_slug' => 'privacy-verified',
                'is_published' => true,
            ]);
            $response->assertRedirect();

            $photo = Photograph::latest('id')->firstOrFail();
            $service = app(ImageMetadataService::class);

            $origPath = Storage::disk('public')->path(substr($photo->src, strlen('/storage/')));
            $this->assertTrue($service->hasPrivateImageMetadata($origPath));

            $this->assertNotEmpty($photo->variants);
            foreach ($photo->variants as $name => $variantUrl) {
                $variantRel = substr($variantUrl, strlen('/storage/'));
                Storage::disk('public')->assertExists($variantRel);
                $variantPath = Storage::disk('public')->path($variantRel);

                $this->assertFalse(
                    $service->hasPrivateImageMetadata($variantPath),
                    "Public derivative [{$name}] must not contain EXIF, GPS, XMP, or comment metadata."
                );

                $rawBytes = file_get_contents($variantPath);
                $this->assertStringNotContainsString('Private Photographer Name', $rawBytes);
                $this->assertStringNotContainsString('Secret Home Address Comment', $rawBytes);
                $this->assertStringNotContainsString('PrivateEditor 9.0', $rawBytes);
                $this->assertNotFalse(@getimagesize($variantPath), "Derivative [{$name}] must remain a valid image.");
            }

            $this->assertEquals('Fujifilm X-T5', $photo->camera);
            $this->assertIsArray($photo->exif_raw);
            $this->assertArrayNotHasKey('GPS', $photo->exif_raw);
            $this->assertArrayNotHasKey('COMMENT', $photo->exif_raw);
            $this->assertArrayNotHasKey('Artist', $photo->exif_raw['IFD0'] ?? []);
            $this->assertArrayNotHasKey('Software', $photo->exif_raw['IFD0'] ?? []);
            $this->assertArrayNotHasKey('GPS_IFD_Pointer', $photo->exif_raw['IFD0'] ?? []);
            $this->assertEquals('X-T5', $photo->exif_raw['IFD0']['Model'] ?? null);

            $publicRes = $this->get('/photography/privacy-verified');
            $publicRes->assertOk();
            $publicRes->assertInertia(fn ($page) => $page
                ->component('Photography/Show')
                ->has('photographs', 1)
                ->missing('photographs.0.exif_raw')
            );
        } finally {
            @unlink($tmpPath);
        }
    }

    public function test_binary_metadata_stripper_cleans_jpeg_png_and_webp_chunks(): void
    {
        $service = app(ImageMetadataService::class);

        // 1. JPEG
        $dirtyJpeg = $this->createJpegWithRealExifAndGps(320, 240);
        $cleanJpeg = $service->stripPrivateMetadataFromBinary($dirtyJpeg, 'jpeg');
        $tmpJpeg = tempnam(sys_get_temp_dir(), 'clean_jpg_').'.jpg';
        file_put_contents($tmpJpeg, $cleanJpeg);
        try {
            $this->assertFalse($service->hasPrivateImageMetadata($tmpJpeg));
            $this->assertStringNotContainsString('Private Photographer Name', $cleanJpeg);
            $this->assertStringNotContainsString('Secret Home Address Comment', $cleanJpeg);
            [$w, $h] = getimagesize($tmpJpeg);
            $this->assertEquals(320, $w);
            $this->assertEquals(240, $h);
        } finally {
            @unlink($tmpJpeg);
        }

        // 2. PNG
        $gd = imagecreatetruecolor(200, 150);
        ob_start();
        imagepng($gd);
        $basePng = ob_get_clean();
        imagedestroy($gd);

        $textData = "Author\x00Private Owner GPS 23.16N 89.21E";
        $textChunk = pack('N', strlen($textData)).'tEXt'.$textData.pack('N', crc32('tEXt'.$textData));
        $exifPayload = "MM\x00\x2A\x00\x00\x00\x08";
        $exifChunk = pack('N', strlen($exifPayload)).'eXIf'.$exifPayload.pack('N', crc32('eXIf'.$exifPayload));
        $dirtyPng = substr($basePng, 0, -12).$textChunk.$exifChunk.substr($basePng, -12);
        $cleanPng = $service->stripPrivateMetadataFromBinary($dirtyPng, 'png');

        $tmpPng = tempnam(sys_get_temp_dir(), 'clean_png_').'.png';
        file_put_contents($tmpPng, $cleanPng);
        try {
            $this->assertFalse($service->hasPrivateImageMetadata($tmpPng));
            $this->assertStringNotContainsString('Private Owner GPS', $cleanPng);
            [$w, $h] = getimagesize($tmpPng);
            $this->assertEquals(200, $w);
            $this->assertEquals(150, $h);
        } finally {
            @unlink($tmpPng);
        }

        // 3. WebP
        if (function_exists('imagewebp')) {
            $gd = imagecreatetruecolor(200, 150);
            ob_start();
            imagewebp($gd, null, 80);
            $baseWebp = ob_get_clean();
            imagedestroy($gd);

            $xmpBody = '<x:xmpmeta>GPSLatitude=23.16</x:xmpmeta>';
            $xmpChunk = 'XMP '.pack('V', strlen($xmpBody)).$xmpBody.(strlen($xmpBody) % 2 ? "\x00" : '');
            $exifBody = "Exif\x00\x00GPSPrivate";
            $webpExifChunk = 'EXIF'.pack('V', strlen($exifBody)).$exifBody.(strlen($exifBody) % 2 ? "\x00" : '');

            $bodyChunks = substr($baseWebp, 12).$webpExifChunk.$xmpChunk;
            $dirtyWebp = 'RIFF'.pack('V', 4 + strlen($bodyChunks)).'WEBP'.$bodyChunks;
            $cleanWebp = $service->stripPrivateMetadataFromBinary($dirtyWebp, 'webp');

            $tmpWebp = tempnam(sys_get_temp_dir(), 'clean_webp_').'.webp';
            file_put_contents($tmpWebp, $cleanWebp);
            try {
                $this->assertFalse($service->hasPrivateImageMetadata($tmpWebp));
                $this->assertStringNotContainsString('GPSLatitude=23.16', $cleanWebp);
                $this->assertStringNotContainsString('GPSPrivate', $cleanWebp);
                [$w, $h] = getimagesize($tmpWebp);
                $this->assertEquals(200, $w);
                $this->assertEquals(150, $h);
            } finally {
                @unlink($tmpWebp);
            }
        }
    }

    public function test_relevant_photographic_metadata_is_preserved_separately_in_database(): void
    {
        Storage::fake('public');

        PhotoCollection::create([
            'title' => 'Optical Archive',
            'slug' => 'optical-archive',
            'is_published' => true,
        ]);

        $jpegBinary = $this->createJpegWithFullOpticalExifAndGps(1600, 1067);
        $tmpPath = tempnam(sys_get_temp_dir(), 'optical_exif_').'.jpg';
        file_put_contents($tmpPath, $jpegBinary);

        try {
            $uploadedFile = new UploadedFile($tmpPath, 'street-optics.jpg', 'image/jpeg', null, true);

            $this->actingAs($this->admin)->post('/admin/media/upload', [
                'files' => [$uploadedFile],
                'collection_slug' => 'optical-archive',
                'is_published' => true,
            ])->assertRedirect();

            $photo = Photograph::with('metadata')->latest('id')->firstOrFail();

            $this->assertNotNull($photo->metadata);
            $this->assertDatabaseHas('photograph_metadata', [
                'photograph_id' => $photo->id,
                'camera_make' => 'Fujifilm',
                'camera_model' => 'X-T5',
                'lens_model' => 'XF35mmF1.4 R',
                'focal_length' => '35mm',
                'focal_length_35mm' => '53mm',
                'aperture' => 'f/2',
                'shutter_speed' => '1/500s',
                'iso' => '160',
                'metering_mode' => 'Pattern',
                'white_balance' => 'Manual',
                'color_space' => 'sRGB',
                'flash' => 'Did not fire',
                'width' => 1600,
                'height' => 1067,
                'orientation' => 'Landscape',
            ]);
            $this->assertEquals('2025-11-14 18:30:00', $photo->metadata->captured_at?->format('Y-m-d H:i:s'));

            $this->assertIsArray($photo->metadata->technical_exif);
            $this->assertArrayNotHasKey('GPS', $photo->metadata->technical_exif);
            $this->assertArrayNotHasKey('Artist', $photo->metadata->technical_exif['IFD0'] ?? []);

            $publicRes = $this->get('/photography/optical-archive');
            $publicRes->assertOk();
            $publicRes->assertInertia(fn ($page) => $page
                ->component('Photography/Show')
                ->where('photographs.0.metadata.lens_model', 'XF35mmF1.4 R')
                ->where('photographs.0.metadata.focal_length_35mm', '53mm')
                ->where('photographs.0.metadata.metering_mode', 'Pattern')
                ->where('photographs.0.metadata.color_space', 'sRGB')
                ->missing('photographs.0.metadata.technical_exif')
                ->missing('photographs.0.exif_raw')
            );

            $this->actingAs($this->admin)->put("/admin/media/{$photo->id}", [
                'title' => 'Updated Optical Plate',
                'camera' => 'Leica M11',
                'lens' => 'Summilux-M 35mm f/1.4',
                'focal_length' => '35mm',
                'aperture' => 'f/1.4',
                'shutter_speed' => '1/1000s',
                'iso' => '64',
            ])->assertRedirect();

            $this->assertDatabaseHas('photograph_metadata', [
                'photograph_id' => $photo->id,
                'camera_model' => 'Leica M11',
                'lens_model' => 'Summilux-M 35mm f/1.4',
                'aperture' => 'f/1.4',
                'shutter_speed' => '1/1000s',
                'iso' => '64',
            ]);

            $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}")->assertRedirect();
            $this->assertDatabaseMissing('photograph_metadata', ['photograph_id' => $photo->id]);
        } finally {
            @unlink($tmpPath);
        }
    }

    public function test_private_server_filesystem_paths_are_never_exposed_or_accepted(): void
    {
        Storage::fake('public');

        $collection = PhotoCollection::create([
            'title' => 'Path Hardening Series',
            'slug' => 'path-hardening',
            'is_published' => true,
        ]);

        $file = UploadedFile::fake()->image('safe-plate.jpg', 1200, 800);
        $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$file],
            'collection_slug' => 'path-hardening',
            'is_published' => true,
        ])->assertRedirect();

        $uploaded = Photograph::with('metadata')->latest('id')->firstOrFail();
        $this->assertArrayNotHasKey('FILE', $uploaded->exif_raw ?? []);

        $serverRoots = [
            base_path(),
            str_replace('\\', '/', base_path()),
            storage_path(),
            str_replace('\\', '/', storage_path()),
            public_path(),
            str_replace('\\', '/', public_path()),
            'storage/app',
        ];

        $adminHtml = $this->actingAs($this->admin)->get('/admin/media')->assertOk()->getContent();
        $publicHtml = $this->get('/photography/path-hardening')->assertOk()->getContent();

        foreach ($serverRoots as $leakPattern) {
            $this->assertStringNotContainsString($leakPattern, $adminHtml);
            $this->assertStringNotContainsString($leakPattern, $publicHtml);
        }

        $corrupted = Photograph::create([
            'collection_id' => $collection->id,
            'collection_slug' => $collection->slug,
            'title' => 'Corrupted Server Path Row',
            'src' => 'D:\\Herd\\sajnush-portfolio-web\\storage\\app\\private\\secret.jpg',
            'original_filename' => 'C:\\Users\\admin\\Desktop\\private\\shot.jpg',
            'variants' => [
                'thumbnail' => '/var/www/html/storage/app/public/media/thumbnails/leak.webp',
                'medium' => '/storage/media/optimized/safe-medium.webp',
            ],
            'is_published' => true,
        ]);

        $this->assertNull($corrupted->src);
        $this->assertEquals('shot.jpg', $corrupted->original_filename);
        $this->assertEquals(['medium' => '/storage/media/optimized/safe-medium.webp'], $corrupted->variants);
        $this->assertEquals('/storage/media/optimized/safe-medium.webp', $corrupted->optimized_url);

        $service = app(ImageMetadataService::class);
        $this->assertNull($service->resolveAbsolutePath('/storage/../../.env'));
        $this->assertNull($service->resolveAbsolutePath('/images/../../.env'));
        $this->assertNull($service->resolveAbsolutePath(base_path('.env')));
        $this->assertNull($service->resolveAbsolutePath('file:///etc/passwd'));

        $this->actingAs($this->admin)->put("/admin/media/{$uploaded->id}", [
            'title' => 'Attempted Path Leak',
            'src' => '/var/www/html/storage/app/private/secret.jpg',
        ])->assertSessionHasErrors('src');

        $this->actingAs($this->admin)->put("/admin/media/{$uploaded->id}", [
            'title' => 'Attempted Traversal',
            'src' => '/storage/../../.env',
        ])->assertSessionHasErrors('src');
    }

    public function test_executable_script_double_extension_and_polyglot_uploads_are_blocked(): void
    {
        Storage::fake('public');

        $phpTagOpen = '<'.'?php';
        $phpTagClose = '?'.'>';

        // 1. Direct PHP script file
        $phpScript = UploadedFile::fake()->createWithContent('probe.php', "{$phpTagOpen} echo 'blocked'; {$phpTagClose}");
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$phpScript]])
            ->assertSessionHasErrors('files.0');

        // 2. Binary executable header (.exe)
        $binHeader = 'M'.'Z'."\x90\x00\x03\x00\x00\x00";
        $exeFile = UploadedFile::fake()->createWithContent('binary.exe', $binHeader);
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$exeFile]])
            ->assertSessionHasErrors('files.0');

        // 3. Unix shell script (.sh)
        $shFile = UploadedFile::fake()->createWithContent('script.sh', "#!/bin/sh\necho blocked\n");
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$shFile]])
            ->assertSessionHasErrors('files.0');

        // 4. SVG with embedded script tag
        $svgScript = UploadedFile::fake()->createWithContent('graphic.svg', '<svg xmlns="http://www.w3.org/2000/svg"><'.'script>void(0)</'.'script></svg>');
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$svgScript]])
            ->assertSessionHasErrors('files.0');

        // 5. Server config upload (.htaccess)
        $htaccess = UploadedFile::fake()->createWithContent('.htaccess', "Options +Indexes\n");
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$htaccess]])
            ->assertSessionHasErrors('files.0');

        // 6. Double-extension attack (valid JPEG bytes named handler.php.jpg)
        $doubleExt = UploadedFile::fake()->image('handler.php.jpg', 400, 300);
        $this->actingAs($this->admin)
            ->post('/admin/media/upload', ['files' => [$doubleExt]])
            ->assertSessionHasErrors('files.0');

        // 7. Polyglot JPEG carrying embedded PHP open tag in COM segment
        $gd = imagecreatetruecolor(400, 300);
        ob_start();
        imagejpeg($gd, null, 85);
        $validJpeg = ob_get_clean();
        imagedestroy($gd);

        $polyComment = "{$phpTagOpen} echo 'polyglot'; {$phpTagClose}";
        $comSeg = "\xFF\xFE".pack('n', strlen($polyComment) + 2).$polyComment;
        $polyglotBytes = "\xFF\xD8".$comSeg.substr($validJpeg, 2);

        $tmpPoly = tempnam(sys_get_temp_dir(), 'poly_').'.jpg';
        file_put_contents($tmpPoly, $polyglotBytes);

        // 8. Spoofed .php filename carrying valid JPEG bytes (checked at HTTP + Service layers)
        $tmpSpoof = tempnam(sys_get_temp_dir(), 'spoof_').'.php';
        file_put_contents($tmpSpoof, $validJpeg);

        try {
            $polyUpload = new UploadedFile($tmpPoly, 'innocent.jpg', 'image/jpeg', null, true);
            $this->actingAs($this->admin)
                ->post('/admin/media/upload', ['files' => [$polyUpload]])
                ->assertSessionHasErrors('files.0');

            $spoofUpload = new UploadedFile($tmpSpoof, 'disguised.php', 'image/jpeg', null, true);
            $this->actingAs($this->admin)
                ->post('/admin/media/upload', ['files' => [$spoofUpload]])
                ->assertSessionHasErrors('files.0');

            // Service-layer defense-in-depth rejects unsafe files even if called directly
            $service = app(ImageMetadataService::class);
            $this->expectException(\InvalidArgumentException::class);
            $service->storeUploadedFile($spoofUpload);
        } finally {
            @unlink($tmpPoly);
            @unlink($tmpSpoof);
            $this->assertEmpty(Storage::disk('public')->allFiles());
        }
    }

    public function test_directory_traversal_is_blocked_across_http_uploads_inputs_and_deletion(): void
    {
        Storage::fake('public');

        // 1. HTTP middleware blocks raw, URL-encoded, double-encoded, and backslash traversal URIs
        $this->get('/photography/..%2f..%2f.env')->assertStatus(400);
        $this->get('/photography/%2e%2e/%2e%2e/.env')->assertStatus(400);
        $this->get('/photography/%252e%252e/%252e%252e/.env')->assertStatus(400);
        $this->get('/projects/..%5c..%5c.env')->assertStatus(400);

        // 2. Encoded & double-encoded traversal rejected by ImageMetadataService::isSafePublicUrl & resolveAbsolutePath
        $service = app(ImageMetadataService::class);
        $traversalPayloads = [
            '/storage/../../.env',
            '/storage/%2e%2e/%2e%2e/.env',
            '/storage/%252e%252e/%252e%252e/.env',
            '/images/uploads/..%2f..%2f.env',
            '/images/uploads/..\\..\\composer.json',
            '/images/uploads/file.jpg%00.png',
        ];

        foreach ($traversalPayloads as $payload) {
            $this->assertFalse(ImageMetadataService::isSafePublicUrl($payload), "Payload [{$payload}] must be rejected.");
            $this->assertNull($service->resolveAbsolutePath($payload), "Payload [{$payload}] must not resolve.");
        }

        // 3. Uploaded filename containing traversal segments (../ or ..\) is rejected
        $gd = imagecreatetruecolor(300, 200);
        ob_start();
        imagejpeg($gd, null, 85);
        $validJpeg = ob_get_clean();
        imagedestroy($gd);

        $tmpFile = tempnam(sys_get_temp_dir(), 'trav_').'.jpg';
        file_put_contents($tmpFile, $validJpeg);

        try {
            $dotDotUpload = new UploadedFile($tmpFile, '..escape.jpg', 'image/jpeg', null, true);
            $this->actingAs($this->admin)
                ->post('/admin/media/upload', ['files' => [$dotDotUpload]])
                ->assertSessionHasErrors('files.0');

            $encodedUpload = new UploadedFile($tmpFile, '%2e%2e%2fescape.jpg', 'image/jpeg', null, true);
            $this->actingAs($this->admin)
                ->post('/admin/media/upload', ['files' => [$encodedUpload]])
                ->assertSessionHasErrors('files.0');

            $backslashEncodedUpload = new UploadedFile($tmpFile, '%2e%2e%5cescape.jpg', 'image/jpeg', null, true);
            $this->actingAs($this->admin)
                ->post('/admin/media/upload', ['files' => [$backslashEncodedUpload]])
                ->assertSessionHasErrors('files.0');
        } finally {
            @unlink($tmpFile);
        }

        // 4. FormRequests reject traversal paths on collection cover_image & project image fields
        $this->actingAs($this->admin)->post('/admin/collections', [
            'title' => 'Traversal Collection',
            'cover_image' => '/images/uploads/../../../.env',
        ])->assertSessionHasErrors('cover_image');

        $this->actingAs($this->admin)->post('/admin/projects', [
            'title' => 'Traversal Project',
            'category' => 'Engineering',
            'description' => 'Test',
            'image' => '/images/uploads/%2e%2e/%2e%2e/.env',
        ])->assertSessionHasErrors('image');

        // 5. Deleting a project or photograph with a traversal path cannot delete files outside managed roots
        $sentinelFile = base_path('.env');
        $sentinelExisted = file_exists($sentinelFile);

        $maliciousProject = Project::create([
            'title' => 'Legacy Traversal Row',
            'slug' => 'legacy-traversal-row',
            'category' => 'Engineering',
            'description' => 'Test',
            'image' => '/images/uploads/../../../.env',
            'is_published' => false,
        ]);

        $this->actingAs($this->admin)->delete("/admin/projects/{$maliciousProject->id}")->assertRedirect();

        if ($sentinelExisted) {
            $this->assertFileExists($sentinelFile);
        }
    }

    public function test_deleting_collection_preserves_photographs_metadata_and_files_used_by_other_published_content(): void
    {
        Storage::fake('public');

        $doomedCollection = PhotoCollection::create([
            'title' => 'Temporary Exhibition',
            'slug' => 'temp-exhibition',
            'is_published' => true,
        ]);

        $otherPublishedCollection = PhotoCollection::create([
            'title' => 'Permanent Archive',
            'slug' => 'permanent-archive',
            'is_published' => true,
        ]);

        // Upload a real image into the doomed collection (creates original, thumbnail, medium, large + photograph_metadata)
        $file = UploadedFile::fake()->image('shared-master.jpg', 2000, 1333);
        $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$file],
            'collection_slug' => 'temp-exhibition',
            'is_published' => true,
            'is_featured' => true,
        ])->assertRedirect();

        $sharedPhoto = Photograph::with('metadata')->latest('id')->firstOrFail();
        $sharedSrc = $sharedPhoto->src;
        $sharedVariants = $sharedPhoto->variants;

        // Also create a slug-only linked photograph (collection_id = null, collection_slug = temp-exhibition)
        $slugOnlyPhoto = Photograph::create([
            'collection_id' => null,
            'collection_slug' => 'temp-exhibition',
            'title' => 'Slug Linked Service Plate',
            'src' => '/images/photography/service-plate.jpg',
            'is_published' => true,
        ]);

        // Reference the photographs across multiple other published entities
        $otherPublishedCollection->update(['cover_image' => $sharedSrc]);

        $project = Project::create([
            'title' => 'Published Architecture Case Study',
            'slug' => 'published-arch-case',
            'category' => 'Engineering',
            'description' => 'Case study using shared photograph',
            'image' => $sharedSrc,
            'is_published' => true,
        ]);

        ProjectImage::create([
            'project_id' => $project->id,
            'image_path' => $sharedSrc,
            'caption' => 'Hero plate',
            'sort_order' => 1,
        ]);

        $profile = PortfolioProfile::create([
            'full_name' => 'Sajnush',
            'portrait_image' => $sharedSrc,
        ]);

        $service = Service::create([
            'title' => 'Documentary Commissions',
            'description' => 'Editorial commissions',
            'image' => $slugOnlyPhoto->src,
            'is_active' => true,
        ]);

        // Verify cross-reference counter reported to Admin Collections view
        $this->assertEquals(2, $doomedCollection->countPhotographsUsedInOtherPublishedContent());

        // Delete the collection via admin endpoint
        $response = $this->actingAs($this->admin)->delete("/admin/collections/{$doomedCollection->id}");
        $response->assertRedirect();
        $response->assertSessionHas('success');

        // 1. Collection itself is deleted
        $this->assertDatabaseMissing('photo_collections', ['id' => $doomedCollection->id]);

        // 2. Both photographs and their separated metadata remain intact and published (detached to Uncategorized)
        $this->assertDatabaseHas('photographs', [
            'id' => $sharedPhoto->id,
            'collection_id' => null,
            'collection_slug' => null,
            'is_published' => 1,
            'is_featured' => 1,
        ]);
        $this->assertDatabaseHas('photograph_metadata', [
            'photograph_id' => $sharedPhoto->id,
        ]);
        $this->assertDatabaseHas('photographs', [
            'id' => $slugOnlyPhoto->id,
            'collection_id' => null,
            'collection_slug' => null,
            'is_published' => 1,
        ]);

        // 3. Physical original, thumbnail, and optimized copies on disk are completely untouched
        Storage::disk('public')->assertExists(substr($sharedSrc, strlen('/storage/')));
        foreach ($sharedVariants as $variantUrl) {
            Storage::disk('public')->assertExists(substr($variantUrl, strlen('/storage/')));
        }

        // 4. All other published content references remain intact and public pages still render cleanly
        $this->assertEquals($sharedSrc, $otherPublishedCollection->fresh()->cover_image);
        $this->assertEquals($sharedSrc, $project->fresh()->image);
        $this->assertEquals($sharedSrc, $profile->fresh()->portrait_image);
        $this->assertEquals($slugOnlyPhoto->src, $service->fresh()->image);

        $this->get('/projects/published-arch-case')->assertOk();
        $this->get('/photography')->assertOk();

        // 5. Direct Eloquent model deletion also detaches photographs cleanly without deleting them
        $directCol = PhotoCollection::create([
            'title' => 'Direct Delete Test',
            'slug' => 'direct-delete-test',
            'is_published' => true,
        ]);
        $directPhoto = Photograph::create([
            'collection_id' => $directCol->id,
            'collection_slug' => $directCol->slug,
            'title' => 'Direct Hook Preserved Photo',
            'src' => '/images/photography/direct-preserved.jpg',
            'is_published' => true,
        ]);

        $directCol->delete();

        $this->assertDatabaseMissing('photo_collections', ['id' => $directCol->id]);
        $this->assertDatabaseHas('photographs', [
            'id' => $directPhoto->id,
            'collection_id' => null,
            'collection_slug' => null,
            'is_published' => 1,
        ]);
    }

    public function test_media_library_scales_reliably_on_large_collections_without_n_plus_one_queries(): void
    {
        $colA = PhotoCollection::create([
            'title' => 'Large Documentary Series',
            'slug' => 'large-doc',
            'cover_image' => '/images/photography/large/plate-001.jpg',
            'is_published' => true,
        ]);

        $colB = PhotoCollection::create([
            'title' => 'Large Architecture Series',
            'slug' => 'large-arch',
            'is_published' => true,
        ]);

        // Bulk-insert 150 photographs across two collections + uncategorized
        $now = now();
        $rows = [];
        for ($i = 1; $i <= 150; $i++) {
            $isColA = $i <= 100;
            $isColB = $i > 100 && $i <= 140;
            $isLandscape = ($i % 3) !== 0;

            $rows[] = [
                'collection_id' => $isColA ? $colA->id : ($isColB ? $colB->id : null),
                'collection_slug' => $isColA ? $colA->slug : ($isColB ? $colB->slug : null),
                'title' => sprintf('Archive Plate %03d', $i),
                'src' => sprintf('/images/photography/large/plate-%03d.jpg', $i),
                'width' => $isLandscape ? 4000 : 2667,
                'height' => $isLandscape ? 2667 : 4000,
                'file_size' => 1_048_576, // 1 MB each
                'is_published' => $i <= 130 ? 1 : 0,
                'is_featured' => $i <= 12 ? 1 : 0,
                'sort_order' => $i,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }
        DB::table('photographs')->insert($rows);

        // 1. Measure SQL query count on a dense 60-item Admin Media Library page (must be O(1), no 4xN N+1)
        DB::flushQueryLog();
        DB::enableQueryLog();

        $res = $this->actingAs($this->admin)->get('/admin/media?per_page=60');
        $adminQueries = count(DB::getQueryLog());
        DB::disableQueryLog();

        $res->assertOk();
        $res->assertInertia(fn ($page) => $page
            ->component('Admin/MediaLibrary')
            ->has('media.data', 60)
            ->where('media.total', 150)
            ->where('media.last_page', 3)
            ->where('stats.total_count', 150)
            ->where('stats.published_count', 130)
            ->where('stats.draft_count', 20)
            ->where('stats.featured_count', 12)
            ->where('stats.uncategorized_count', 10)
            ->where('stats.landscape_count', 100)
            ->where('stats.portrait_count', 50)
            ->where('filters.per_page', 60)
        );

        // With SQL aggregate stats + batch preloaded usage_references, 60 items takes <= 18 queries total (vs 250+ before)
        $this->assertLessThanOrEqual(
            18,
            $adminQueries,
            "Admin Media Library executed {$adminQueries} queries for 60 items; expected O(1) batched queries (<= 18)."
        );

        // 2. Oversized per_page request is safely clamped to 96
        $clampedRes = $this->actingAs($this->admin)->get('/admin/media?per_page=9999');
        $clampedRes->assertOk();
        $clampedRes->assertInertia(fn ($page) => $page
            ->has('media.data', 96)
            ->where('filters.per_page', 96)
        );

        // 3. Page 2 + collection filter works accurately
        $page2Res = $this->actingAs($this->admin)->get('/admin/media?collection=large-doc&per_page=60&page=2');
        $page2Res->assertOk();
        $page2Res->assertInertia(fn ($page) => $page
            ->has('media.data', 40)
            ->where('media.total', 100)
        );

        // 4. Public gallery with 100 photos also avoids N+1 usage_references queries
        DB::flushQueryLog();
        DB::enableQueryLog();

        $publicRes = $this->get('/photography/large-doc');
        $publicQueries = count(DB::getQueryLog());
        DB::disableQueryLog();

        $publicRes->assertOk();
        $publicRes->assertInertia(fn ($page) => $page
            ->component('Photography/Show')
            ->has('photographs', 100)
        );
        $this->assertLessThanOrEqual(
            10,
            $publicQueries,
            "Public collection page executed {$publicQueries} queries for 100 photos; expected <= 10."
        );
    }

    private function createJpegWithRealExifAndGps(int $width, int $height): string
    {
        $gd = imagecreatetruecolor($width, $height);
        ob_start();
        imagejpeg($gd, null, 85);
        $baseJpeg = ob_get_clean();
        imagedestroy($gd);

        $make = "Fujifilm\x00";
        $model = "X-T5\x00";
        $software = "PrivateEditor 9.0\x00";
        $artist = "Private Photographer Name\x00";

        $offMake = 74;
        $offModel = $offMake + strlen($make);
        $offSoftware = $offModel + strlen($model);
        $offArtist = $offSoftware + strlen($software);
        $offGpsIfd = $offArtist + strlen($artist);

        $offGpsLatVal = $offGpsIfd + 30;
        $gpsLatRationals = pack('VVVVVV', 23, 1, 10, 1, 0, 1);

        $ifd0 = pack('v', 5)
            .pack('vvVV', 0x010F, 2, strlen($make), $offMake)
            .pack('vvVV', 0x0110, 2, strlen($model), $offModel)
            .pack('vvVV', 0x0131, 2, strlen($software), $offSoftware)
            .pack('vvVV', 0x013B, 2, strlen($artist), $offArtist)
            .pack('vvVV', 0x8825, 4, 1, $offGpsIfd)
            .pack('V', 0);

        $gpsIfd = pack('v', 2)
            .pack('vvV', 0x0001, 2, 2)."N\x00\x00\x00"
            .pack('vvVV', 0x0002, 5, 3, $offGpsLatVal)
            .pack('V', 0);

        $tiff = 'II'.pack('vV', 42, 8)
            .$ifd0
            .$make.$model.$software.$artist
            .$gpsIfd
            .$gpsLatRationals;

        $app1Payload = "Exif\x00\x00".$tiff;
        $app1Segment = "\xFF\xE1".pack('n', strlen($app1Payload) + 2).$app1Payload;

        $comment = 'Secret Home Address Comment';
        $comSegment = "\xFF\xFE".pack('n', strlen($comment) + 2).$comment;

        return "\xFF\xD8".$app1Segment.$comSegment.substr($baseJpeg, 2);
    }

    private function createJpegWithFullOpticalExifAndGps(int $width, int $height): string
    {
        $gd = imagecreatetruecolor($width, $height);
        ob_start();
        imagejpeg($gd, null, 85);
        $baseJpeg = ob_get_clean();
        imagedestroy($gd);

        $make = "Fujifilm\x00";
        $model = "X-T5\x00";
        $artist = "Hidden Owner\x00";
        $dateTimeOrig = "2025:11:14 18:30:00\x00";
        $lensModel = "XF35mmF1.4 R\x00";

        $offMake = 74;
        $offModel = $offMake + strlen($make);
        $offArtist = $offModel + strlen($model);
        $offExifIfd = $offArtist + strlen($artist);

        $offExifData = $offExifIfd + 138;
        $offExposureTime = $offExifData;
        $offFNumber = $offExposureTime + 8;
        $offDateTimeOrig = $offFNumber + 8;
        $offFocalLength = $offDateTimeOrig + strlen($dateTimeOrig);
        $offLensModel = $offFocalLength + 8;
        $offGpsIfd = $offLensModel + strlen($lensModel);

        $ifd0 = pack('v', 5)
            .pack('vvVV', 0x010F, 2, strlen($make), $offMake)
            .pack('vvVV', 0x0110, 2, strlen($model), $offModel)
            .pack('vvVV', 0x013B, 2, strlen($artist), $offArtist)
            .pack('vvVV', 0x8769, 4, 1, $offExifIfd)
            .pack('vvVV', 0x8825, 4, 1, $offGpsIfd)
            .pack('V', 0);

        $exifIfd = pack('v', 11)
            .pack('vvVV', 0x829A, 5, 1, $offExposureTime)
            .pack('vvVV', 0x829D, 5, 1, $offFNumber)
            .pack('vvV', 0x8827, 3, 1).pack('vv', 160, 0)
            .pack('vvVV', 0x9003, 2, strlen($dateTimeOrig), $offDateTimeOrig)
            .pack('vvV', 0x9207, 3, 1).pack('vv', 5, 0)
            .pack('vvV', 0x9209, 3, 1).pack('vv', 0, 0)
            .pack('vvVV', 0x920A, 5, 1, $offFocalLength)
            .pack('vvV', 0xA001, 3, 1).pack('vv', 1, 0)
            .pack('vvV', 0xA403, 3, 1).pack('vv', 1, 0)
            .pack('vvV', 0xA405, 3, 1).pack('vv', 53, 0)
            .pack('vvVV', 0xA434, 2, strlen($lensModel), $offLensModel)
            .pack('V', 0);

        $exifData = pack('VV', 1, 500)
            .pack('VV', 20, 10)
            .$dateTimeOrig
            .pack('VV', 350, 10)
            .$lensModel;

        $gpsIfd = pack('v', 1)
            .pack('vvV', 0x0001, 2, 2)."N\x00\x00\x00"
            .pack('V', 0);

        $tiff = 'II'.pack('vV', 42, 8)
            .$ifd0
            .$make.$model.$artist
            .$exifIfd
            .$exifData
            .$gpsIfd;

        $app1Payload = "Exif\x00\x00".$tiff;
        $app1Segment = "\xFF\xE1".pack('n', strlen($app1Payload) + 2).$app1Payload;

        return "\xFF\xD8".$app1Segment.substr($baseJpeg, 2);
    }
}
