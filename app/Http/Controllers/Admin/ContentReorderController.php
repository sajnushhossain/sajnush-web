<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Equipment;
use App\Models\PhotoCollection;
use App\Models\Project;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ContentReorderController extends Controller
{
    public function update(Request $request, string $type): RedirectResponse
    {
        Gate::authorize('access-admin');

        $modelClass = match ($type) {
            'project' => Project::class,
            'collection' => PhotoCollection::class,
            'service' => Service::class,
            'equipment' => Equipment::class,
            default => abort(404),
        };

        $validated = $request->validate([
            'ordered_ids' => ['required', 'array', 'min:1'],
            'ordered_ids.*' => ['integer'],
        ]);

        $orderedIds = array_values(array_unique($validated['ordered_ids']));

        DB::transaction(function () use ($modelClass, $orderedIds) {
            foreach ($orderedIds as $index => $id) {
                $modelClass::where('id', $id)->update(['sort_order' => $index + 1]);
            }
        });

        ActivityLog::log(
            'Content Reordered',
            ucfirst($type),
            ucfirst($type).' Display Order',
            'Persisted drag-and-drop ordering for '.count($orderedIds).' item(s)'
        );

        return redirect()->back()->with('success', ucfirst($type).' display order saved.');
    }
}
