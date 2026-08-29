<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ServiceAdminController
{
    public function index(): Response
    {
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Services', [
            'services' => Service::orderBy('name')->get()->map(function (Service $service) use ($isUser) {
                $isOwner = $service->created_by === auth()->id();

                return array_merge($service->toArray(), [
                    'can_edit' => $isOwner || ! $isUser,
                    'can_delete' => ! $isUser,
                    'is_owner' => $isOwner,
                ]);
            }),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'requirements' => ['nullable', 'string'],
            'procedure' => ['nullable', 'string'],
            'estimated_time' => ['nullable', 'string', 'max:100'],
            'form_url' => ['nullable', 'url', 'max:255'],
            'is_active' => ['boolean'],
        ]);

        $service = Service::create([
            ...$validated,
            'slug' => $request->input('slug') ?: Str::slug($validated['name']),
            'is_active' => $request->boolean('is_active', true),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'service', (string) $service->id, ['name' => $service->name]);

        return redirect()->back();
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || $service->created_by === $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'requirements' => ['nullable', 'string'],
            'procedure' => ['nullable', 'string'],
            'estimated_time' => ['nullable', 'string', 'max:100'],
            'form_url' => ['nullable', 'url', 'max:255'],
            'is_active' => ['boolean'],
        ]);

        $service->update([
            ...$validated,
            'slug' => $request->input('slug') ?: Str::slug($validated['name']),
            'is_active' => $request->boolean('is_active'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'service', (string) $service->id, ['name' => $service->name]);

        return redirect()->back();
    }

    public function destroy(Request $request, Service $service): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        $service->delete();

        AuditLog::record(auth()->user(), 'delete', 'service', (string) $service->id);

        return redirect()->back();
    }
}