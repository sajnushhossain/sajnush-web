<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\Admin\AccountController as AdminAccountController;
use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\BackupController as AdminBackupController;
use App\Http\Controllers\Admin\CollectionController as AdminCollectionController;
use App\Http\Controllers\Admin\ContentPreviewController as AdminContentPreviewController;
use App\Http\Controllers\Admin\ContentReorderController as AdminContentReorderController;
use App\Http\Controllers\Admin\ContentStatusController as AdminContentStatusController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\EquipmentManagementController as AdminEquipmentController;
use App\Http\Controllers\Admin\GlobalSearchController as AdminGlobalSearchController;
use App\Http\Controllers\Admin\HomepageManagerController as AdminHomepageController;
use App\Http\Controllers\Admin\MediaController as AdminMediaController;
use App\Http\Controllers\Admin\MessageManagementController as AdminMessageController;
use App\Http\Controllers\Admin\PhotographyController as AdminPhotographyController;
use App\Http\Controllers\Admin\ProfileManagementController as AdminProfileController;
use App\Http\Controllers\Admin\ProjectManagementController as AdminProjectController;
use App\Http\Controllers\Admin\RevisionController as AdminRevisionController;
use App\Http\Controllers\Admin\SecretRoomController as AdminSecretRoomController;
use App\Http\Controllers\Admin\SeoManagerController as AdminSeoController;
use App\Http\Controllers\Admin\ServiceManagementController as AdminServiceController;
use App\Http\Controllers\Admin\SettingsManagementController as AdminSettingsController;
use App\Http\Controllers\Admin\SkillManagementController as AdminSkillController;
use App\Http\Controllers\Admin\TestimonialManagementController as AdminTestimonialController;
use App\Http\Controllers\Admin\WorkflowManagementController as AdminWorkflowController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PhotographyController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\SkillController;
use App\Http\Controllers\WorkflowController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Continuous 3D Cinematic Portfolio Experience
Route::get('/', [HomeController::class, 'index'])->name('home');

// Dedicated Editorial Dossier Pages
Route::get('/about', [AboutController::class, 'index'])->name('about');
Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
Route::get('/projects/{slug}', [ProjectController::class, 'show'])
    ->where('slug', '[A-Za-z0-9\-_]+')
    ->name('projects.show');
Route::get('/skills', [SkillController::class, 'index'])->name('skills');
Route::get('/photography', [PhotographyController::class, 'index'])->name('photography.index');
Route::get('/photography/{collection}', [PhotographyController::class, 'show'])
    ->where('collection', '[A-Za-z0-9\-_]+')
    ->name('photography.show');
Route::get('/workflow', [WorkflowController::class, 'index'])->name('workflow');
Route::get('/contact', [ContactController::class, 'index'])->name('contact');
Route::post('/contact', [ContactController::class, 'submit'])
    ->middleware('throttle:6,1')
    ->name('contact.submit');

// Standard Login Route Redirects to Admin Login
Route::redirect('/login', '/admin/login')->name('login');

