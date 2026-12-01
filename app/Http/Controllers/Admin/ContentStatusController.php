<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ContentStatusController extends Controller
{
    /**
     * Transition any supported content item between Draft, Published, and Unpublished states.
     */
    public function update(Request $request, string $type, int $id): RedirectResponse|JsonResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validate([
            'publish_status' => ['required', Rule::in(['draft', 'published', 'unpublished'])],
        ]);

        $newStatus = $validated['publish_status'];

        $modelMap = [
            'project' => [Project::class, 'Project', 'title'],
            'collection' => [PhotoCollection::class, 'PhotoCollection', 'title'],
            'photograph' => [Photograph::class, 'Photograph', 'title'],
            'skill' => [Skill::class, 'Skill', 'name'],
            'service' => [Service::class, 'Service', 'title'],
            'testimonial' => [Testimonial::class, 'Testimonial', 'author'],
        ];

        abort_unless(isset($modelMap[$type]), 404, 'Unsupported content type.');

        [$class, $entityName, $titleField] = $modelMap[$type];
        $item = $class::findOrFail($id);

        if ($item instanceof Testimonial && $newStatus === 'published' && ! $item->is_verified) {
            $message = 'Cannot publish testimonial before manual administrator verification.';
            if ($request->wantsJson()) {
                return response()->json(['message' => $message], 422);
            }

            return redirect()->back()->with('error', $message);
        }

        $previousStatus = $item->publish_status ?: 'draft';
        $item->publish_status = $newStatus;

        if ($item instanceof Service) {
            $item->is_active = $newStatus === 'published';
        } elseif (! $item instanceof Skill) {
            $item->is_published = $newStatus === 'published';
        }

        $item->save();

        $actionLabel = match ($newStatus) {
            'published' => 'Content Published',
            'unpublished' => 'Content Unpublished',
            default => 'Moved to Draft',
        };

        $title = (string) ($item->{$titleField} ?? "#{$id}");

        ActivityLog::log(
            $actionLabel,
            $entityName,
            $title,
            "Status changed from {$previousStatus} to {$newStatus}"
        );

        $feedback = "{$entityName} [{$title}] status updated to ".ucfirst($newStatus).'.';

        if ($request->wantsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => $feedback,
                'publish_status' => $item->publish_status,
            ]);
        }

        return redirect()->back()->with('success', $feedback);
    }
}
