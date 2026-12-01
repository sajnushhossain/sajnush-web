<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEquipmentRequest;
use App\Http\Requests\Admin\UpdateEquipmentRequest;
use App\Models\ActivityLog;
use App\Models\Equipment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class EquipmentManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('access-admin');

        $equipment = Equipment::orderBy('sort_order')->get();

        return Inertia::render('Admin/Equipment', [
            'equipment' => $equipment,
            'categories' => [
                'Primary Street Setup',
                'Environmental Setup',
                'Portrait & Lighting Setup',
                'Camera Body',
                'Prime Lens',
                'Zoom Lens',
                'Lighting',
                'Audio',
                'Accessory',
            ],
        ]);
    }

    public function store(StoreEquipmentRequest $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validated();

        $item = Equipment::create([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'specs' => $validated['specs'] ?? '',
            'focal_aperture' => $validated['focal_aperture'] ?? '',
            'condition' => $validated['condition'] ?? 'Operational',
            'in_kit' => $request->boolean('in_kit', true),
            'sort_order' => $validated['sort_order'] ?? ((Equipment::max('sort_order') ?? 0) + 1),
        ]);

        ActivityLog::log('Registered Equipment', 'Equipment', $item->name, "Class: {$item->category}");

        return redirect()->back()->with('success', "Gear [{$item->name}] added to hardware registry.");
    }

    public function update(UpdateEquipmentRequest $request, Equipment $equipment): RedirectResponse
    {
        Gate::authorize('access-admin');

        $validated = $request->validated();

        $equipment->update([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'specs' => $validated['specs'] ?? $equipment->specs,
            'focal_aperture' => $validated['focal_aperture'] ?? $equipment->focal_aperture,
            'condition' => $validated['condition'] ?? $equipment->condition,
            'in_kit' => $request->boolean('in_kit', $equipment->in_kit),
            'sort_order' => $validated['sort_order'] ?? $equipment->sort_order,
        ]);

        ActivityLog::log('Updated Equipment', 'Equipment', $equipment->name, 'Specifications revised');

        return redirect()->back()->with('success', "Gear [{$equipment->name}] updated successfully.");
    }

    public function destroy(Equipment $equipment): RedirectResponse
    {
        Gate::authorize('access-admin');

        $name = $equipment->name;
        $equipment->delete();

        ActivityLog::log('Decommissioned Gear', 'Equipment', $name, 'Removed from active kit inventory');

        return redirect()->back()->with('success', "Equipment [{$name}] decommissioned.");
    }
}
