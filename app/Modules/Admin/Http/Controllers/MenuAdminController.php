<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Menu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MenuAdminController
{
    public function index()
    {
        $adminMenus = Menu::with('children')->roots()->where('context', 'admin')->orderBy('sort_order')->get();
        $publicMenus = Menu::with('children')->roots()->where('context', 'public')->orderBy('sort_order')->get();

        return Inertia::render('Admin/Menus/Index', ['adminMenus' => $adminMenus, 'publicMenus' => $publicMenus]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'label' => 'required|string|max:100',
            'href' => 'required|string|max:255',
            'icon' => 'nullable|string|max:50',
            'context' => 'required|string|in:admin,public',
            'parent_id' => 'nullable|exists:menus,id',
            'sort_order' => 'integer|min:0',
            'is_active' => 'boolean',
            'visibility' => 'nullable|array',
            'visibility.*' => 'string|in:super_admin,admin,user',
        ]);

        $menu = Menu::create($validated);

        AuditLog::record($request->user(), 'create', 'Menu', (string) $menu->id, ['label' => $menu->label]);

        return back()->with('success', 'Menu ditambahkan.');
    }

    public function update(Request $request, int $id)
    {
        $menu = Menu::findOrFail($id);

        $validated = $request->validate([
            'label' => 'required|string|max:100',
            'href' => 'required|string|max:255',
            'icon' => 'nullable|string|max:50',
            'context' => 'required|string|in:admin,public',
            'parent_id' => 'nullable|exists:menus,id',
            'sort_order' => 'integer|min:0',
            'is_active' => 'boolean',
            'visibility' => 'nullable|array',
            'visibility.*' => 'string|in:super_admin,admin,user',
        ]);

        // Prevent circular reference
        if ($validated['parent_id'] == $id) {
            $validated['parent_id'] = null;
        }

        $menu->update($validated);

        AuditLog::record($request->user(), 'update', 'Menu', (string) $menu->id, ['label' => $menu->label]);

        return back()->with('success', 'Menu diperbarui.');
    }

    public function destroy(Request $request, int $id)
    {
        $menu = Menu::findOrFail($id);

        AuditLog::record($request->user(), 'delete', 'Menu', (string) $menu->id, ['label' => $menu->label]);

        $menu->delete();

        return back()->with('success', 'Menu dihapus.');
    }

    public function toggle(Request $request, int $id)
    {
        $menu = Menu::findOrFail($id);
        $menu->update(['is_active' => !$menu->is_active]);

        AuditLog::record($request->user(), 'toggle', 'Menu', (string) $menu->id, [
            'label' => $menu->label,
            'is_active' => $menu->is_active,
        ]);

        return back()->with('success', $menu->is_active ? 'Menu diaktifkan.' : 'Menu dinonaktifkan.');
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:menus,id',
            'items.*.sort_order' => 'required|integer|min:0',
            'items.*.parent_id' => 'nullable|exists:menus,id',
        ]);

        DB::transaction(function () use ($validated) {
            foreach ($validated['items'] as $item) {
                Menu::where('id', $item['id'])->update([
                    'sort_order' => $item['sort_order'],
                    'parent_id' => $item['parent_id'],
                ]);
            }
        });

        return back()->with('success', 'Urutan menu diperbarui.');
    }
}
