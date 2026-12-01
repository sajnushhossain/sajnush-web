<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContactMessage;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class DashboardController extends Controller
{
    /**
     * Display the SAJNUSH CONTROL ROOM overview dashboard.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        /** @var User $user */
        $user = $request->user();

        $metrics = [
            'total_projects' => 0,
            'published_projects' => 0,
            'draft_projects' => 0,
            'total_photographs' => 0,
            'published_photographs' => 0,
            'draft_photographs' => 0,
            'total_collections' => 0,
            'total_skills' => 0,
            'total_services' => 0,
            'unread_messages' => 0,
            'unverified_testimonials' => 0,
            'migrated_images_count' => 0,
        ];

        $recentlyUpdated = collect();
        $recentActivity = collect();
        $collections = collect();
        $dashboardError = null;

        try {
            $metrics['total_projects'] = Project::count();
            $metrics['published_projects'] = Project::where('is_published', true)->count();
            $metrics['draft_projects'] = Project::where('is_published', false)->count();

            $metrics['total_photographs'] = Photograph::count();
            $metrics['published_photographs'] = Photograph::where('is_published', true)->count();
            $metrics['draft_photographs'] = Photograph::where('is_published', false)->count();
            $metrics['migrated_images_count'] = $metrics['total_photographs'];

            $metrics['total_collections'] = PhotoCollection::count();
            $metrics['total_skills'] = Skill::count();
            $metrics['total_services'] = Service::count();
            $metrics['unread_messages'] = ContactMessage::where('is_read', false)->count();
            $metrics['unverified_testimonials'] = Testimonial::where('is_verified', false)->count();

            $collections = PhotoCollection::orderBy('sort_order')
                ->get(['id', 'slug', 'title'])
                ->map(fn ($col) => [
                    'value' => $col->slug,
                    'label' => $col->title,
                ]);

            $recentlyUpdated = collect()
                ->merge(Project::latest('updated_at')->take(3)->get()->map(fn ($p) => [
                    'type' => 'Project',
                    'title' => $p->title ?: 'Untitled Project',
                    'status' => $p->is_published ? 'Published' : 'Draft',
                    'updated_at' => $p->updated_at ? $p->updated_at->diffForHumans() : 'Recently',
                    '_ts' => $p->updated_at ? $p->updated_at->getTimestamp() : 0,
                ]))
                ->merge(Photograph::latest('updated_at')->take(3)->get()->map(fn ($ph) => [
                    'type' => 'Photograph',
                    'title' => $ph->title ?: 'Untitled Photograph',
                    'status' => $ph->is_published ? 'Published' : 'Draft',
                    'updated_at' => $ph->updated_at ? $ph->updated_at->diffForHumans() : 'Recently',
                    '_ts' => $ph->updated_at ? $ph->updated_at->getTimestamp() : 0,
                ]))
                ->sortByDesc('_ts')
                ->values()
                ->take(5)
                ->map(fn ($item) => [
                    'type' => $item['type'],
                    'title' => $item['title'],
                    'status' => $item['status'],
                    'updated_at' => $item['updated_at'],
                ]);

            $recentActivity = ActivityLog::latest('created_at')->take(6)->get()->map(fn ($log) => [
                'id' => $log->id,
                'user' => $log->user_name ?: 'Administrator',
                'action' => $log->action ?: 'Updated',
                'item' => $log->item_title ?: ($log->item_type ?: 'System Record'),
                'details' => $log->details ?? '',
                'time' => $log->created_at ? $log->created_at->diffForHumans() : 'Recently',
            ]);
        } catch (Throwable $e) {
            Log::error('Admin dashboard telemetry query failed', [
                'user_id' => $user->id,
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            $dashboardError = 'Some dashboard telemetry metrics could not be loaded. Check storage/logs/laravel.log for details.';
        }

        return Inertia::render('Admin/Overview', [
            'admin' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => 'Administrator',
            ],
            'metrics' => $metrics,
            'recently_updated' => $recentlyUpdated,
            'recent_activity' => $recentActivity,
            'collections' => $collections,
            'dashboard_error' => $dashboardError,
            'system' => [
                'environment' => app()->environment(),
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'database' => (string) config('database.default', 'sqlite'),
            ],
        ]);
    }
}
