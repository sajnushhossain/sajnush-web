<?php

use App\Models\PhotoCollection;
use App\Models\Photograph;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('empty published photography collection renders cleanly on index and show routes', function () {
    $emptyCollection = PhotoCollection::create([
        'slug' => 'empty-archive-room',
        'title' => 'Empty Archive Room',
        'subtitle' => null,
        'cover_image' => null,
        'description' => 'Awaiting upcoming film scans.',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    $this->get(route('photography.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Index')
            ->has('collections', 1)
            ->where('collections.0.slug', 'empty-archive-room')
            ->where('collections.0.published_photographs_count', 0)
        );

    $this->get(route('photography.show', $emptyCollection->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->where('collection.slug', 'empty-archive-room')
            ->has('photographs', 0)
        );
});

test('photograph with completely missing metadata renders without inventing exif fields', function () {
    $collection = PhotoCollection::create([
        'slug' => 'minimal-plates',
        'title' => 'Minimal Plates',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Untitled Concrete Study',
        'src' => '/images/photography/architecture/architecture-001.jpg',
        'location' => null,
        'date' => null,
        'camera' => null,
        'lens' => null,
        'focal_length' => null,
        'aperture' => null,
        'shutter_speed' => null,
        'iso' => null,
        'width' => null,
        'height' => null,
        'aspect_ratio' => null,
        'caption' => null,
        'alt_text' => null,
        'publish_status' => 'published',
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);

    $this->get(route('photography.show', $collection->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->has('photographs', 1)
            ->where('photographs.0.title', 'Untitled Concrete Study')
            ->where('photographs.0.camera', null)
            ->where('photographs.0.lens', null)
            ->where('photographs.0.focal_length', null)
            ->where('photographs.0.aperture', null)
            ->where('photographs.0.shutter_speed', null)
            ->where('photographs.0.iso', null)
            ->where('photographs.0.width', null)
            ->where('photographs.0.height', null)
        );
});

test('large high-resolution photographs expose responsive srcset, optimized derivatives, and authentic aspect dimensions', function () {
    $collection = PhotoCollection::create([
        'slug' => 'large-format-studies',
        'title' => 'Large Format Studies',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Vertical Monolith Portrait',
        'src' => '/storage/media/originals/monolith-portrait.jpg',
        'variants' => [
            'thumbnail' => '/storage/media/thumbnails/monolith-portrait-400.webp',
            'medium' => '/storage/media/optimized/monolith-portrait-800.webp',
            'large' => '/storage/media/optimized/monolith-portrait-1600.webp',
        ],
        'width' => 4672,
        'height' => 7008,
        'aspect_ratio' => '2:3',
        'file_size' => 19400000,
        'camera' => 'Sony Alpha 7 IV',
        'lens' => 'FE 85mm F1.8',
        'focal_length' => '85mm',
        'aperture' => 'f/1.8',
        'shutter_speed' => '1/250s',
        'iso' => '125',
        'alt_text' => 'Vertical architectural stone study in monsoon shadow',
        'publish_status' => 'published',
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);

    $this->get(route('photography.show', $collection->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->has('photographs', 1)
            ->where('photographs.0.width', 4672)
            ->where('photographs.0.height', 7008)
            ->where('photographs.0.orientation', 'Portrait')
            ->where('photographs.0.thumbnail_url', '/storage/media/thumbnails/monolith-portrait-400.webp')
            ->where('photographs.0.optimized_url', '/storage/media/optimized/monolith-portrait-1600.webp')
            ->where('photographs.0.srcset', '/storage/media/thumbnails/monolith-portrait-400.webp 400w, /storage/media/optimized/monolith-portrait-800.webp 800w, /storage/media/optimized/monolith-portrait-1600.webp 1600w')
            ->where('photographs.0.alt_text', 'Vertical architectural stone study in monsoon shadow')
        );
});

test('unavailable images and private server paths are sanitized cleanly without exposing server filesystem paths', function () {
    $collection = PhotoCollection::create([
        'slug' => 'archival-recovery',
        'title' => 'Archival Recovery',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Missing Negative Plate',
        'src' => '',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    Photograph::create([
        'collection_id' => $collection->id,
        'collection_slug' => $collection->slug,
        'title' => 'Sanitized Path Guard',
        'src' => '/var/www/private/secret-negative.jpg',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 2,
    ]);

    $this->get(route('photography.show', $collection->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Photography/Show')
            ->has('photographs', 2)
            ->where('photographs.0.src', null)
            ->where('photographs.1.src', null)
        );
});

test('draft and unpublished photographs and collections are never exposed publicly', function () {
    $publishedCollection = PhotoCollection::create([
        'slug' => 'public-wing',
        'title' => 'Public Wing',
        'publish_status' => 'published',
        'is_published' => true,
        'sort_order' => 1,
    ]);

    $draftCollection = PhotoCollection::create([
        'slug' => 'private-vault',
        'title' => 'Private Vault',
        'publish_status' => 'draft',
        'is_published' => false,
        'sort_order' => 2,
    ]);

    Photograph::create([
        'collection_id' => $publishedCollection->id,
        'collection_slug' => $publishedCollection->slug,
        'title' => 'Public Plate',
        'src' => '/images/photography/harbin/harbin-001.jpg',
        'publish_status' => 'published',
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);

    Photograph::create([
        'collection_id' => $publishedCollection->id,
        'collection_slug' => $publishedCollection->slug,
        'title' => 'Draft Plate Inside Public Wing',
        'src' => '/images/photography/harbin/harbin-002.jpg',
        'publish_status' => 'draft',
        'is_published' => false,
        'is_featured' => true,
        'sort_order' => 2,
    ]);

    Photograph::create([
        'collection_id' => $publishedCollection->id,
        'collection_slug' => $publishedCollection->slug,
        'title' => 'Unpublished Plate Inside Public Wing',
        'src' => '/images/photography/harbin/harbin-003.jpg',
        'publish_status' => 'unpublished',
        'is_published' => false,
        'is_featured' => true,
        'sort_order' => 3,
    ]);

    Photograph::create([
        'collection_id' => $draftCollection->id,
        'collection_slug' => $draftCollection->slug,
        'title' => 'Featured Plate Inside Draft Vault',
        'src' => '/images/photography/harbin/harbin-004.jpg',
        'publish_status' => 'published',
        'is_published' => true,
        'is_featured' => true,
        'sort_order' => 1,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('collections', 1)
            ->has('featuredPhotos', 1)
            ->where('featuredPhotos.0.title', 'Public Plate')
        );

    $this->get(route('photography.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('collections', 1)
            ->where('collections.0.slug', 'public-wing')
            ->where('collections.0.published_photographs_count', 1)
            ->has('featuredPhotos', 1)
            ->where('featuredPhotos.0.title', 'Public Plate')
        );

    $this->get(route('photography.show', 'public-wing'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('photographs', 1)
            ->where('photographs.0.title', 'Public Plate')
        );

    $this->get(route('photography.show', 'private-vault'))->assertNotFound();
});
