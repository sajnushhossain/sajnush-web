import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    Mail,
    MailOpen,
    Trash2,
    Reply,
    Clock,
    RefreshCw,
    CheckCircle2,
    AlertTriangle,
} from 'lucide-react';

interface ContactMessage {
    id: number;
    name: string;
    email: string;
    discipline: string | null;
    timeline: string | null;
    message: string;
    is_read: boolean;
    is_archived: boolean;
    whatsapp_status?: 'pending' | 'sent' | 'failed' | 'unconfigured';
    whatsapp_attempts?: number;
    whatsapp_error?: string | null;
    whatsapp_sent_at?: string | null;
    whatsapp_last_attempt_at?: string | null;
    created_at: string;
}

interface MessagesProps {
    messages: ContactMessage[];
    whatsappConfigured?: boolean;
}

const WHATSAPP_STATUS_META: Record<
    string,
    { label: string; badgeClass: string }
> = {
    sent: {
        label: 'WhatsApp Sent',
        badgeClass: 'border-emerald-900/60 bg-emerald-950/40 text-emerald-300',
    },
    pending: {
        label: 'WhatsApp Pending',
        badgeClass: 'border-amber-900/60 bg-amber-950/40 text-amber-300',
    },
    failed: {
        label: 'WhatsApp Failed',
        badgeClass: 'border-rose-900/60 bg-rose-950/40 text-rose-300',
    },
    unconfigured: {
        label: 'WhatsApp Not Configured',
        badgeClass: 'border-[#333333] bg-[#1a1a1a] text-[#a1a1aa]',
    },
};

