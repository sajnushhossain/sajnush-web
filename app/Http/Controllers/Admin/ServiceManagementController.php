<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceRequest;
use App\Http\Requests\Admin\UpdateServiceRequest;
use App\Models\ActivityLog;
use App\Models\Service;
use App\Services\ImageMetadataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Service::class);

        $services = Service::orderBy('sort_order')->get();

        return Inertia::render('Admin/Services', [
            'services' => $services,
        ]);
    }

    public function store(StoreServiceRequest $request): RedirectResponse
    {
        Gate::authorize('create', Service::class);

        $validated = $request->validated();

        $deliverables = $validated['deliverables'] ?? [];
        if (is_string($deliverables)) {
            $deliverables = array_values(array_filter(array_map('trim', explode("\n", $deliverables))));
        }

        $image = $validated['image'] ?? null;
        if ($request->hasFile('image_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('image_file'), $validated['title']);
            $image = $meta['src'];
        }

        $service = Service::create([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? '',
            'description' => $validated['description'],
            'image' => $image,
            'deliverables' => $deliverables,
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => $validated['sort_order'] ?? ((Service::max('sort_order') ?? 0) + 1),
        ]);

        ActivityLog::log('Added Service', 'Service', $service->title, 'New capability offering registered');

        return redirect()->back()->with('success', "Service [{$service->title}] added successfully.");
    }

    public function update(UpdateServiceRequest $request, Service $service): RedirectResponse
    {
        Gate::authorize('update', $service);

        $validated = $request->validated();

        $deliverables = $validated['deliverables'] ?? $service->deliverables;
        if (is_string($deliverables)) {
            $deliverables = array_values(array_filter(array_map('trim', explode("\n", $deliverables))));
        }

        $image = $validated['image'] ?? $service->image;
        if ($request->hasFile('image_file')) {
            $meta = app(ImageMetadataService::class)->storeUploadedFile($request->file('image_file'), $validated['title']);
            $image = $meta['src'];
        }

        $service->update([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? $service->subtitle,
            'description' => $validated['description'],
            'image' => $image,
            'deliverables' => $deliverables,
            'is_active' => $request->boolean('is_active', $service->is_active),
            'sort_order' => $validated['sort_order'] ?? $service->sort_order,
        ]);

        ActivityLog::log('Updated Service', 'Service', $service->title, 'Service details updated in database');

        return redirect()->back()->with('success', "Service [{$service->title}] updated successfully.");
    }

    public function destroy(Service $service): RedirectResponse
    {
        Gate::authorize('delete', $service);

        $title = $service->title;
        $service->delete();

        ActivityLog::log('Deleted Service', 'Service', $title, 'Offering removed from database');

        return redirect()->back()->with('success', "Service [{$title}] removed.");
    }
}
