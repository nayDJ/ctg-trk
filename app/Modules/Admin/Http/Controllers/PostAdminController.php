<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PostAdminController
{
    public function index(): Response
    {
        $canDelete = ! auth()->user()->isUser();
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Posts', [
            'posts' => Post::with('author:id,name')->latest('published_at')->get()->map(function (Post $post) use ($canDelete, $isUser) {
                $isOwner = $post->created_by === auth()->id();

                return array_merge($post->toArray(), [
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
            'title' => ['required', 'string', 'max:150'],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cover_credit' => ['nullable', 'string', 'max:150'],
            'is_published' => ['boolean'],
        ]);

        $post = Post::create([
            'title' => $validated['title'],
            'excerpt' => $request->input('excerpt'),
            'body' => $validated['body'],
            'cover_image' => $request->hasFile('cover_image')
                ? $request->file('cover_image')->store('cms/posts', 'public')
                : null,
            'cover_credit' => $request->input('cover_credit'),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'post', (string) $post->id, ['title' => $post->title]);

        return redirect()->back();
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || $post->created_by === $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cover_credit' => ['nullable', 'string', 'max:150'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('cover_image')) {
            if ($post->cover_image) {
                Storage::disk('public')->delete($post->cover_image);
            }
            $validated['cover_image'] = $request->file('cover_image')->store('cms/posts', 'public');
        }

        $post->update([
            'title' => $validated['title'],
            'excerpt' => $request->input('excerpt'),
            'body' => $validated['body'],
            'cover_image' => $validated['cover_image'] ?? $post->cover_image,
            'cover_credit' => $request->input('cover_credit'),
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'post', (string) $post->id, ['title' => $post->title]);

        return redirect()->back();
    }

    public function destroy(Request $request, Post $post): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        if ($post->cover_image) {
            Storage::disk('public')->delete($post->cover_image);
        }
        $post->delete();

        AuditLog::record(auth()->user(), 'delete', 'post', (string) $post->id);

        return redirect()->back();
    }
}