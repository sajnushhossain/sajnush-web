<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Non-destructively extend contact_messages with WhatsApp Cloud API delivery tracking
     * and duplicate-submission fingerprint protection.
     */
    public function up(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            if (! Schema::hasColumn('contact_messages', 'submission_fingerprint')) {
                $table->string('submission_fingerprint', 64)->nullable()->index()->after('message');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_status')) {
                $table->string('whatsapp_status', 32)->default('pending')->index()->after('is_archived');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_message_id')) {
                $table->string('whatsapp_message_id', 191)->nullable()->after('whatsapp_status');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_attempts')) {
                $table->unsignedSmallInteger('whatsapp_attempts')->default(0)->after('whatsapp_message_id');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_error')) {
                $table->string('whatsapp_error', 500)->nullable()->after('whatsapp_attempts');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_sent_at')) {
                $table->timestamp('whatsapp_sent_at')->nullable()->after('whatsapp_error');
            }
            if (! Schema::hasColumn('contact_messages', 'whatsapp_last_attempt_at')) {
                $table->timestamp('whatsapp_last_attempt_at')->nullable()->after('whatsapp_sent_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            $columns = [
                'submission_fingerprint',
                'whatsapp_status',
                'whatsapp_message_id',
                'whatsapp_attempts',
                'whatsapp_error',
                'whatsapp_sent_at',
                'whatsapp_last_attempt_at',
            ];

            foreach ($columns as $column) {
                if (Schema::hasColumn('contact_messages', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
