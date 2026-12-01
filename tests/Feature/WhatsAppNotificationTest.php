<?php

use App\Exceptions\WhatsAppDeliveryException;
use App\Jobs\SendWhatsAppInquiryNotification;
use App\Models\ContactMessage;
use App\Models\User;
use App\Services\WhatsAppCloudApiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpClientRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function configureMockWhatsAppCloudApi(): void
{
    Config::set('services.whatsapp.token', 'test-secret-meta-token-xyz');
    Config::set('services.whatsapp.phone_number_id', '109876543210');
    Config::set('services.whatsapp.business_account_id', '998877665544');
    Config::set('services.whatsapp.recipient_number', '8801949387422');
    Config::set('services.whatsapp.template_name', 'portfolio_inquiry_alert');
    Config::set('services.whatsapp.template_language', 'en_US');
    Config::set('services.whatsapp.template_parameter_format', 'named');
    Config::set('services.whatsapp.api_version', 'v22.0');
    Config::set('services.whatsapp.graph_url', 'https://graph.facebook.com');
}

test('1. valid inquiry saves to database, dispatches queued after-commit job, and delivers via official Meta Cloud API', function () {
    configureMockWhatsAppCloudApi();

    Http::fake([
        'https://graph.facebook.com/v22.0/109876543210/messages' => Http::response([
            'messaging_product' => 'whatsapp',
            'contacts' => [['input' => '8801949387422', 'wa_id' => '8801949387422']],
            'messages' => [['id' => 'wamid.HBgNODgwMTk0OTM4NzQyMhUCABIYFjNB']],
        ], 200),
    ]);

    $response = $this->post(route('contact.submit'), [
        'name' => 'Julian Alvarez',
        'email' => 'julian@studio.example',
        'discipline' => 'Full-Stack Architecture & Engineering',
        'message' => 'We need a Laravel 13 and Three.js architectural portfolio platform.',
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 5000,
    ]);

    $response->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'Your inquiry has been successfully submitted. Thank you for reaching out.');

    // Visitor confirmation must never mention WhatsApp or leak tokens
    expect((string) session('status'))->not->toContain('WhatsApp');
    expect((string) session('status'))->not->toContain('test-secret-meta-token-xyz');

    $inquiry = ContactMessage::firstOrFail();
    expect($inquiry->name)->toBe('Julian Alvarez');
    expect($inquiry->email)->toBe('julian@studio.example');
    expect($inquiry->discipline)->toBe('Full-Stack Architecture & Engineering');
    expect($inquiry->whatsapp_status)->toBe(ContactMessage::WHATSAPP_SENT);
    expect($inquiry->whatsapp_message_id)->toBe('wamid.HBgNODgwMTk0OTM4NzQyMhUCABIYFjNB');
    expect($inquiry->whatsapp_attempts)->toBe(1);
    expect($inquiry->whatsapp_error)->toBeNull();
    expect($inquiry->whatsapp_sent_at)->not->toBeNull();

    Http::assertSent(function (HttpClientRequest $req) {
        $data = $req->data();

        return $req->url() === 'https://graph.facebook.com/v22.0/109876543210/messages'
            && $req->hasHeader('Authorization', 'Bearer test-secret-meta-token-xyz')
            && $data['messaging_product'] === 'whatsapp'
            && $data['to'] === '8801949387422'
            && $data['type'] === 'template'
            && $data['template']['name'] === 'portfolio_inquiry_alert'
            && $data['template']['components'][0]['parameters'][0]['text'] === 'Julian Alvarez'
            && $data['template']['components'][0]['parameters'][1]['text'] === 'julian@studio.example'
            && $data['template']['components'][0]['parameters'][2]['text'] === 'Full-Stack Architecture & Engineering';
    });

    // Verify canonical message preview matches required SAJNUSH PORTFOLIO format
    $preview = app(WhatsAppCloudApiService::class)->formatCanonicalMessage($inquiry);
    expect($preview)
        ->toContain('NEW INQUIRY — SAJNUSH PORTFOLIO')
        ->toContain('NAME: Julian Alvarez')
        ->toContain('EMAIL: julian@studio.example')
        ->toContain('DISCIPLINE: Full-Stack Architecture & Engineering')
        ->toContain('SOURCE: sajnushhossain.info');
});

test('2 & 3. invalid email and empty fields fail server-side validation without saving or queueing notifications', function () {
    Queue::fake();

    // Empty fields
    $this->post(route('contact.submit'), [
        'name' => '',
        'email' => '',
        'discipline' => '',
        'message' => '',
    ])->assertSessionHasErrors(['name', 'email', 'message']);

    // Invalid email
    $this->post(route('contact.submit'), [
        'name' => 'Valid Name',
        'email' => 'not-an-email-address',
        'discipline' => 'Engineering',
        'message' => 'This inquiry has enough characters but an invalid email.',
    ])->assertSessionHasErrors(['email']);

    expect(ContactMessage::count())->toBe(0);
    Queue::assertNotPushed(SendWhatsAppInquiryNotification::class);
});

