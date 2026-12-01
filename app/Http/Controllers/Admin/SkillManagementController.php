<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSkillRequest;
use App\Http\Requests\Admin\UpdateSkillRequest;
use App\Models\ActivityLog;
use App\Models\Skill;
use App\Models\SkillCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SkillManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Skill::class);

        $skills = Skill::with('skillCategory')->orderBy('sort_order')->get();
        $skillCategories = SkillCategory::orderBy('sort_order')->get();

        return Inertia::render('Admin/Skills', [
            'skills' => $skills,
            'skillCategories' => $skillCategories,
            'categories' => ['Frontend', 'Backend', 'Database', 'DevOps & QA', 'Design & Interface'],
        ]);
    }

    public function store(StoreSkillRequest $request): RedirectResponse
    {
        Gate::authorize('create', Skill::class);

        $validated = $request->validated();

        $catId = $validated['skill_category_id'] ?? null;
        if (! $catId && ! empty($validated['category'])) {
            $matched = SkillCategory::where('name', $validated['category'])->first();
            $catId = $matched?->id;
        }

        $skill = Skill::create([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'skill_category_id' => $catId,
            'proficiency_text' => $validated['proficiency_text'] ?? 'Core Engineering Competency',
            'icon' => $validated['icon'] ?? 'Code',
            'is_featured' => $request->boolean('is_featured', true),
            'sort_order' => $validated['sort_order'] ?? ((Skill::max('sort_order') ?? 0) + 1),
        ]);

        ActivityLog::log('Added Skill', 'Skill', $skill->name, "Category: {$skill->category}");

        return redirect()->back()->with('success', "Skill [{$skill->name}] added to technical arsenal.");
    }

    public function update(UpdateSkillRequest $request, Skill $skill): RedirectResponse
    {
        Gate::authorize('update', $skill);

        $validated = $request->validated();

        $catId = $validated['skill_category_id'] ?? $skill->skill_category_id;
        if (! $catId && ! empty($validated['category'])) {
            $matched = SkillCategory::where('name', $validated['category'])->first();
            $catId = $matched?->id;
        }

        $skill->update([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'skill_category_id' => $catId,
            'proficiency_text' => $validated['proficiency_text'] ?? $skill->proficiency_text,
            'icon' => $validated['icon'] ?? $skill->icon,
            'is_featured' => $request->boolean('is_featured', $skill->is_featured),
            'sort_order' => $validated['sort_order'] ?? $skill->sort_order,
        ]);

        ActivityLog::log('Updated Skill', 'Skill', $skill->name, 'Competency and hierarchy revised');

        return redirect()->back()->with('success', "Skill [{$skill->name}] updated successfully.");
    }

    public function destroy(Skill $skill): RedirectResponse
    {
        Gate::authorize('delete', $skill);

        $name = $skill->name;
        $skill->delete();

        ActivityLog::log('Deleted Skill', 'Skill', $name, 'Removed from matrix');

        return redirect()->back()->with('success', "Skill [{$name}] removed from database.");
    }
}
