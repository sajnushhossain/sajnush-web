<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\SendWhatsAppInquiryNotification;
use App\Models\ActivityLog;
use App\Models\ContactMessage;
use App\Services\WhatsAppCloudApiService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class MessageManagementController extends Controller
{
    public function index(WhatsAppCloudApiService $whatsApp): Response
    {
        Gate::authorize('access-admin');

        $messages = ContactMessage::latest('created_at')->get();

        return Inertia::render('Admin/Messages', [
            'messages' => $messages,
            // Non-sensitive readiness boolean only — never expose tokens, phone IDs, or API config
            'whatsappConfigured' => $whatsApp->isConfigured(),
        ]);
    }

    public function toggleRead(ContactMessage $message): RedirectResponse
    {
        Gate::authorize('access-admin');

        $message->update(['is_read' => ! $message->is_read]);

        $status = $message->is_read ? 'Marked as Read' : 'Marked as Unread';
        ActivityLog::log('Message Status Updated', 'Message', $message->name, $status);

        return redirect()->back()->with('success', "Message status: {$status}");
    }

    public function retryWhatsApp(ContactMessage $message): RedirectResponse
    {
        Gate::authorize('access-admin');

        if ($message->whatsapp_status === ContactMessage::WHATSAPP_SENT) {
            return redirect()->back()->with('success', 'WhatsApp notification was already delivered for this inquiry.');
        }

        $message->forceFill([
            'whatsapp_status' => ContactMessage::WHATSAPP_PENDING,
            'whatsapp_error' => null,
        ])->save();

        try {
            SendWhatsAppInquiryNotification::dispatch($message->id)->afterCommit();
        } catch (Throwable $e) {
            $message->refresh();
            if ($message->whatsapp_status !== ContactMessage::WHATSAPP_SENT) {
                $message->forceFill([
                    'whatsapp_status' => ContactMessage::WHATSAPP_FAILED,
                    'whatsapp_error' => 'Manual retry dispatch failed. Inspect server logs and Meta Cloud API configuration.',
                ])->save();
            }

            Log::error('Admin WhatsApp retry dispatch failed.', [
                'inquiry_id' => $message->id,
                'exception' => $e::class,
            ]);
        }

        ActivityLog::log('WhatsApp Notification Retry', 'Message', $message->name, "Inquiry #{$message->id} queued for WhatsApp retry");

        return redirect()->back()->with('success', "WhatsApp notification retry queued for [{$message->name}].");
    }

    public function destroy(ContactMessage $message): RedirectResponse
    {
        Gate::authorize('access-admin');

        $name = $message->name;
        $message->delete();

        ActivityLog::log('Deleted Message', 'Message', $name, 'Inquiry discarded');

        return redirect()->back()->with('success', "Message from [{$name}] deleted.");
    }
}
