<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Complaint\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController
{
    public function index(): Response
    {
        return Inertia::render('Admin/Categories/Index', [
            'categories' => Category::withCount('complaints')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'slug' => ['nullable', 'string', 'max:60'],
            'is_active' => ['boolean'],
        ]);

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => $request->input('slug') ?: Str::slug($validated['name']),
            'is_active' => $request->boolean('is_active', true),
        ]);

        AuditLog::record(auth()->user(), 'create', 'category', (string) $category->id, ['name' => $category->name]);

        return redirect()->back();
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'slug' => ['nullable', 'string', 'max:60'],
            'is_active' => ['boolean'],
        ]);

        $category->update([
            'name' => $validated['name'],
            'slug' => $request->input('slug') ?: Str::slug($validated['name']),
            'is_active' => $request->boolean('is_active'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'category', (string) $category->id, ['name' => $category->name]);

        return redirect()->back();
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->complaints()->exists()) {
            return redirect()->back()->with('error', 'Kategori masih digunakan oleh pengaduan.');
        }

        $category->delete();

        AuditLog::record(auth()->user(), 'delete', 'category', (string) $category->id);

        return redirect()->back();
    }
}