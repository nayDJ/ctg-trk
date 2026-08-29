<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Slider;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SliderAdminController
{
    public function index(): Response
    {
        $canDelete = ! auth()->user()->isUser();
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Sliders', [
            'sliders' => Slider::with('author:id,name')->orderBy('sort_order')->get()->map(function (Slider $slider) use ($canDelete, $isUser) {
                $isOwner = $slider->created_by === auth()->id();

                return array_merge($slider->toArray(), [
                    'image' => asset('storage/' . $slider->image),
                    'can_edit' => $isOwner || ! $isUser,
                    'can_delete' => $canDelete,
                    'is_owner' => $isOwner,
                ]);
            }),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:150'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'link_url' => ['nullable', 'url', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        $slider = Slider::create([
            'title' => $request->input('title'),
            'image' => $request->file('image')->store('cms/sliders', 'public'),
            'link_url' => $request->input('link_url'),
            'sort_order' => $request->input('sort_order', 0),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'slider', (string) $slider->id, ['title' => $slider->title]);

        return redirect()->back();
    }

    public function update(Request $request, Slider $slider): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || (int) $slider->created_by === (int) $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:150'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'link_url' => ['nullable', 'url', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('image')) {
            if ($slider->image) {
                Storage::disk('public')->delete($slider->image);
            }
            $validated['image'] = $request->file('image')->store('cms/sliders', 'public');
        }

        $slider->update([
            'title' => $request->input('title'),
            'image' => $validated['image'] ?? $slider->image,
            'link_url' => $request->input('link_url'),
            'sort_order' => $request->input('sort_order', $slider->sort_order),
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'slider', (string) $slider->id, ['title' => $slider->title]);

        return redirect()->back();
    }

    public function destroy(Request $request, Slider $slider): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        if ($slider->image) {
            Storage::disk('public')->delete($slider->image);
        }
        $slider->delete();

        AuditLog::record(auth()->user(), 'delete', 'slider', (string) $slider->id);

        return redirect()->back();
    }
}