<?php

namespace App\Jobs;

use App\Exceptions\WhatsAppDeliveryException;
use App\Models\ContactMessage;
use App\Services\WhatsAppCloudApiService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Throwable;

class SendWhatsAppInquiryNotification implements ShouldQueue
{
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 3;

    public function __construct(public readonly int $contactMessageId)
    {
        $this->afterCommit();
    }

    /**
     * Exponential retry backoff in seconds for transient Meta API / network errors.
     *
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [10, 60, 300];
    }

    public function handle(WhatsAppCloudApiService $whatsApp): void
    {
        $inquiry = ContactMessage::find($this->contactMessageId);

        if (! $inquiry) {
            return;
        }

        // Idempotent guard: never send duplicate WhatsApp notifications for an already-sent inquiry
        if ($inquiry->whatsapp_status === ContactMessage::WHATSAPP_SENT) {
            return;
        }

        $inquiry->forceFill([
            'whatsapp_attempts' => ((int) $inquiry->whatsapp_attempts) + 1,
            'whatsapp_last_attempt_at' => now(),
        ])->save();

        if (! $whatsApp->isConfigured()) {
            $missing = $whatsApp->missingConfigurationKeys();
            $inquiry->forceFill([
                'whatsapp_status' => ContactMessage::WHATSAPP_UNCONFIGURED,
                'whatsapp_error' => 'WhatsApp Cloud API credentials or approved template not configured.',
            ])->save();

            Log::warning('WhatsApp inquiry notification skipped because Cloud API is not configured.', [
                'inquiry_id' => $inquiry->id,
                'missing_keys' => $missing,
            ]);

            return;
        }

        try {
            $result = $whatsApp->sendInquiryNotification($inquiry);

            $inquiry->forceFill([
                'whatsapp_status' => ContactMessage::WHATSAPP_SENT,
                'whatsapp_message_id' => $result['message_id'],
                'whatsapp_error' => null,
                'whatsapp_sent_at' => now(),
            ])->save();
        } catch (WhatsAppDeliveryException $e) {
            $inquiry->forceFill([
                'whatsapp_status' => ContactMessage::WHATSAPP_FAILED,
                'whatsapp_error' => mb_substr($e->getMessage(), 0, 480),
            ])->save();

            // Log strictly safe metadata — never log API tokens, visitor email, or message text
            Log::error('WhatsApp Cloud API notification failed.', [
                'inquiry_id' => $inquiry->id,
                'http_status' => $e->httpStatus,
                'error_code' => $e->errorCode,
                'retryable' => $e->isRetryable(),
                'attempt' => $inquiry->whatsapp_attempts,
            ]);

            if (! $e->isRetryable()) {
                $this->fail($e);

                return;
            }

            throw $e;
        }
    }

    public function failed(?Throwable $exception): void
    {
        $inquiry = ContactMessage::find($this->contactMessageId);
        if (! $inquiry || $inquiry->whatsapp_status === ContactMessage::WHATSAPP_SENT) {
            return;
        }

        $safeError = $exception instanceof WhatsAppDeliveryException
            ? mb_substr($exception->getMessage(), 0, 480)
            : 'WhatsApp notification failed after retry attempts.';

        $inquiry->forceFill([
            'whatsapp_status' => ContactMessage::WHATSAPP_FAILED,
            'whatsapp_error' => $safeError,
        ])->save();
    }
}
