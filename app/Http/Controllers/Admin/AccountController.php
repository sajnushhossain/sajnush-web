<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('access-admin');

        /** @var User $user */
        $user = $request->user();

        return Inertia::render('Admin/Account', [
            'account' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'is_admin' => (bool) $user->is_admin,
                'email_verified_at' => $user->email_verified_at?->toDateTimeString(),
                'created_at' => $user->created_at?->toDateTimeString(),
                'updated_at' => $user->updated_at?->toDateTimeString(),
            ],
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email:rfc', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
        ]);

        $user->update([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
        ]);

        ActivityLog::log(
            'Content Updated',
            'AdminAccount',
            $user->email,
            'Administrator account display name and email updated'
        );

        return redirect()->back()->with('success', 'Administrator account profile updated successfully.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        Gate::authorize('access-admin');

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
            'password' => ['required', 'string', 'confirmed', Password::min(10)->mixedCase()->numbers()],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        $request->session()->regenerate();

        ActivityLog::log(
            'Changed Admin Password',
            'AdminAccount',
            $user->email,
            'Administrator security passphrase rotated and session regenerated'
        );

        return redirect()->back()->with('success', 'Administrator password updated securely.');
    }
}
