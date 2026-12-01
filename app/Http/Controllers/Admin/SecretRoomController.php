<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContentRevision;
use App\Models\PhotoCollection;
use App\Models\Project;
use App\Models\SecretArchive;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SecretRoomController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        $category = trim((string) $request->query('category', 'all'));

        $query = SecretArchive::query()->orderBy('sort_order')->latest('id');
        if ($category !== '' && $category !== 'all') {
            $query->where('category', $category);
        }

        $entries = $query->get()->map(fn (SecretArchive $item) => [
            'id' => $item->id,
            'slug' => $item->slug,
            'title' => $item->title,
            'category' => $item->category,
            'status' => $item->status,
            'summary' => $item->summary,
            'notes' => $item->notes,
            'tags' => $item->tags ?? [],
            'has_asset' => ! empty($item->private_asset_path),
            'asset_url' => ! empty($item->private_asset_path)
                ? route('admin.secret-room.asset', $item->id)
                : null,
            'external_url' => $item->external_url,
            'updated_at' => $item->updated_at?->toIso8601String(),
        ]);

        // Also surface unpublished/draft CMS projects & collections securely inside the private room
        $draftProjects = Project::where('is_published', false)
            ->latest('updated_at')
            ->get(['id', 'slug', 'title', 'category', 'publish_status', 'updated_at']);

        $draftCollections = PhotoCollection::where('is_published', false)
            ->latest('updated_at')
            ->get(['id', 'slug', 'title', 'subtitle', 'publish_status', 'updated_at']);

        return Inertia::render('Admin/SecretRoom', [
            'entries' => $entries,
            'draftProjects' => $draftProjects,
            'draftCollections' => $draftCollections,
            'activeCategory' => $category,
            'categories' => [
                'Experimental 3D',
                'Unpublished Software',
                'Darkroom Studies',
                'Private Essays',
                'Prototype',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:80'],
            'status' => ['required', 'in:private_draft,experimental,archived'],
            'summary' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:10000'],
            'tags' => ['nullable', 'string', 'max:500'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'asset_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,pdf', 'max:12288'],
        ]);

        $baseSlug = Str::slug($validated['title']) ?: 'vault-entry';
        $slug = $baseSlug;
        $counter = 1;
        while (SecretArchive::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        $assetPath = null;
        if ($request->hasFile('asset_file')) {
            $assetPath = $request->file('asset_file')->store('secret-room', 'local');
        }

        $tags = ! empty($validated['tags'])
            ? array_values(array_filter(array_map('trim', explode(',', $validated['tags']))))
            : [];

        $entry = SecretArchive::create([
            'slug' => $slug,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'status' => $validated['status'],
            'summary' => $validated['summary'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'tags' => $tags,
            'private_asset_path' => $assetPath,
            'external_url' => $validated['external_url'] ?? null,
            'sort_order' => (SecretArchive::max('sort_order') ?? 0) + 1,
            'created_by' => Auth::id(),
        ]);

        ActivityLog::log('Created Secret Archive', 'SecretArchive', $entry->title, "Vault category: {$entry->category}");

        return redirect()->back()->with('success', "Private vault entry [{$entry->title}] sealed in Secret Room.");
    }

    public function update(Request $request, SecretArchive $entry): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:80'],
            'status' => ['required', 'in:private_draft,experimental,archived'],
            'summary' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:10000'],
            'tags' => ['nullable', 'string', 'max:500'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'asset_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,pdf', 'max:12288'],
        ]);

        ContentRevision::record('secret_archive', $entry->id, $entry->title, $entry->toArray(), 'updated');

        $assetPath = $entry->private_asset_path;
        if ($request->hasFile('asset_file')) {
            if ($assetPath && Storage::disk('local')->exists($assetPath)) {
                Storage::disk('local')->delete($assetPath);
            }
            $assetPath = $request->file('asset_file')->store('secret-room', 'local');
        }

        $tags = array_key_exists('tags', $validated)
            ? array_values(array_filter(array_map('trim', explode(',', (string) $validated['tags']))))
            : ($entry->tags ?? []);

        $entry->update([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'status' => $validated['status'],
            'summary' => $validated['summary'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'tags' => $tags,
            'private_asset_path' => $assetPath,
            'external_url' => $validated['external_url'] ?? null,
        ]);

        ActivityLog::log('Updated Secret Archive', 'SecretArchive', $entry->title, "Status: {$entry->status}");

        return redirect()->back()->with('success', "Private vault entry [{$entry->title}] updated.");
    }

    public function destroy(SecretArchive $entry): RedirectResponse
    {
        Gate::authorize('access-admin');

        $title = $entry->title;
        if ($entry->private_asset_path && Storage::disk('local')->exists($entry->private_asset_path)) {
            Storage::disk('local')->delete($entry->private_asset_path);
        }
        $entry->delete();

        ActivityLog::log('Deleted Secret Archive', 'SecretArchive', $title, 'Removed from private vault');

        return redirect()->back()->with('success', "Private entry [{$title}] removed from Secret Room.");
    }

    /**
     * Stream a private Secret Room asset ONLY to an authorized administrator.
     */
    public function asset(SecretArchive $entry): StreamedResponse
    {
        Gate::authorize('access-admin');

        if (! $entry->private_asset_path || ! Storage::disk('local')->exists($entry->private_asset_path)) {
            abort(404);
        }

        return Storage::disk('local')->response($entry->private_asset_path);
    }
}
