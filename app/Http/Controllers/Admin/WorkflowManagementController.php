<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreWorkflowStepRequest;
use App\Http\Requests\Admin\UpdateWorkflowStepRequest;
use App\Models\ActivityLog;
use App\Models\WorkflowStep;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WorkflowManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $steps = WorkflowStep::orderBy('step_number')->get();

        return Inertia::render('Admin/Workflow', [
            'steps' => $steps,
        ]);
    }

    public function store(StoreWorkflowStepRequest $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validated();

        $deliverables = $validated['deliverables'] ?? [];
        if (is_string($deliverables)) {
            $deliverables = array_values(array_filter(array_map('trim', explode("\n", $deliverables))));
        }

        $step = WorkflowStep::create([
            'step_number' => $validated['step_number'],
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? "Phase 0{$validated['step_number']}",
            'description' => $validated['description'],
            'deliverables' => $deliverables,
        ]);

        ActivityLog::log('Created Workflow Phase', 'WorkflowStep', $step->title, "Phase {$step->step_number}");

        return redirect()->back()->with('success', "Workflow Phase [{$step->title}] created.");
    }

    public function update(UpdateWorkflowStepRequest $request, WorkflowStep $step): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validated();

        $deliverables = $validated['deliverables'] ?? $step->deliverables;
        if (is_string($deliverables)) {
            $deliverables = array_values(array_filter(array_map('trim', explode("\n", $deliverables))));
        }

        $step->update([
            'step_number' => $validated['step_number'],
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? $step->subtitle,
            'description' => $validated['description'],
            'deliverables' => $deliverables,
        ]);

        ActivityLog::log('Updated Workflow Phase', 'WorkflowStep', $step->title, 'Deliverables revised in database');

        return redirect()->back()->with('success', "Workflow Phase [{$step->title}] updated successfully.");
    }

    public function destroy(WorkflowStep $step): RedirectResponse
    {
        Gate::authorize('access-admin');

        $title = $step->title;
        $step->delete();

        ActivityLog::log('Deleted Workflow Phase', 'WorkflowStep', $title, 'Removed from methodology manifest');

        return redirect()->back()->with('success', "Workflow Phase [{$title}] deleted.");
    }
}
