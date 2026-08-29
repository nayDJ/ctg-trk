<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Message;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MessageAdminController
{
    public function index(): Response
    {
        return Inertia::render('Admin/Messages', [
            'messages' => Message::latest()->get(),
        ]);
    }

    public function markRead(Message $message): RedirectResponse
    {
        if (! $message->is_read) {
            $message->update(['is_read' => true]);
            AuditLog::record(auth()->user(), 'update', 'message', (string) $message->id, ['subject' => $message->subject]);
        }

        return redirect()->back();
    }

    public function destroy(Message $message): RedirectResponse
    {
        $message->delete();
        AuditLog::record(auth()->user(), 'delete', 'message', (string) $message->id);

        return redirect()->back();
    }
}