test('4 & 5. Bangla Unicode text and special characters are preserved cleanly and normalized for Meta Cloud API templates', function () {
    configureMockWhatsAppCloudApi();

    Http::fake([
        'https://graph.facebook.com/*' => Http::response([
            'messaging_product' => 'whatsapp',
            'messages' => [['id' => 'wamid.bangla-test-001']],
        ], 200),
    ]);

    $banglaName = 'সজনুশ অতিথি — O\'Brien & Co.';
    $banglaMessage = "নমস্কার! আমরা একটি Laravel + 3D ওয়েবসাইট বানাতে চাই।\n\nBudget: \$5,000 (Q1/Q2) & custom photography — \"high priority\"!";

    $this->post(route('contact.submit'), [
        'name' => $banglaName,
        'email' => 'bangla@visitor.example',
        'discipline' => 'Documentary & Web (3D)',
        'message' => $banglaMessage,
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 3000,
    ])->assertSessionHasNoErrors()->assertRedirect();

    $inquiry = ContactMessage::firstOrFail();
    expect($inquiry->name)->toBe($banglaName);
    expect($inquiry->message)->toContain('নমস্কার! আমরা একটি Laravel + 3D ওয়েবসাইট বানাতে চাই।');
    expect($inquiry->message)->toContain('$5,000 (Q1/Q2) & custom photography');
    expect($inquiry->whatsapp_status)->toBe(ContactMessage::WHATSAPP_SENT);

    // Ensure Meta template text parameters contain zero disallowed newlines or tabs
    Http::assertSent(function (HttpClientRequest $req) {
        $params = $req->data()['template']['components'][0]['parameters'];
        $msgParam = $params[3]['text'];

        return str_contains($msgParam, 'নমস্কার!')
            && ! str_contains($msgParam, "\n")
            && ! str_contains($msgParam, "\t")
            && ! str_contains($msgParam, '    ');
    });
});

test('6. API authentication failure (HTTP 401 / code 190) preserves inquiry, marks failed safely, and never leaks secrets', function () {
    configureMockWhatsAppCloudApi();

    Http::fake([
        'https://graph.facebook.com/*' => Http::response([
            'error' => [
                'message' => 'Error validating access token: Session has expired.',
                'type' => 'OAuthException',
                'code' => 190,
            ],
        ], 401),
    ]);

    $this->post(route('contact.submit'), [
        'name' => 'Auth Failure Tester',
        'email' => 'auth-fail@example.com',
        'discipline' => 'Architecture',
        'message' => 'Testing resilience when Meta Cloud API returns HTTP 401.',
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 3000,
    ])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'Your inquiry has been successfully submitted. Thank you for reaching out.')
        ->assertRedirect();

    $inquiry = ContactMessage::firstOrFail();
    expect($inquiry->whatsapp_status)->toBe(ContactMessage::WHATSAPP_FAILED);
    expect($inquiry->whatsapp_attempts)->toBe(1);
    expect($inquiry->whatsapp_error)->toContain('HTTP 401');
    expect($inquiry->whatsapp_error)->toContain('code 190');
    expect($inquiry->whatsapp_error)->not->toContain('test-secret-meta-token-xyz');
});

test('7. transient WhatsApp delivery failure and unconfigured credentials retain inquiry without data loss', function () {
    Http::fake([
        'https://graph.facebook.com/*' => Http::response([
            'error' => [
                'message' => 'Service temporarily unavailable',
                'type' => 'GraphMethodException',
                'code' => 2,
            ],
        ], 503),
    ]);

    // Case A: Unconfigured credentials mark status as unconfigured cleanly without making HTTP calls
    Config::set('services.whatsapp.token', '');
    Config::set('services.whatsapp.phone_number_id', '');
    Config::set('services.whatsapp.template_name', '');

    $this->post(route('contact.submit'), [
        'name' => 'Unconfigured Tester',
        'email' => 'unconfigured@example.com',
        'discipline' => 'General Inquiry',
        'message' => 'Testing inquiry persistence before Meta API keys are configured.',
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 3000,
    ])->assertSessionHasNoErrors()->assertRedirect();

    Http::assertNothingSent();
    $unconfigured = ContactMessage::where('email', 'unconfigured@example.com')->firstOrFail();
    expect($unconfigured->whatsapp_status)->toBe(ContactMessage::WHATSAPP_UNCONFIGURED);

    // Case B: Configured API returning HTTP 503 marks inquiry failed while keeping DB record intact
    configureMockWhatsAppCloudApi();

    $this->post(route('contact.submit'), [
        'name' => 'Outage Tester',
        'email' => 'outage@example.com',
        'discipline' => 'Engineering',
        'message' => 'Testing inquiry persistence during a transient Meta 503 outage.',
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 3000,
    ])->assertSessionHasNoErrors()->assertRedirect();

    $failed = ContactMessage::where('email', 'outage@example.com')->firstOrFail();
    expect($failed->whatsapp_status)->toBe(ContactMessage::WHATSAPP_FAILED);
    expect($failed->whatsapp_sent_at)->toBeNull();
});

