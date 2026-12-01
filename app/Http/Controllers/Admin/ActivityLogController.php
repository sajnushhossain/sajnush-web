<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        $query = ActivityLog::query()->latest('created_at')->latest('id');

        if ($search = trim((string) $request->input('search', ''))) {
            $like = '%'.str_replace(['%', '_'], ['\\%', '\\_'], $search).'%';
            $query->where(function ($q) use ($like) {
                $q->where('action', 'like', $like)
                    ->orWhere('item_type', 'like', $like)
                    ->orWhere('item_title', 'like', $like)
                    ->orWhere('details', 'like', $like)
                    ->orWhere('user_name', 'like', $like);
            });
        }

        if ($category = trim((string) $request->input('category', ''))) {
            $query->where(function ($q) use ($category) {
                match ($category) {
                    'created' => $q->where('action', 'like', '%Created%')->orWhere('action', 'like', '%Added%')->orWhere('action', 'like', '%Uploaded%'),
                    'updated' => $q->where('action', 'like', '%Updated%')->orWhere('action', 'like', '%Replaced%')->orWhere('action', 'like', '%Reordered%'),
                    'published' => $q->where('action', 'like', '%Published%')->where('action', 'not like', '%Unpublished%'),
                    'unpublished' => $q->where('action', 'like', '%Unpublished%')->orWhere('action', 'like', '%Draft%'),
                    'deleted' => $q->where('action', 'like', '%Deleted%')->orWhere('action', 'like', '%Removed%'),
                    default => null,
                };
            });
        }

        if ($itemType = trim((string) $request->input('item_type', ''))) {
            $query->where('item_type', $itemType);
        }

        $logs = $query->paginate(25)->withQueryString();
        $itemTypes = ActivityLog::query()
            ->whereNotNull('item_type')
            ->distinct()
            ->orderBy('item_type')
            ->pluck('item_type')
            ->values();

        return Inertia::render('Admin/ActivityLog', [
            'logs' => $logs,
            'itemTypes' => $itemTypes,
            'filters' => $request->only(['search', 'category', 'item_type']),
        ]);
    }
}
