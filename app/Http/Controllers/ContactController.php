<?php

namespace App\Http\Controllers;

use App\Jobs\SendWhatsAppInquiryNotification;
use App\Models\ActivityLog;
use App\Models\ContactMessage;
use App\Models\PortfolioProfile;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ContactController extends Controller
{
    /**
     * Display the contact coordinates, studio location, and dispatch terminal.
     */
    public function index(): Response
    {
        $profile = PortfolioProfile::current();
        $socialLinks = SocialLink::where('is_active', true)->orderBy('sort_order')->get();
        $settings = SiteSetting::pluck('value', 'key')->all();
        $author = $profile->full_name ?? $settings['author_name'] ?? 'Sajnush Hossain';

        return Inertia::render('Contact', [
            'profile' => $profile,
            'socialLinks' => $socialLinks,
            'settings' => $settings,
            'meta' => [
                'title' => "The Connection · Contact {$author}",
                'description' => "Direct communication channels, verified email, and studio dispatch for {$author}.",
                'keywords' => $settings['seo_keywords'] ?? null,
                'og_image' => $settings['seo_og_image'] ?? $profile->portrait_image ?? null,
                'canonical_url' => route('contact'),
            ],
            'status' => session('status'),
        ]);
    }

    /**
     * Process an incoming inquiry with validation, spam protection, duplicate protection,
     * persistent database storage, and queued server-side WhatsApp Cloud API notification.
     */
    public function submit(Request $request): RedirectResponse
    {
        $confirmationMessage = 'Your inquiry has been successfully submitted. Thank you for reaching out.';

        // 1. Honeypot spam trap — bots filling hidden field are silently discarded without storing spam
        if ($request->filled('website') || $request->filled('company_url')) {
            return back()->with('status', $confirmationMessage);
        }

        // 2. Minimum form interaction time check (if client timestamp supplied, drop sub-800ms bot blasts)
        if ($request->filled('_form_loaded_at') && is_numeric($request->input('_form_loaded_at'))) {
            $elapsedMs = (int) round(microtime(true) * 1000) - (int) $request->input('_form_loaded_at');
            if ($elapsedMs >= 0 && $elapsedMs < 800) {
                return back()->with('status', $confirmationMessage);
            }
        }

        // 3. Strict server-side validation with clear visitor-facing messages
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:150'],
            'discipline' => ['nullable', 'string', 'max:120'],
            'timeline' => ['nullable', 'string', 'max:100'],
            'subject' => ['nullable', 'string', 'max:150'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ], [
            'name.required' => 'Please enter your name.',
            'name.min' => 'Name must be at least 2 characters.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email address.',
            'message.required' => 'Please enter your message before submitting.',
            'message.min' => 'Please include at least 10 characters in your message.',
        ]);

        // 4. Sanitize and normalize UTF-8 input (preserves Bangla Unicode & safe punctuation)
        $cleanName = $this->normalizeInlineText((string) $validated['name']);
        $cleanEmail = mb_strtolower(trim((string) $validated['email']), 'UTF-8');
        $cleanDiscipline = $this->normalizeInlineText((string) ($validated['discipline'] ?? $validated['subject'] ?? 'General Inquiry'));
        $cleanTimeline = $this->normalizeInlineText((string) ($validated['timeline'] ?? 'Immediate / Flexible'));
        $cleanMessage = $this->normalizeMultilineText((string) $validated['message']);

        if (mb_strlen($cleanName, 'UTF-8') < 2) {
            return back()->withErrors(['name' => 'Please enter a valid name.']);
        }

        if (mb_strlen($cleanMessage, 'UTF-8') < 10) {
            return back()->withErrors(['message' => 'Please provide a meaningful message (at least 10 characters).']);
        }

        // Reject common spam link-stuffing patterns (5+ URLs in a single short message)
        if (preg_match_all('#https?://#i', $cleanMessage) >= 5) {
            return back()->withErrors([
                'message' => 'Message contains too many external links and was flagged by spam protection.',
            ]);
        }

        // 5. Duplicate submission protection (10-minute idempotency window on normalized fingerprint)
        $fingerprint = hash('sha256', implode('|', [
            $cleanEmail,
            mb_strtolower($cleanDiscipline ?: 'general inquiry', 'UTF-8'),
            mb_strtolower($cleanMessage, 'UTF-8'),
        ]));

        $recentDuplicate = ContactMessage::where('submission_fingerprint', $fingerprint)
            ->where('created_at', '>=', now()->subMinutes(10))
            ->exists();

        if ($recentDuplicate) {
            return back()->with('status', $confirmationMessage);
        }

        // 6. Persist inquiry transactionally first — inquiry is NEVER lost if WhatsApp API fails
        $msg = DB::transaction(function () use ($cleanName, $cleanEmail, $cleanDiscipline, $cleanTimeline, $cleanMessage, $fingerprint): ContactMessage {
            $inquiry = ContactMessage::create([
                'name' => $cleanName,
                'email' => $cleanEmail,
                'discipline' => $cleanDiscipline ?: 'General Inquiry',
                'timeline' => $cleanTimeline ?: 'Immediate / Flexible',
                'message' => $cleanMessage,
                'submission_fingerprint' => $fingerprint,
                'is_read' => false,
                'is_archived' => false,
                'whatsapp_status' => ContactMessage::WHATSAPP_PENDING,
                'whatsapp_attempts' => 0,
            ]);

            ActivityLog::log('Inbound Contact Inquiry', 'ContactMessage', $inquiry->name, "Discipline: {$inquiry->discipline}");

            return $inquiry;
        });

        // 7. Dispatch queued WhatsApp Cloud API notification after DB commit; never fail visitor response
        try {
            SendWhatsAppInquiryNotification::dispatch($msg->id)->afterCommit();
        } catch (Throwable $e) {
            $msg->refresh();
            if ($msg->whatsapp_status !== ContactMessage::WHATSAPP_SENT) {
                $msg->forceFill([
                    'whatsapp_status' => ContactMessage::WHATSAPP_FAILED,
                    'whatsapp_error' => 'Notification dispatch failed; retained for admin retry.',
                ])->save();
            }

            Log::error('Failed to dispatch WhatsApp inquiry notification job.', [
                'inquiry_id' => $msg->id,
                'exception' => $e::class,
            ]);
        }

        return back()->with('status', $confirmationMessage);
    }

    private function normalizeInlineText(string $value): string
    {
        $stripped = strip_tags($value);
        $normalized = (string) preg_replace('/[\r\n\t]+/u', ' ', $stripped);
        $normalized = (string) preg_replace('/ {2,}/u', ' ', $normalized);

        return trim($normalized);
    }

    private function normalizeMultilineText(string $value): string
    {
        $stripped = strip_tags($value);
        $normalized = str_replace(["\r\n", "\r"], "\n", $stripped);
        $normalized = (string) preg_replace("/\n{3,}/u", "\n\n", $normalized);

        return trim($normalized);
    }
}
