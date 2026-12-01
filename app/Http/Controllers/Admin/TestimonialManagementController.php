<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTestimonialRequest;
use App\Http\Requests\Admin\UpdateTestimonialRequest;
use App\Models\ActivityLog;
use App\Models\Testimonial;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Testimonial::class);

        $testimonials = Testimonial::latest('id')->get();

        return Inertia::render('Admin/Testimonials', [
            'testimonials' => $testimonials,
        ]);
    }

    public function store(StoreTestimonialRequest $request): RedirectResponse
    {
        Gate::authorize('create', Testimonial::class);

        $validated = $request->validated();

        $isVerified = $request->boolean('is_verified', false);
        // Only allow publishing if verified
        $isPublished = $isVerified && $request->boolean('is_published', false);

        $avatar = $validated['avatar'] ?? null;
        if ($request->hasFile('avatar_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('avatar_file'), $validated['author']);
            $avatar = $meta['src'];
        }

        $testimonial = Testimonial::create([
            'author' => $validated['author'],
            'designation' => $validated['designation'] ?? '',
            'organization' => $validated['organization'] ?? '',
            'content' => $validated['content'],
            'avatar' => $avatar,
            'is_verified' => $isVerified,
            'is_featured' => $request->boolean('is_featured', false),
            'is_published' => $isPublished,
        ]);

        ActivityLog::log('Added Testimonial', 'Testimonial', $testimonial->author, 'New client appraisal registered in database');

        return redirect()->back()->with('success', "Testimonial from [{$testimonial->author}] registered successfully.");
    }

    public function toggleVerify(Testimonial $testimonial): RedirectResponse
    {
        Gate::authorize('update', $testimonial);

        $newVerified = ! $testimonial->is_verified;
        // If unverified, automatically unpublish to maintain integrity
        $newPublished = $newVerified ? $testimonial->is_published : false;

        $testimonial->update([
            'is_verified' => $newVerified,
            'is_published' => $newPublished,
        ]);

        $status = $newVerified ? 'Verified & Eligible for Publishing' : 'Marked Unverified & Unpublished';
        ActivityLog::log('Verification Changed', 'Testimonial', $testimonial->author, $status);

        return redirect()->back()->with('success', "Testimonial verification: {$status}");
    }

    public function togglePublish(Testimonial $testimonial): RedirectResponse
    {
        Gate::authorize('update', $testimonial);

        if (! $testimonial->is_verified && ! $testimonial->is_published) {
            return redirect()->back()->with('error', 'Cannot publish testimonial before manual verification.');
        }

        $testimonial->update(['is_published' => ! $testimonial->is_published]);

        $status = $testimonial->is_published ? 'Published to Public Portfolio' : 'Unpublished (Draft)';
        ActivityLog::log('Publish Status Changed', 'Testimonial', $testimonial->author, $status);

        return redirect()->back()->with('success', "Testimonial status: {$status}");
    }

    public function update(UpdateTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        Gate::authorize('update', $testimonial);

        $validated = $request->validated();

        $isVerified = $request->has('is_verified')
            ? $request->boolean('is_verified')
            : $testimonial->is_verified;

        // Requirement: Allow publishing only after manual verification
        $isPublished = $request->has('is_published')
            ? ($isVerified && $request->boolean('is_published'))
            : ($isVerified ? $testimonial->is_published : false);

        $avatar = $validated['avatar'] ?? $testimonial->avatar;
        if ($request->hasFile('avatar_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('avatar_file'), $validated['author']);
            $avatar = $meta['src'];
        }

        $testimonial->update([
            'author' => $validated['author'],
            'designation' => $validated['designation'] ?? $testimonial->designation,
            'organization' => $validated['organization'] ?? $testimonial->organization,
            'content' => $validated['content'],
            'avatar' => $avatar,
            'is_verified' => $isVerified,
            'is_featured' => $request->boolean('is_featured', $testimonial->is_featured),
            'is_published' => $isPublished,
        ]);

        ActivityLog::log('Updated Testimonial', 'Testimonial', $testimonial->author, 'Content and verification updated in database');

        return redirect()->back()->with('success', "Testimonial from [{$testimonial->author}] updated successfully.");
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        Gate::authorize('delete', $testimonial);

        $author = $testimonial->author;
        $testimonial->delete();

        ActivityLog::log('Deleted Testimonial', 'Testimonial', $author, 'Safely removed from database');

        return redirect()->back()->with('success', "Testimonial from [{$author}] removed.");
    }
}
