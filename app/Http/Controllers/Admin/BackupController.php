<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Equipment;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PhotographMetadata;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SkillCategory;
use App\Models\SocialLink;
use App\Models\Testimonial;
use App\Models\WorkflowStep;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BackupController extends Controller
{
    private const SNAPSHOT_DIR = 'backups';

    public function index(): Response
    {
        Gate::authorize('access-admin');

        $mediaFiles = Storage::disk('public')->exists('media')
            ? Storage::disk('public')->allFiles('media')
            : [];

        $mediaBytes = 0;
        foreach ($mediaFiles as $file) {
            $mediaBytes += Storage::disk('public')->size($file);
        }

        $snapshots = collect();
        if (Storage::disk('local')->exists(self::SNAPSHOT_DIR)) {
            $snapshots = collect(Storage::disk('local')->files(self::SNAPSHOT_DIR))
                ->filter(fn ($path) => str_ends_with($path, '.json'))
                ->map(fn ($path) => [
                    'filename' => basename($path),
                    'size_bytes' => Storage::disk('local')->size($path),
                    'created_at' => date('Y-m-d H:i:s', Storage::disk('local')->lastModified($path)),
                ])
                ->sortByDesc('created_at')
                ->values();
        }

        return Inertia::render('Admin/Backups', [
            'inventory' => [
                'projects' => Project::count(),
                'collections' => PhotoCollection::count(),
                'photographs' => Photograph::count(),
                'skills' => Skill::count(),
                'services' => Service::count(),
                'equipment' => Equipment::count(),
                'workflow_steps' => WorkflowStep::count(),
                'testimonials' => Testimonial::count(),
                'settings' => SiteSetting::count(),
                'media_files_count' => count($mediaFiles),
                'media_total_bytes' => $mediaBytes,
                'database_driver' => (string) config('database.default'),
            ],
            'snapshots' => $snapshots,
        ]);
    }

    /**
     * Stream a structured JSON backup of all portfolio content and metadata
     * (strictly excluding user password hashes, tokens, and private credentials).
     */
    public function exportJson(): StreamedResponse
    {
        Gate::authorize('access-admin');

        $payload = $this->buildBackupPayload();
        $filename = 'sajnush-portfolio-backup-'.now()->format('Y-m-d-His').'.json';

        ActivityLog::log(
            'Exported Portfolio Backup',
            'Backup',
            $filename,
            'Downloaded structured JSON portfolio & metadata export'
        );

        return response()->streamDownload(function () use ($payload) {
            echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        }, $filename, [
            'Content-Type' => 'application/json; charset=UTF-8',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Persist a private server-side snapshot in storage/app/private/backups (never public).
     */
    public function createSnapshot(): RedirectResponse
    {
        Gate::authorize('access-admin');

        $payload = $this->buildBackupPayload();
        $filename = 'sajnush-snapshot-'.now()->format('Y-m-d-His').'.json';
        $relativePath = self::SNAPSHOT_DIR.'/'.$filename;

        Storage::disk('local')->makeDirectory(self::SNAPSHOT_DIR);
        Storage::disk('local')->put(
            $relativePath,
            json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?: '{}'
        );

        ActivityLog::log(
            'Content Created',
            'BackupSnapshot',
            $filename,
            'Created private server-side JSON portfolio snapshot'
        );

        return redirect()->back()->with('success', "Backup snapshot [{$filename}] stored safely in private storage.");
    }

    /**
     * Download a previously saved private backup snapshot with strict filename traversal prevention.
     */
    public function downloadSnapshot(string $filename): BinaryFileResponse
    {
        Gate::authorize('access-admin');

        abort_unless(preg_match('/^[A-Za-z0-9._-]+\.json$/', $filename) === 1, 404);

        $relativePath = self::SNAPSHOT_DIR.'/'.$filename;
        abort_unless(Storage::disk('local')->exists($relativePath), 404);

        $fullPath = Storage::disk('local')->path($relativePath);

        ActivityLog::log('Downloaded Backup Snapshot', 'BackupSnapshot', $filename, 'Administrator downloaded private snapshot');

        return response()->download($fullPath, $filename, [
            'Content-Type' => 'application/json; charset=UTF-8',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Build the complete structured portfolio backup payload (zero credentials/secrets).
     *
     * @return array<string, mixed>
     */
    private function buildBackupPayload(): array
    {
        $photos = Photograph::with('metadata')->orderBy('sort_order')->get();
        $photos->each->setPreloadedUsageReferences([]);

        $mediaFiles = Storage::disk('public')->exists('media')
            ? collect(Storage::disk('public')->allFiles('media'))
                ->map(fn ($path) => [
                    'path' => $path,
                    'size_bytes' => Storage::disk('public')->size($path),
                    'url' => '/storage/'.ltrim($path, '/'),
                ])
                ->values()
                ->all()
            : [];

        return [
            'schema_version' => '1.0',
            'exported_at' => now()->toIso8601String(),
            'application' => 'SAJNUSH CONTROL ROOM Portfolio CMS',
            'data' => [
                'profile' => PortfolioProfile::all()->toArray(),
                'site_settings' => SiteSetting::all()->toArray(),
                'social_links' => SocialLink::orderBy('sort_order')->get()->toArray(),
                'projects' => Project::with('images')->orderBy('sort_order')->get()->toArray(),
                'project_images' => ProjectImage::orderBy('sort_order')->get()->toArray(),
                'photo_collections' => PhotoCollection::orderBy('sort_order')->get()->toArray(),
                'photographs' => $photos->toArray(),
                'photograph_metadata' => PhotographMetadata::all()->toArray(),
                'skill_categories' => SkillCategory::orderBy('sort_order')->get()->toArray(),
                'skills' => Skill::orderBy('sort_order')->get()->toArray(),
                'services' => Service::orderBy('sort_order')->get()->toArray(),
                'equipment' => Equipment::orderBy('sort_order')->get()->toArray(),
                'workflow_steps' => WorkflowStep::orderBy('step_number')->get()->toArray(),
                'testimonials' => Testimonial::latest('id')->get()->toArray(),
            ],
            'media_manifest' => [
                'disk' => 'public',
                'total_files' => count($mediaFiles),
                'files' => $mediaFiles,
            ],
        ];
    }
}
