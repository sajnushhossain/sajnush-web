import React, { useState } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ExhibitionHeader } from '../components/museum';
import { useForm } from '@inertiajs/react';
import { getSafeExternalUrl } from '../lib/safeUrl';

interface ContactPageProps {
    status?: string;
    profile?: any;
    socialLinks?: any[];
    settings?: any;
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
}

export default function Contact({
    status,
    profile,
    socialLinks = [],
    settings,
    meta,
}: ContactPageProps) {
    const [loadedAt] = useState<number>(() => Date.now());

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        recentlySuccessful,
    } = useForm({
        name: '',
        email: '',
        discipline: 'Full-Stack Architecture & Engineering',
        timeline: 'Immediate / Within 1 Month',
        subject: '',
        message: '',
        website: '', // Honeypot anti-spam trap (hidden from real users)
        _form_loaded_at: loadedAt,
    });

    const contactEmail = profile?.email || settings?.contact_email || '';
    const contactPhone = profile?.phone || settings?.contact_phone || '';
    const contactLocation =
        profile?.location || settings?.location_city || 'Jashore, Bangladesh';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset('message', 'subject'),
        });
    };

    return (
        <EditorialLayout
            title={meta?.title || 'The Connection · Contact'}
            description={
                meta?.description ||
                'Initiate direct dialogue for engineering contracts, architectural consultation, and documentary assignments.'
            }
            keywords={meta?.keywords}
            ogImage={meta?.og_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Dossier Section 06 · The Connection"
        >
            <div className="space-y-16">
                {/* Header */}
                <ExhibitionHeader
                    as="h1"
                    eyebrow="Direct Dispatch"
                    title="Let's Create Something Meaningful"
                    description="Whether commissioning an end-to-end web software architecture, inquiring about bespoke photography plates, or discussing collaborative engineering, transmissions are validated, spam-filtered, and logged securely in the Control Room."
                />

                {/* Status Feedback */}
                {(status || recentlySuccessful) && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="space-y-1 border border-[#3a3834] bg-[#141413] p-5 font-mono"
                    >
                        <p className="text-xs font-semibold tracking-[0.24em] text-bone uppercase">
                            TRANSMISSION RECEIVED.
                        </p>
                        <p className="text-xs leading-relaxed text-[#b4b0a8]">
                            {status ||
                                'Your inquiry has been successfully submitted. Thank you for reaching out.'}
                        </p>
                    </div>
                )}

                <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
                    {/* Left: Contact Channels & Location from CMS */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="museum-surface-obsidian space-y-4 p-6">
                            <span className="block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                Verified Channels
                            </span>

                            <div className="space-y-4 font-mono text-xs">
                                {contactEmail && (
                                    <div className="border-b border-[#1d1c1a] pb-3">
                                        <span className="mb-1 block text-[10px] text-[#5e5b55] uppercase">
                                            Primary Email
                                        </span>
                                        <a
                                            href={`mailto:${contactEmail}`}
                                            className="break-all text-bone transition-colors hover:text-silver"
                                        >
                                            {contactEmail}
                                        </a>
                                    </div>
                                )}

                                {contactPhone && (
                                    <div className="border-b border-[#1d1c1a] pb-3">
                                        <span className="mb-1 block text-[10px] text-[#5e5b55] uppercase">
                                            Direct Phone
                                        </span>
                                        <a
                                            href={`tel:${contactPhone.replace(/[^+0-9]/g, '')}`}
                                            className="text-bone transition-colors hover:text-silver"
                                        >
                                            {contactPhone}
                                        </a>
                                    </div>
                                )}

                                {socialLinks.map((sl: any) => {
                                    const safeHref = getSafeExternalUrl(sl.url);
                                    if (!safeHref) return null;
                                    return (
                                        <div
                                            key={sl.id}
                                            className="border-b border-[#1d1c1a] pb-3 last:border-0 last:pb-0"
                                        >
                                            <span className="mb-1 block text-[10px] text-[#5e5b55] uppercase">
                                                {sl.platform}
                                            </span>
                                            <a
                                                href={safeHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="break-all text-bone transition-colors hover:text-silver"
                                            >
                                                {sl.label || safeHref}
                                            </a>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Location Box */}
                        <div className="museum-surface-obsidian space-y-3 p-6 font-mono text-xs">
                            <span className="block text-[10px] tracking-widest text-[#5e5b55] uppercase">
                                Base Studio Coordinates
                            </span>
                            <div className="font-medium text-bone">
                                {contactLocation}
                            </div>
                            {profile?.availability_status && (
                                <div className="text-[#e6e1d7]">
                                    {profile.availability_status}
                                </div>
                            )}
                            <div className="text-[#7c7972]">
                                Timezone: UTC+06:00 (Bangladesh Standard Time)
                            </div>
                        </div>
                    </div>

                    {/* Right: Transmission Dispatch Form */}
                    <div className="museum-surface-obsidian p-6 shadow-2xl sm:p-10 lg:col-span-7">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Hidden honeypot anti-spam field */}
                            <div
                                aria-hidden="true"
                                className="sr-only"
                                style={{
                                    position: 'absolute',
                                    left: '-9999px',
                                    opacity: 0,
                                    pointerEvents: 'none',
                                }}
                            >
                                <label htmlFor="contact-website-trap">
                                    Website
                                </label>
                                <input
                                    id="contact-website-trap"
                                    type="text"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={data.website}
                                    onChange={(e) =>
                                        setData('website', e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Your Identity / Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="e.g. Julian Alvarez"
                                    className="w-full border border-titanium bg-charcoal px-4 py-3 font-mono text-sm text-bone transition-colors outline-none focus:border-bone"
                                />
                                {errors.name && (
                                    <p className="mt-1 font-mono text-xs text-[#ef4444]">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Email Coordinates *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    placeholder="client@organization.com"
                                    className="w-full border border-titanium bg-charcoal px-4 py-3 font-mono text-sm text-bone transition-colors outline-none focus:border-bone"
                                />
                                {errors.email && (
                                    <p className="mt-1 font-mono text-xs text-[#ef4444]">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                        Discipline Scope
                                    </label>
                                    <select
                                        value={data.discipline}
                                        onChange={(e) =>
                                            setData(
                                                'discipline',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full border border-titanium bg-charcoal px-3 py-3 font-mono text-xs text-bone outline-none focus:border-bone"
                                    >
                                        <option value="Full-Stack Architecture & Engineering">
                                            Full-Stack Architecture &
                                            Engineering
                                        </option>
                                        <option value="Frontend & 3D Interactive Web">
                                            Frontend & 3D Interactive Web
                                        </option>
                                        <option value="Documentary Photography Licensing">
                                            Documentary Photography Licensing
                                        </option>
                                        <option value="Design System Consultation">
                                            Design System Consultation
                                        </option>
                                        <option value="General Dialogue">
                                            General Dialogue
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                        Target Horizon
                                    </label>
                                    <select
                                        value={data.timeline}
                                        onChange={(e) =>
                                            setData('timeline', e.target.value)
                                        }
                                        className="w-full border border-titanium bg-charcoal px-3 py-3 font-mono text-xs text-bone outline-none focus:border-bone"
                                    >
                                        <option value="Immediate / Within 1 Month">
                                            Immediate / Within 1 Month
                                        </option>
                                        <option value="Q1 / Q2 2027">
                                            Q1 / Q2 2027
                                        </option>
                                        <option value="Ongoing Advisory">
                                            Ongoing Advisory
                                        </option>
                                        <option value="Flexible Schedule">
                                            Flexible Schedule
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Message Transmission *
                                </label>
                                <textarea
                                    required
                                    rows={5}
                                    value={data.message}
                                    onChange={(e) =>
                                        setData('message', e.target.value)
                                    }
                                    placeholder="Detail your requirements, project scope, or photographic inquiry..."
                                    className="w-full border border-titanium bg-charcoal p-4 font-mono text-sm text-bone transition-colors outline-none focus:border-bone"
                                />
                                {errors.message && (
                                    <p className="mt-1 font-mono text-xs text-[#ef4444]">
                                        {errors.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full cursor-pointer bg-bone py-4 font-mono text-xs font-semibold tracking-widest text-[#050505] uppercase transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing
                                    ? 'TRANSMITTING...'
                                    : 'SEND TRANSMISSION'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </EditorialLayout>
    );
}