// SAJNUSH CONTROL ROOM — Private Administration System
Route::prefix('admin')->name('admin.')->group(function () {
    // Guest Admin Routes
    Route::middleware('guest')->group(function () {
        Route::get('/login', [AdminAuthController::class, 'create'])->name('login');
        Route::post('/login', [AdminAuthController::class, 'store'])->name('login.submit');
    });

    // Protected Admin Routes (Server-Side Authentication & Authorization Middleware)
    Route::middleware(['auth', 'admin'])->group(function () {
        // 1. Overview, Global Search & Media Library
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::post('/logout', [AdminAuthController::class, 'destroy'])->name('logout');
        Route::get('/search', [AdminGlobalSearchController::class, 'index'])->name('search');
        Route::post('/content/{type}/{id}/status', [AdminContentStatusController::class, 'update'])
            ->where('type', 'project|collection|photograph|skill|service|testimonial')
            ->whereNumber('id')
            ->name('content.status');
        Route::post('/reorder/{type}', [AdminContentReorderController::class, 'update'])
            ->where('type', 'project|collection|service|equipment')
            ->name('content.reorder');

        // Content Revision History & Safe Rollback
        Route::get('/revisions', [AdminRevisionController::class, 'index'])->name('revisions.index');
        Route::post('/revisions/{revision}/restore', [AdminRevisionController::class, 'restore'])->name('revisions.restore');

        // Private Secret Room (Strictly Admin-Authorized Experimental Archive)
        Route::get('/secret-room', [AdminSecretRoomController::class, 'index'])->name('secret-room.index');
        Route::post('/secret-room', [AdminSecretRoomController::class, 'store'])->name('secret-room.store');
        Route::put('/secret-room/{entry}', [AdminSecretRoomController::class, 'update'])->name('secret-room.update');
        Route::delete('/secret-room/{entry}', [AdminSecretRoomController::class, 'destroy'])->name('secret-room.destroy');
        Route::get('/secret-room/{entry}/asset', [AdminSecretRoomController::class, 'asset'])->name('secret-room.asset');

        // Homepage Feature Manager & SEO Manager
        Route::get('/homepage', [AdminHomepageController::class, 'index'])->name('homepage.index');
        Route::post('/homepage', [AdminHomepageController::class, 'update'])->name('homepage.update');
        Route::get('/seo', [AdminSeoController::class, 'index'])->name('seo.index');
        Route::post('/seo', [AdminSeoController::class, 'update'])->name('seo.update');

        // Authenticated Draft/Pre-Publish Content Preview
        Route::get('/preview/project/{project}', [AdminContentPreviewController::class, 'project'])->name('preview.project');
        Route::get('/preview/collection/{collection}', [AdminContentPreviewController::class, 'collection'])->name('preview.collection');

        // Backup & Export, Admin Account Management & Activity Log
        Route::get('/backups', [AdminBackupController::class, 'index'])->name('backups.index');
        Route::get('/backups/export-json', [AdminBackupController::class, 'exportJson'])->name('backups.export-json');
        Route::post('/backups/snapshot', [AdminBackupController::class, 'createSnapshot'])->name('backups.snapshot');
        Route::get('/backups/download/{filename}', [AdminBackupController::class, 'downloadSnapshot'])
            ->where('filename', '[A-Za-z0-9._\-]+')
            ->name('backups.download');
        Route::get('/account', [AdminAccountController::class, 'index'])->name('account.index');
        Route::put('/account/profile', [AdminAccountController::class, 'updateProfile'])->name('account.profile');
        Route::put('/account/password', [AdminAccountController::class, 'updatePassword'])->name('account.password');
        Route::get('/activity', [AdminActivityLogController::class, 'index'])->name('activity.index');

        // Professional Media Library & Asset Management
        Route::get('/media', [AdminMediaController::class, 'index'])->name('media.index');
        Route::post('/media/upload', [AdminMediaController::class, 'upload'])->name('media.upload');
        Route::post('/media/reorder', [AdminMediaController::class, 'reorder'])->name('media.reorder');
        Route::post('/media/{photo}/replace', [AdminMediaController::class, 'replace'])->name('media.replace');
        Route::put('/media/{photo}', [AdminMediaController::class, 'update'])->name('media.update');
        Route::post('/media/{photo}/toggle-featured', [AdminMediaController::class, 'toggleFeatured'])->name('media.toggle-featured');
        Route::post('/media/{photo}/set-cover', [AdminMediaController::class, 'setAsCover'])->name('media.set-cover');
        Route::post('/media/bulk-update', [AdminMediaController::class, 'bulkUpdate'])->name('media.bulk-update');
        Route::post('/media/bulk-delete', [AdminMediaController::class, 'bulkDelete'])->name('media.bulk-delete');
        Route::delete('/media/{photo}', [AdminMediaController::class, 'destroy'])->name('media.destroy');
        Route::post('/media/rescan', [AdminMediaController::class, 'rescan'])->name('media.rescan');

        // 2. Photography
        Route::get('/photography', [AdminPhotographyController::class, 'index'])->name('photography.index');
        Route::post('/photography', [AdminPhotographyController::class, 'store'])->name('photography.store');
        Route::put('/photography/{photo}', [AdminPhotographyController::class, 'update'])->name('photography.update');
        Route::delete('/photography/{photo}', [AdminPhotographyController::class, 'destroy'])->name('photography.destroy');

        // 3. Collections
        Route::get('/collections', [AdminCollectionController::class, 'index'])->name('collections.index');
        Route::post('/collections', [AdminCollectionController::class, 'store'])->name('collections.store');
        Route::put('/collections/{collection}', [AdminCollectionController::class, 'update'])->name('collections.update');
        Route::delete('/collections/{collection}', [AdminCollectionController::class, 'destroy'])->name('collections.destroy');

        // 4. Development Projects
        Route::get('/projects', [AdminProjectController::class, 'index'])->name('projects.index');
        Route::post('/projects', [AdminProjectController::class, 'store'])->name('projects.store');
        Route::put('/projects/{id}', [AdminProjectController::class, 'update'])->name('projects.update');
        Route::delete('/projects/{id}', [AdminProjectController::class, 'destroy'])->name('projects.destroy');

        // 5. Skills & Technologies
        Route::get('/skills', [AdminSkillController::class, 'index'])->name('skills.index');
        Route::post('/skills', [AdminSkillController::class, 'store'])->name('skills.store');
        Route::put('/skills/{skill}', [AdminSkillController::class, 'update'])->name('skills.update');
        Route::delete('/skills/{skill}', [AdminSkillController::class, 'destroy'])->name('skills.destroy');

        // 6. Services
        Route::get('/services', [AdminServiceController::class, 'index'])->name('services.index');
        Route::post('/services', [AdminServiceController::class, 'store'])->name('services.store');
        Route::put('/services/{service}', [AdminServiceController::class, 'update'])->name('services.update');
        Route::delete('/services/{service}', [AdminServiceController::class, 'destroy'])->name('services.destroy');

        // 7. Profile & Biography
        Route::get('/profile', [AdminProfileController::class, 'index'])->name('profile.index');
        Route::post('/profile', [AdminProfileController::class, 'update'])->name('profile.update');

        // 8. Testimonials
        Route::get('/testimonials', [AdminTestimonialController::class, 'index'])->name('testimonials.index');
        Route::post('/testimonials', [AdminTestimonialController::class, 'store'])->name('testimonials.store');
        Route::post('/testimonials/{testimonial}/toggle-verify', [AdminTestimonialController::class, 'toggleVerify'])->name('testimonials.toggle-verify');
        Route::post('/testimonials/{testimonial}/toggle-publish', [AdminTestimonialController::class, 'togglePublish'])->name('testimonials.toggle-publish');
        Route::put('/testimonials/{testimonial}', [AdminTestimonialController::class, 'update'])->name('testimonials.update');
        Route::delete('/testimonials/{testimonial}', [AdminTestimonialController::class, 'destroy'])->name('testimonials.destroy');

        // 9. Equipment
        Route::get('/equipment', [AdminEquipmentController::class, 'index'])->name('equipment.index');
        Route::post('/equipment', [AdminEquipmentController::class, 'store'])->name('equipment.store');
        Route::put('/equipment/{equipment}', [AdminEquipmentController::class, 'update'])->name('equipment.update');
        Route::delete('/equipment/{equipment}', [AdminEquipmentController::class, 'destroy'])->name('equipment.destroy');

        // 10. Creative Workflow
        Route::get('/workflow', [AdminWorkflowController::class, 'index'])->name('workflow.index');
        Route::post('/workflow', [AdminWorkflowController::class, 'store'])->name('workflow.store');
        Route::put('/workflow/{step}', [AdminWorkflowController::class, 'update'])->name('workflow.update');
        Route::delete('/workflow/{step}', [AdminWorkflowController::class, 'destroy'])->name('workflow.destroy');

        // 11. Contact Messages
        Route::get('/messages', [AdminMessageController::class, 'index'])->name('messages.index');
        Route::post('/messages/{message}/toggle-read', [AdminMessageController::class, 'toggleRead'])->name('messages.toggle-read');
        Route::post('/messages/{message}/retry-whatsapp', [AdminMessageController::class, 'retryWhatsApp'])->name('messages.retry-whatsapp');
        Route::delete('/messages/{message}', [AdminMessageController::class, 'destroy'])->name('messages.destroy');

        // 12. Website Settings
        Route::get('/settings', [AdminSettingsController::class, 'index'])->name('settings.index');
        Route::post('/settings', [AdminSettingsController::class, 'update'])->name('settings.update');
    });
});

// Direct Secret Room Alias (Protected by Real Laravel Auth & Admin Authorization)
Route::middleware(['auth', 'admin'])->get('/secret-room', [AdminSecretRoomController::class, 'index'])->name('secret-room');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        if ($request->user()?->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
