<?php

namespace App\Services;

use App\Exceptions\WhatsAppDeliveryException;
use App\Models\ContactMessage;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class WhatsAppCloudApiService
{
    /**
     * Determine whether all mandatory Meta WhatsApp Business Cloud API settings are configured.
     */
    public function isConfigured(): bool
    {
        return count($this->missingConfigurationKeys()) === 0;
    }

    /**
     * List the names of any missing required environment settings (never returns secret values).
     *
     * @return array<int, string>
     */
    public function missingConfigurationKeys(): array
    {
        $missing = [];

        if (trim((string) config('services.whatsapp.token', '')) === '') {
            $missing[] = 'WHATSAPP_CLOUD_API_TOKEN';
        }
        if (trim((string) config('services.whatsapp.phone_number_id', '')) === '') {
            $missing[] = 'WHATSAPP_PHONE_NUMBER_ID';
        }
        if ($this->normalizeRecipientNumber((string) config('services.whatsapp.recipient_number', '')) === '') {
            $missing[] = 'WHATSAPP_RECIPIENT_NUMBER';
        }
        if (trim((string) config('services.whatsapp.template_name', '')) === '') {
            $missing[] = 'WHATSAPP_TEMPLATE_NAME';
        }
        if (trim((string) config('services.whatsapp.api_version', '')) === '') {
            $missing[] = 'WHATSAPP_API_VERSION';
        }

        return $missing;
    }

    /**
     * Format the canonical WhatsApp notification body corresponding to the approved Meta template.
     */
    public function formatCanonicalMessage(ContactMessage $inquiry): string
    {
        $name = $this->sanitizeDisplayValue((string) $inquiry->name, 120);
        $email = $this->sanitizeDisplayValue((string) $inquiry->email, 160);
        $discipline = $this->sanitizeDisplayValue((string) ($inquiry->discipline ?: 'General Inquiry'), 120);
        $message = trim((string) $inquiry->message);

        return implode("\n\n", [
            'NEW INQUIRY — SAJNUSH PORTFOLIO',
            'A new visitor has contacted your portfolio.',
            "NAME: {$name}",
            "EMAIL: {$email}",
            "DISCIPLINE: {$discipline}",
            "MESSAGE:\n{$message}",
            'SOURCE: sajnushhossain.info',
        ]);
    }

    /**
     * Build the official Meta WhatsApp Business Cloud API approved template payload.
     *
     * @return array<string, mixed>
     */
    public function buildTemplatePayload(ContactMessage $inquiry): array
    {
        $recipient = $this->normalizeRecipientNumber((string) config('services.whatsapp.recipient_number', ''));
        $templateName = trim((string) config('services.whatsapp.template_name', ''));
        $languageCode = trim((string) config('services.whatsapp.template_language', 'en_US')) ?: 'en_US';
        $parameterFormat = strtolower(trim((string) config('services.whatsapp.template_parameter_format', 'named')));

        $values = [
            'name' => $this->sanitizeTemplateParameter((string) $inquiry->name, 120),
            'email' => $this->sanitizeTemplateParameter((string) $inquiry->email, 160),
            'discipline' => $this->sanitizeTemplateParameter((string) ($inquiry->discipline ?: 'General Inquiry'), 120),
            'message' => $this->sanitizeTemplateParameter((string) $inquiry->message, 900),
        ];

        $parameters = [];
        foreach ($values as $paramName => $textValue) {
            $param = [
                'type' => 'text',
                'text' => $textValue !== '' ? $textValue : '-',
            ];

            if ($parameterFormat !== 'positional') {
                $param['parameter_name'] = $paramName;
            }

            $parameters[] = $param;
        }

        return [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $recipient,
            'type' => 'template',
            'template' => [
                'name' => $templateName,
                'language' => [
                    'code' => $languageCode,
                ],
                'components' => [
                    [
                        'type' => 'body',
                        'parameters' => $parameters,
                    ],
                ],
            ],
        ];
    }

    /**
     * Send an inquiry notification via the official Meta WhatsApp Business Cloud API.
     *
     * @return array{message_id: string|null, status: int}
     *
     * @throws WhatsAppDeliveryException
     */
    public function sendInquiryNotification(ContactMessage $inquiry): array
    {
        if (! $this->isConfigured()) {
            throw new WhatsAppDeliveryException(
                'Meta WhatsApp Cloud API is not fully configured.',
                retryable: false,
                httpStatus: null,
                errorCode: 'UNCONFIGURED',
            );
        }

        $token = trim((string) config('services.whatsapp.token', ''));
        $phoneNumberId = trim((string) config('services.whatsapp.phone_number_id', ''));
        $apiVersion = trim((string) config('services.whatsapp.api_version', 'v22.0'));
        $graphBase = rtrim(trim((string) config('services.whatsapp.graph_url', 'https://graph.facebook.com')), '/');
        $timeout = max(3, (int) config('services.whatsapp.timeout', 15));

        $endpoint = "{$graphBase}/{$apiVersion}/{$phoneNumberId}/messages";
        $payload = $this->buildTemplatePayload($inquiry);

        try {
            $response = Http::withToken($token)
                ->acceptJson()
                ->asJson()
                ->timeout($timeout)
                ->post($endpoint, $payload);
        } catch (ConnectionException $e) {
            throw new WhatsAppDeliveryException(
                'Network timeout or connection failure reaching Meta Cloud API.',
                retryable: true,
                httpStatus: null,
                errorCode: 'CONNECTION_ERROR',
                previous: $e,
            );
        }

        $status = $response->status();
        /** @var array<string, mixed> $body */
        $body = $response->json() ?? [];

        if ($response->successful()) {
            $messages = is_array($body['messages'] ?? null) ? $body['messages'] : [];
            $first = is_array($messages[0] ?? null) ? $messages[0] : [];
            $messageId = isset($first['id']) && is_string($first['id']) ? $first['id'] : null;

            return [
                'message_id' => $messageId,
                'status' => $status,
            ];
        }

        /** @var array<string, mixed> $errorObj */
        $errorObj = is_array($body['error'] ?? null) ? $body['error'] : [];
        $metaCode = isset($errorObj['code']) ? (string) $errorObj['code'] : null;
        $metaType = isset($errorObj['type']) && is_string($errorObj['type']) ? $errorObj['type'] : null;
        $metaMessage = isset($errorObj['message']) && is_string($errorObj['message'])
            ? mb_substr(trim(strip_tags($errorObj['message'])), 0, 220)
            : 'Meta Cloud API rejected the notification request.';

        // 401/403 authentication errors and 190 invalid OAuth token errors are non-retryable.
        $isAuthError = in_array($status, [401, 403], true) || $metaCode === '190';
        // 400-series client/template errors (other than 429 rate limit) are non-retryable.
        $isRetryable = ! $isAuthError && ($status === 429 || $status >= 500 || $status === 0);

        $safeSummary = sprintf(
            'Meta API HTTP %d%s%s: %s',
            $status,
            $metaCode !== null ? " (code {$metaCode})" : '',
            $metaType !== null ? " [{$metaType}]" : '',
            $metaMessage
        );

        throw new WhatsAppDeliveryException(
            mb_substr($safeSummary, 0, 480),
            retryable: $isRetryable,
            httpStatus: $status,
            errorCode: $metaCode,
        );
    }

    /**
     * Normalize an international phone number to digits only (E.164 without leading +).
     */
    public function normalizeRecipientNumber(string $number): string
    {
        return (string) preg_replace('/[^0-9]/', '', trim($number));
    }

    /**
     * Sanitize a value for Meta WhatsApp Cloud API template body parameters.
     * Meta forbids newlines, tabs, and 4+ consecutive spaces inside template text parameters,
     * while preserving full UTF-8 (including Bangla script) and safe punctuation.
     */
    public function sanitizeTemplateParameter(string $value, int $maxLength): string
    {
        $clean = strip_tags($value);
        // Replace newlines, carriage returns, and tabs with single spaces
        $clean = (string) preg_replace('/[\r\n\t]+/u', ' ', $clean);
        // Collapse 2+ consecutive spaces into a single space (Meta rejects >3 consecutive spaces)
        $clean = (string) preg_replace('/ {2,}/u', ' ', $clean);
        $clean = trim($clean);

        if (mb_strlen($clean, 'UTF-8') > $maxLength) {
            return rtrim(mb_substr($clean, 0, $maxLength - 1, 'UTF-8')).'…';
        }

        return $clean;
    }

    private function sanitizeDisplayValue(string $value, int $maxLength): string
    {
        $clean = trim(strip_tags($value));

        return mb_strlen($clean, 'UTF-8') > $maxLength
            ? mb_substr($clean, 0, $maxLength, 'UTF-8')
            : $clean;
    }
}
