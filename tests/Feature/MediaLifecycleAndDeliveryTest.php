<?php

namespace Tests\Feature;

use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Testimonial;
use App\Models\User;
use App\Services\ImageMetadataService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaLifecycleAndDeliveryTest extends TestCase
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

    public function test_multi_format_uploads_generate_separated_originals_thumbnails_optimized_copies_and_metadata(): void
    {
        Storage::fake('public');

        PhotoCollection::create([
            'title' => 'Multi-Format Master Archive',
            'slug' => 'multi-format',
            'is_published' => true,
        ]);

        $tmpFiles = [];
        $uploads = [];

        // 1. JPEG (2000x1333)
        $uploads[] = UploadedFile::fake()->image('study-jpeg.jpg', 2000, 1333);

        // 2. PNG with alpha channel (1800x1200)
        $pngGd = imagecreatetruecolor(1800, 1200);
        imagealphablending($pngGd, false);
        imagesavealpha($pngGd, true);
        $alphaBg = imagecolorallocatealpha($pngGd, 12, 14, 18, 60);
        imagefill($pngGd, 0, 0, $alphaBg);
        $tmpPng = tempnam(sys_get_temp_dir(), 'e2e_png_').'.png';
        imagepng($pngGd, $tmpPng);
        imagedestroy($pngGd);
        $tmpFiles[] = $tmpPng;
        $uploads[] = new UploadedFile($tmpPng, 'study-alpha.png', 'image/png', null, true);

        // 3. WebP (1600x1066)
        if (function_exists('imagewebp')) {
            $webpGd = imagecreatetruecolor(1600, 1066);
            $tmpWebp = tempnam(sys_get_temp_dir(), 'e2e_webp_').'.webp';
            imagewebp($webpGd, $tmpWebp, 85);
            imagedestroy($webpGd);
            $tmpFiles[] = $tmpWebp;
            $uploads[] = new UploadedFile($tmpWebp, 'study-modern.webp', 'image/webp', null, true);
        }

        // 4. AVIF (1200x800) where supported by GD
        if (function_exists('imageavif')) {
            $avifGd = imagecreatetruecolor(1200, 800);
            $tmpAvif = tempnam(sys_get_temp_dir(), 'e2e_avif_').'.avif';
            if (@imageavif($avifGd, $tmpAvif, 80) && filesize($tmpAvif) > 12) {
                $tmpFiles[] = $tmpAvif;
                $uploads[] = new UploadedFile($tmpAvif, 'study-nextgen.avif', 'image/avif', null, true);
            } else {
                @unlink($tmpAvif);
            }
            imagedestroy($avifGd);
        }

        try {
            // Guest and non-admin cannot upload
            $this->post('/admin/media/upload', ['files' => [$uploads[0]]])->assertRedirect('/admin/login');
            $this->actingAs($this->regularUser)->post('/admin/media/upload', ['files' => [$uploads[0]]])->assertStatus(403);

            // Admin batch upload succeeds for all supported formats
            $response = $this->actingAs($this->admin)->post('/admin/media/upload', [
                'files' => $uploads,
                'collection_slug' => 'multi-format',
                'category' => 'Documentary',
                'location' => 'Harbin',
                'tags' => 'archival, responsive, multi-format',
                'is_published' => true,
                'is_featured' => false,
            ]);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            $photos = Photograph::with('metadata')->where('collection_slug', 'multi-format')->get();
            $this->assertCount(count($uploads), $photos);

            $service = app(ImageMetadataService::class);

            foreach ($photos as $photo) {
                // Original preserved in media/originals/ with random 32-hex name
                $this->assertMatchesRegularExpression('#^/storage/media/originals/[a-f0-9]{32}\.(jpg|png|webp|avif)$#', $photo->src);
                $origRel = substr($photo->src, strlen('/storage/'));
                Storage::disk('public')->assertExists($origRel);

                // Separate thumbnail & optimized display copies generated and metadata-clean
                $this->assertIsArray($photo->variants);
                $this->assertStringStartsWith('/storage/media/thumbnails/', $photo->variants['thumbnail']);
                $this->assertStringStartsWith('/storage/media/optimized/', $photo->variants['medium']);
                $this->assertStringStartsWith('/storage/media/optimized/', $photo->variants['large']);

                foreach ($photo->variants as $variantUrl) {
                    $variantRel = substr($variantUrl, strlen('/storage/'));
                    Storage::disk('public')->assertExists($variantRel);
                    $variantPath = Storage::disk('public')->path($variantRel);
                    $this->assertFalse($service->hasPrivateImageMetadata($variantPath));
                    $this->assertNotFalse(@getimagesize($variantPath));
                }

                // Separate photograph_metadata row populated
                $this->assertNotNull($photo->metadata);
                $this->assertEquals($photo->width, $photo->metadata->width);
                $this->assertEquals($photo->height, $photo->metadata->height);
                $this->assertEquals('Landscape', $photo->metadata->orientation);
                $this->assertNotEmpty($photo->metadata->color_palette);
            }
        } finally {
            foreach ($tmpFiles as $f) {
                @unlink($f);
            }
        }
    }

    public function test_image_replacement_updates_metadata_cascades_all_references_and_cleans_up_old_derivatives(): void
    {
        Storage::fake('public');

        $collection = PhotoCollection::create([
            'title' => 'Replacement Cascade Series',
            'slug' => 'replacement-cascade',
            'is_published' => true,
        ]);

        // 1. Initial JPEG upload
        $initialFile = UploadedFile::fake()->image('original-plate.jpg', 1400, 933);
        $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => [$initialFile],
            'collection_slug' => 'replacement-cascade',
            'is_published' => true,
        ])->assertRedirect();

        $photo = Photograph::with('metadata')->latest('id')->firstOrFail();
        $oldSrc = $photo->src;
        $oldVariants = $photo->variants;

        // Wire photograph as cover/image across all 4 relational entities
        $collection->update(['cover_image' => $oldSrc]);
        $project = Project::create([
            'title' => 'Case Study Cascade',
            'slug' => 'case-study-cascade',
            'category' => 'Engineering',
            'description' => 'Cascade verification project',
            'image' => $oldSrc,
            'is_published' => true,
        ]);
        $projectShot = ProjectImage::create([
            'project_id' => $project->id,
            'image_path' => $oldSrc,
            'caption' => 'Primary screen',
            'sort_order' => 1,
        ]);
        $profile = PortfolioProfile::create([
            'full_name' => 'Sajnush',
            'portrait_image' => $oldSrc,
        ]);

        // 2. Invalid replacement (undersized 40x40) is rejected and leaves existing files/refs untouched
        $tinyBad = UploadedFile::fake()->image('too-small.jpg', 40, 40);
        $this->actingAs($this->admin)
            ->post("/admin/media/{$photo->id}/replace", ['file' => $tinyBad])
            ->assertSessionHasErrors('file');

        $this->assertEquals($oldSrc, $photo->fresh()->src);
        Storage::disk('public')->assertExists(substr($oldSrc, strlen('/storage/')));

        // 3. Valid replacement with higher-resolution PNG (2400x1600)
        $replacementPng = UploadedFile::fake()->image('remastered-plate.png', 2400, 1600);
        $this->actingAs($this->admin)
            ->post("/admin/media/{$photo->id}/replace", ['file' => $replacementPng])
            ->assertRedirect()
            ->assertSessionHas('success');

        $photo->refresh();
        $photo->load('metadata');

        // Same ID, updated src & dimensions & PNG MIME type
        $this->assertNotEquals($oldSrc, $photo->src);
        $this->assertStringStartsWith('/storage/media/originals/', $photo->src);
        $this->assertStringEndsWith('.png', $photo->src);
        $this->assertEquals(2400, $photo->width);
        $this->assertEquals(1600, $photo->height);
        $this->assertEquals('image/png', $photo->mime_type);
        $this->assertEquals(2400, $photo->metadata->width);
        $this->assertEquals('image/png', $photo->metadata->mime_type);

        // Old original + all old derivatives cleaned up
        Storage::disk('public')->assertMissing(substr($oldSrc, strlen('/storage/')));
        foreach ($oldVariants as $oldVarUrl) {
            Storage::disk('public')->assertMissing(substr($oldVarUrl, strlen('/storage/')));
        }

        // New original + all new derivatives exist
        Storage::disk('public')->assertExists(substr($photo->src, strlen('/storage/')));
        foreach ($photo->variants as $newVarUrl) {
            Storage::disk('public')->assertExists(substr($newVarUrl, strlen('/storage/')));
        }

        // All 4 downstream references cascaded seamlessly
        $this->assertEquals($photo->src, $collection->fresh()->cover_image);
        $this->assertEquals($photo->src, $project->fresh()->image);
        $this->assertEquals($photo->src, $projectShot->fresh()->image_path);
        $this->assertEquals($photo->src, $profile->fresh()->portrait_image);
    }

    public function test_safe_single_and_bulk_deletion_protects_referenced_assets_and_purges_unreferenced_files(): void
    {
        Storage::fake('public');

        $col = PhotoCollection::create([
            'title' => 'Deletion Safety Series',
            'slug' => 'deletion-safety',
            'is_published' => true,
        ]);

        // Upload 4 real photographs
        $files = [
            UploadedFile::fake()->image('photo-a.jpg', 1200, 800),
            UploadedFile::fake()->image('photo-b.jpg', 1200, 800),
            UploadedFile::fake()->image('photo-c.jpg', 1200, 800),
            UploadedFile::fake()->image('photo-d.jpg', 1200, 800),
        ];
        $this->actingAs($this->admin)->post('/admin/media/upload', [
            'files' => $files,
            'collection_slug' => 'deletion-safety',
            'is_published' => true,
        ])->assertRedirect();

        [$photoA, $photoB, $photoC, $photoD] = Photograph::orderBy('id')->get()->all();

        // Protect A (collection cover) and B (project screenshot); leave C & D unreferenced
        $col->update(['cover_image' => $photoA->src]);
        $proj = Project::create([
            'title' => 'Shot Holder',
            'slug' => 'shot-holder',
            'category' => 'Design',
            'description' => 'Holds photo B',
            'is_published' => true,
        ]);
        ProjectImage::create([
            'project_id' => $proj->id,
            'image_path' => $photoB->src,
            'sort_order' => 1,
        ]);

        // 1. Single delete on protected photo A is blocked
        $this->actingAs($this->admin)
            ->delete("/admin/media/{$photoA->id}")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('photographs', ['id' => $photoA->id]);
        Storage::disk('public')->assertExists(substr($photoA->src, strlen('/storage/')));

        // 2. Bulk delete on [A, B, C] protects A & B while purging C + C's metadata + all C's physical files
        $cOrig = substr($photoC->src, strlen('/storage/'));
        $cVariants = array_map(fn ($u) => substr($u, strlen('/storage/')), $photoC->variants);

        $this->actingAs($this->admin)
            ->post('/admin/media/bulk-delete', ['ids' => [$photoA->id, $photoB->id, $photoC->id]])
            ->assertRedirect()
            ->assertSessionHas('warning');

        $this->assertDatabaseHas('photographs', ['id' => $photoA->id]);
        $this->assertDatabaseHas('photographs', ['id' => $photoB->id]);
        $this->assertDatabaseMissing('photographs', ['id' => $photoC->id]);
        $this->assertDatabaseMissing('photograph_metadata', ['photograph_id' => $photoC->id]);

        Storage::disk('public')->assertExists(substr($photoA->src, strlen('/storage/')));
        Storage::disk('public')->assertExists(substr($photoB->src, strlen('/storage/')));
        Storage::disk('public')->assertMissing($cOrig);
        foreach ($cVariants as $vRel) {
            Storage::disk('public')->assertMissing($vRel);
        }

        // 3. Single delete on unreferenced photo D purges DB row, metadata, and all physical files
        $dOrig = substr($photoD->src, strlen('/storage/'));
        $dVariants = array_map(fn ($u) => substr($u, strlen('/storage/')), $photoD->variants);

        $this->actingAs($this->admin)
            ->delete("/admin/media/{$photoD->id}")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('photographs', ['id' => $photoD->id]);
        $this->assertDatabaseMissing('photograph_metadata', ['photograph_id' => $photoD->id]);
        Storage::disk('public')->assertMissing($dOrig);
        foreach ($dVariants as $vRel) {
            Storage::disk('public')->assertMissing($vRel);
        }
    }

    public function test_public_image_delivery_through_real_storage_symlink_and_public_gallery_routes(): void
    {
        // Use the REAL public disk (not faked) to verify end-to-end delivery through public/storage symlink,
        // cleaning up all created physical files in finally.
        $this->assertTrue(
            is_dir(public_path('storage')),
            'public/storage symlink must be connected via php artisan storage:link.'
        );

        PhotoCollection::create([
            'title' => 'Public Delivery Monograph',
            'slug' => 'public-delivery-monograph',
            'is_published' => true,
        ]);

        $file = UploadedFile::fake()->image('public-delivery-plate.jpg', 1800, 1200);
        $photo = null;

        try {
            $this->actingAs($this->admin)->post('/admin/media/upload', [
                'files' => [$file],
                'collection_slug' => 'public-delivery-monograph',
                'location' => 'Jashore',
                'is_published' => true,
                'is_featured' => true,
            ])->assertRedirect();

            $photo = Photograph::with('metadata')->latest('id')->firstOrFail();
            $service = app(ImageMetadataService::class);

            // 1. Verify original, thumbnail, medium, and large files are physically reachable through public/storage/...
            $publicOriginalPath = public_path(ltrim($photo->src, '/'));
            $this->assertFileExists($publicOriginalPath);
            [$origW, $origH] = getimagesize($publicOriginalPath);
            $this->assertEquals(1800, $origW);
            $this->assertEquals(1200, $origH);

            $publicThumbPath = public_path(ltrim($photo->thumbnail_url, '/'));
            $publicMediumPath = public_path(ltrim($photo->variants['medium'], '/'));
            $publicLargePath = public_path(ltrim($photo->variants['large'], '/'));

            foreach ([$publicThumbPath => 400, $publicMediumPath => 800, $publicLargePath => 1600] as $diskFile => $expectedWidth) {
                $this->assertFileExists($diskFile);
                $this->assertFalse($service->hasPrivateImageMetadata($diskFile));
                [$w] = getimagesize($diskFile);
                $this->assertEquals($expectedWidth, $w);
            }

            // 2. Verify public Collection Show delivers thumbnail_url, optimized_url, srcset, and safe metadata without private leaks
            $showRes = $this->get('/photography/public-delivery-monograph');
            $showRes->assertOk();
            $showRes->assertInertia(fn ($page) => $page
                ->component('Photography/Show')
                ->has('photographs', 1)
                ->where('photographs.0.thumbnail_url', $photo->variants['thumbnail'])
                ->where('photographs.0.optimized_url', $photo->variants['large'])
                ->where('photographs.0.srcset', $photo->srcset)
                ->where('photographs.0.metadata.width', 1800)
                ->where('photographs.0.metadata.height', 1200)
                ->missing('photographs.0.exif_raw')
                ->missing('photographs.0.metadata.technical_exif')
            );
            $this->assertStringNotContainsString('storage/app', $showRes->getContent());

            // 3. Verify public Photography Archive Index & Home deliver the featured/collection photograph cleanly
            $this->get('/photography')
                ->assertOk()
                ->assertInertia(fn ($page) => $page
                    ->component('Photography/Index')
                    ->where('featuredPhotos.0.thumbnail_url', $photo->variants['thumbnail'])
                    ->where('featuredPhotos.0.optimized_url', $photo->variants['large'])
                    ->missing('featuredPhotos.0.exif_raw')
                );

            $this->get('/')
                ->assertOk()
                ->assertInertia(fn ($page) => $page
                    ->component('Home')
                    ->has('collections')
                );

            // 4. Delete through admin controller and verify real public/storage files are purged
            $this->actingAs($this->admin)->delete("/admin/media/{$photo->id}")->assertRedirect();
            $this->assertFileDoesNotExist($publicOriginalPath);
            $this->assertFileDoesNotExist($publicThumbPath);
            $this->assertFileDoesNotExist($publicMediumPath);
            $this->assertFileDoesNotExist($publicLargePath);
            $photo = null;
        } finally {
            if ($photo !== null) {
                app(ImageMetadataService::class)->deleteStoredAsset($photo->src, $photo->variants);
            }
        }
    }

    public function test_all_portfolio_image_upload_controllers_use_laravel_filesystem_abstraction(): void
    {
        Storage::fake('public');

        // 1. Collection cover upload
        $this->actingAs($this->admin)->post('/admin/collections', [
            'title' => 'Abstracted Collection',
            'cover_file' => UploadedFile::fake()->image('col-cover.jpg', 800, 600),
            'is_published' => true,
        ])->assertRedirect();

        $collection = PhotoCollection::where('title', 'Abstracted Collection')->firstOrFail();
        $this->assertStringStartsWith('/storage/media/originals/', $collection->cover_image);
        Storage::disk('public')->assertExists(substr($collection->cover_image, strlen('/storage/')));

        // 2. Project cover + screenshot uploads
        $this->actingAs($this->admin)->post('/admin/projects', [
            'title' => 'Abstracted Project',
            'category' => 'Engineering',
            'description' => 'Uses Laravel Storage disk',
            'image_file' => UploadedFile::fake()->image('proj-cover.png', 1000, 600),
            'screenshots' => [UploadedFile::fake()->image('proj-shot.jpg', 1000, 600)],
            'is_published' => true,
        ])->assertRedirect();

        $project = Project::with('images')->where('title', 'Abstracted Project')->firstOrFail();
        $this->assertStringStartsWith('/storage/media/originals/', $project->image);
        Storage::disk('public')->assertExists(substr($project->image, strlen('/storage/')));
        foreach ($project->images as $img) {
            $this->assertStringStartsWith('/storage/media/originals/', $img->image_path);
            Storage::disk('public')->assertExists(substr($img->image_path, strlen('/storage/')));
        }

        // 3. Service image upload
        $this->actingAs($this->admin)->post('/admin/services', [
            'title' => 'Abstracted Service',
            'description' => 'Service using Storage abstraction',
            'image_file' => UploadedFile::fake()->image('svc-img.jpg', 800, 600),
        ])->assertRedirect();

        $service = Service::where('title', 'Abstracted Service')->firstOrFail();
        $this->assertStringStartsWith('/storage/media/originals/', $service->image);
        Storage::disk('public')->assertExists(substr($service->image, strlen('/storage/')));

        // 4. Testimonial avatar upload
        $this->actingAs($this->admin)->post('/admin/testimonials', [
            'author' => 'Verified Client',
            'content' => 'Great architectural precision.',
            'avatar_file' => UploadedFile::fake()->image('avatar.jpg', 400, 400),
        ])->assertRedirect();

        $testimonial = Testimonial::where('author', 'Verified Client')->firstOrFail();
        $this->assertStringStartsWith('/storage/media/originals/', $testimonial->avatar);
        Storage::disk('public')->assertExists(substr($testimonial->avatar, strlen('/storage/')));

        // 5. Profile portrait & resume upload
        $this->actingAs($this->admin)->post('/admin/profile', [
            'full_name' => 'Sajnush Hossain',
            'email' => 'sajnush@example.com',
            'portrait_file' => UploadedFile::fake()->image('portrait.jpg', 600, 800),
            'resume_file' => UploadedFile::fake()->createWithContent('resume.pdf', "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF"),
        ])->assertRedirect();

        $profile = PortfolioProfile::current();
        $this->assertStringStartsWith('/storage/media/originals/', $profile->portrait_image);
        Storage::disk('public')->assertExists(substr($profile->portrait_image, strlen('/storage/')));
        $this->assertStringStartsWith('/storage/documents/resumes/', $profile->resume_url);
        Storage::disk('public')->assertExists(substr($profile->resume_url, strlen('/storage/')));

        // 6. Site settings logo upload
        $this->actingAs($this->admin)->post('/admin/settings', [
            'site_name' => 'SAJNUSH',
            'logo_file' => UploadedFile::fake()->image('brand-logo.png', 400, 200),
        ])->assertRedirect();

        $logo = SiteSetting::get('site_logo');
        $this->assertStringStartsWith('/storage/media/originals/', $logo);
        Storage::disk('public')->assertExists(substr($logo, strlen('/storage/')));

        // 7. Admin PhotographyController single upload
        $this->actingAs($this->admin)->post('/admin/photography', [
            'title' => 'Abstracted Photo Entry',
            'collection_slug' => $collection->slug,
            'image_file' => UploadedFile::fake()->image('entry.jpg', 1200, 800),
            'is_published' => true,
        ])->assertRedirect();

        $photo = Photograph::with('metadata')->where('title', 'Abstracted Photo Entry')->firstOrFail();
        $this->assertStringStartsWith('/storage/media/originals/', $photo->src);
        Storage::disk('public')->assertExists(substr($photo->src, strlen('/storage/')));
        $this->assertNotNull($photo->metadata);
    }
}