test('8. queue retry configuration and authorized admin retry endpoint recover failed notifications cleanly', function () {
    configureMockWhatsAppCloudApi();

    $inquiry = ContactMessage::create([
        'name' => 'Retry Client',
        'email' => 'retry@example.com',
        'discipline' => '3D Website',
        'message' => 'Testing automatic queue backoff and admin manual retry.',
        'whatsapp_status' => ContactMessage::WHATSAPP_FAILED,
        'whatsapp_attempts' => 1,
        'whatsapp_error' => 'Meta API HTTP 503: Temporary outage',
    ]);

    // Verify job retry/backoff/afterCommit contract and retryable exception behavior
    $job = new SendWhatsAppInquiryNotification($inquiry->id);
    expect($job->tries)->toBe(3);
    expect($job->afterCommit)->toBeTrue();
    expect($job->backoff())->toBe([10, 60, 300]);

    Http::fakeSequence('https://graph.facebook.com/*')
        ->push(['error' => ['message' => 'Temporary 503', 'code' => 2]], 503)
        ->push(['messaging_product' => 'whatsapp', 'messages' => [['id' => 'wamid.retry-success-99']]], 200);

    // First attempt throws retryable WhatsAppDeliveryException so queue retries
    expect(fn () => $job->handle(app(WhatsAppCloudApiService::class)))
        ->toThrow(WhatsAppDeliveryException::class);

    expect($inquiry->fresh()->whatsapp_status)->toBe(ContactMessage::WHATSAPP_FAILED);

    // Unauthorized guest / non-admin cannot trigger retry endpoint
    $nonAdmin = User::factory()->create(['is_admin' => false]);
    $this->post(route('admin.messages.retry-whatsapp', $inquiry))->assertRedirect('/admin/login');
    $this->actingAs($nonAdmin)->post(route('admin.messages.retry-whatsapp', $inquiry))->assertForbidden();

    // Authorized admin triggers manual retry -> succeeds on next Meta API response
    $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
    $this->actingAs($admin)
        ->post(route('admin.messages.retry-whatsapp', $inquiry))
        ->assertRedirect()
        ->assertSessionHas('success');

    $inquiry->refresh();
    expect($inquiry->whatsapp_status)->toBe(ContactMessage::WHATSAPP_SENT);
    expect($inquiry->whatsapp_message_id)->toBe('wamid.retry-success-99');
    expect($inquiry->whatsapp_error)->toBeNull();

    // Admin Messages UI exposes status safely without leaking API secrets
    $this->actingAs($admin)
        ->get(route('admin.messages.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Messages')
            ->where('whatsappConfigured', true)
            ->where('messages.0.whatsapp_status', ContactMessage::WHATSAPP_SENT)
        )
        ->assertDontSee('test-secret-meta-token-xyz');
});

test('9. duplicate inquiry submissions within 10 minutes are deduplicated without creating duplicate rows or notifications', function () {
    Queue::fake();

    $payload = [
        'name' => 'Duplicate Clicker',
        'email' => 'dup@example.com',
        'discipline' => 'Full-Stack Architecture & Engineering',
        'message' => 'This inquiry was accidentally clicked twice in rapid succession.',
        '_form_loaded_at' => (int) round(microtime(true) * 1000) - 4000,
    ];

    $this->post(route('contact.submit'), $payload)
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status');

    $this->post(route('contact.submit'), $payload)
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status');

    expect(ContactMessage::count())->toBe(1);
    Queue::assertPushed(SendWhatsAppInquiryNotification::class, 1);
});

test('10. public contact page and homepage never expose wa.me links or WhatsApp API secrets', function () {
    configureMockWhatsAppCloudApi();

    $this->get(route('contact'))
        ->assertOk()
        ->assertDontSee('wa.me')
        ->assertDontSee('test-secret-meta-token-xyz')
        ->assertDontSee('109876543210');

    $this->get(route('home'))
        ->assertOk()
        ->assertDontSee('wa.me')
        ->assertDontSee('test-secret-meta-token-xyz')
        ->assertDontSee('109876543210');
});
