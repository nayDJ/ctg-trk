<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserAdminController
{
    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'can_manage' => auth()->user()->isSuperAdmin(),
            'users' => User::orderBy('name')->get()->map(fn ($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role->value,
                'role_label' => $u->role->label(),
                'created_at' => $u->created_at->format('d M Y'),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:120', Rule::unique('users')],
            'password' => ['required', 'string', 'min:10'],
            'role' => ['required', 'in:super_admin,admin,user'],
        ]);

        User::create($validated);

        AuditLog::record(auth()->user(), 'create', 'user', $validated['email'], ['role' => $validated['role']]);

        return redirect()->back();
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:120', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:10'],
            'role' => ['required', 'in:super_admin,admin,user'],
        ]);

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'] ?? $user->password,
            'role' => $validated['role'],
        ]);

        AuditLog::record(auth()->user(), 'update', 'user', $user->email, ['role' => $validated['role']]);

        return redirect()->back();
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return redirect()->back()->with('error', 'Tidak dapat menghapus akun sendiri.');
        }

        $user->delete();

        AuditLog::record(auth()->user(), 'delete', 'user', $user->email);

        return redirect()->back();
    }
}