export default function Messages({
    messages,
    whatsappConfigured = false,
}: MessagesProps) {
    const [deleteMessage, setDeleteMessage] = useState<ContactMessage | null>(
        null,
    );
    const [retryingId, setRetryingId] = useState<number | null>(null);

    const toggleReadForm = useForm();
    const retryForm = useForm();
    const deleteForm = useForm();

    const handleToggleRead = (id: number) => {
        toggleReadForm.post(`/admin/messages/${id}/toggle-read`, {
            preserveScroll: true,
        });
    };

    const handleRetryWhatsApp = (id: number) => {
        setRetryingId(id);
        retryForm.post(`/admin/messages/${id}/retry-whatsapp`, {
            preserveScroll: true,
            onFinish: () => setRetryingId(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteMessage) return;
        deleteForm.delete(`/admin/messages/${deleteMessage.id}`, {
            onSuccess: () => setDeleteMessage(null),
        });
    };

    const unreadCount = messages.filter((m) => !m.is_read).length;

    return (
        <ControlRoomLayout
            title="Contact Inquiries & Messages"
            subtitle={`${messages.length} inquiries received · ${unreadCount} unread.`}
        >
            <Head title="Messages — Sajnush Control Room" />

            <div className="space-y-4">
                {!whatsappConfigured && (
                    <div className="flex items-start gap-3 rounded-lg border border-amber-900/50 bg-[#17130c] p-4 font-mono text-xs text-amber-200/90">
                        <AlertTriangle
                            size={15}
                            className="mt-0.5 shrink-0 text-amber-400"
                        />
                        <div className="space-y-1">
                            <p className="font-semibold tracking-wider uppercase">
                                WhatsApp Cloud API Configuration Pending
                            </p>
                            <p className="text-[11px] leading-relaxed text-[#c4b89c]">
                                Server-side WhatsApp notifications require valid
                                Meta Cloud API environment variables and an
                                approved message template in your server{' '}
                                <code>.env</code>. All inquiries continue to be
                                stored safely here and can be retried once
                                configured.
                            </p>
                        </div>
                    </div>
                )}

                {messages.length === 0 ? (
                    <div className="space-y-2 rounded-lg border border-[#242424] bg-[#111111] p-12 text-center">
                        <Mail size={32} className="mx-auto text-[#555555]" />
                        <h3 className="font-mono text-sm text-[#8e8e93]">
                            Inbox Clean
                        </h3>
                        <p className="font-mono text-xs text-[#555555]">
                            No incoming client inquiries in the message queue.
                        </p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const waStatus = msg.whatsapp_status || 'pending';
                        const statusMeta =
                            WHATSAPP_STATUS_META[waStatus] ??
                            WHATSAPP_STATUS_META.pending;
                        const canRetry = waStatus !== 'sent';

                        return (
                            <div
                                key={msg.id}
                                className={`space-y-3 rounded-lg border p-4 transition-all sm:p-6 ${
                                    !msg.is_read
                                        ? 'border-[#383838] bg-[#141414] shadow-sm'
                                        : 'border-[#242424] bg-[#111111]'
                                }`}
                            >
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div className="flex min-w-0 items-start gap-3 sm:items-center">
                                        <div
                                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full sm:mt-0 ${
                                                !msg.is_read
                                                    ? 'animate-pulse bg-amber-400'
                                                    : 'bg-transparent'
                                            }`}
                                        />
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-sm font-medium wrap-break-word text-[#f4f4f5]">
                                                    {msg.name}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase ${statusMeta.badgeClass}`}
                                                >
                                                    {waStatus === 'sent' && (
                                                        <CheckCircle2
                                                            size={10}
                                                        />
                                                    )}
                                                    <span>
                                                        {statusMeta.label}
                                                    </span>
                                                </span>
                                            </div>
                                            <div className="font-mono text-[11px] wrap-break-word text-[#8e8e93]">
                                                <a
                                                    href={`mailto:${msg.email}`}
                                                    className="break-all transition-colors hover:text-white"
                                                >
                                                    {msg.email}
                                                </a>
                                                {msg.discipline &&
                                                    ` · ${msg.discipline}`}
                                                {msg.timeline &&
                                                    ` · Timeline: ${msg.timeline}`}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                                        {canRetry && (
                                            <button
                                                type="button"
                                                disabled={
                                                    retryForm.processing &&
                                                    retryingId === msg.id
                                                }
                                                onClick={() =>
                                                    handleRetryWhatsApp(msg.id)
                                                }
                                                className="flex items-center gap-1.5 rounded border border-[#2f2f2f] bg-[#1a1a1a] px-2.5 py-1 font-mono text-[11px] text-[#e4e4e7] transition-colors hover:border-[#4a4a4a] hover:bg-[#242424] hover:text-white disabled:opacity-50"
                                            >
                                                <RefreshCw
                                                    size={12}
                                                    className={
                                                        retryForm.processing &&
                                                        retryingId === msg.id
                                                            ? 'animate-spin'
                                                            : ''
                                                    }
                                                />
                                                <span>Retry Notification</span>
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleToggleRead(msg.id)
                                            }
                                            className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                        >
                                            {msg.is_read ? (
                                                <Mail size={12} />
                                            ) : (
                                                <MailOpen size={12} />
                                            )}
                                            <span>
                                                {msg.is_read
                                                    ? 'Mark Unread'
                                                    : 'Mark Read'}
                                            </span>
                                        </button>
                                        <a
                                            href={`mailto:${msg.email}?subject=RE: Portfolio Inquiry - ${encodeURIComponent(msg.discipline || 'Collaboration')}`}
                                            className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                        >
                                            <Reply size={12} />
                                            <span>Reply</span>
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDeleteMessage(msg)
                                            }
                                            className="rounded border border-[#262626] bg-[#171717] p-1.5 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                            title="Delete Message"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>

                                <p className="font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-line text-[#a0a0a5] sm:pl-5">
                                    {msg.message}
                                </p>

                                {msg.whatsapp_error && waStatus !== 'sent' && (
                                    <div className="rounded border border-rose-950/60 bg-[#160f10] px-3 py-2 font-mono text-[11px] text-rose-300/90 sm:ml-5">
                                        Delivery note: {msg.whatsapp_error}
                                    </div>
                                )}

                                <div className="flex flex-col justify-between gap-1.5 border-t border-[#1a1a1a] pt-2 font-mono text-[10px] text-[#666666] sm:flex-row sm:items-center sm:pl-5">
                                    <span className="flex items-center gap-1">
                                        <Clock size={11} />
                                        <span>
                                            Received{' '}
                                            {new Date(
                                                msg.created_at,
                                            ).toLocaleString()}
                                        </span>
                                    </span>
                                    <span>
                                        {msg.whatsapp_sent_at
                                            ? `Notified ${new Date(msg.whatsapp_sent_at).toLocaleString()}`
                                            : `Delivery attempts: ${msg.whatsapp_attempts ?? 0}`}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteMessage}
                onClose={() => setDeleteMessage(null)}
                onConfirm={handleDeleteConfirm}
                title="Discard Inquiry"
                message={`Are you sure you want to permanently discard the inquiry from [${deleteMessage?.name}]?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
