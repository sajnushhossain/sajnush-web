import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { masterTimeline } from '../../animations/masterTimeline';
import { getSafeExternalUrl } from '../../lib/safeUrl';

interface ConnectionProps {
    roomIndex?: number;
    profile?: any;
    workflowSteps?: any[];
    testimonials?: any[];
    socialLinks?: any[];
    settings?: any;
    status?: string;
}

export const Connection: React.FC<ConnectionProps> = ({
    roomIndex = 5,
    profile,
    workflowSteps = [],
    testimonials = [],
    socialLinks = [],
    settings = {},
    status,
}) => {
    const roomLabel = String(roomIndex).padStart(2, '0');
    const [loadedAt] = useState(() => Date.now());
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
        message: '',
        website: '', // Honeypot trap
        _form_loaded_at: loadedAt,
    });

    const authorName =
        profile?.full_name || settings?.author_name || 'Sajnush Hossain';
    const brand = settings?.brand_moniker || 'AYESHA.SH';
    const contactEmail = profile?.email || settings?.contact_email || '';
    const contactPhone = profile?.phone || settings?.contact_phone || '';
    const location =
        profile?.location || settings?.location_city || 'Jashore, Bangladesh';
    const isAvailable = profile?.is_available_for_hire ?? true;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset('name', 'email', 'message', 'website'),
        });
    };

    return (
        <section
            id="scene-connection"
            aria-label={`Room ${roomLabel}: The Connection`}
            className="relative flex min-h-screen w-full flex-col justify-between space-y-16 border-t border-[#161514] px-5 py-20 sm:min-h-[145vh] sm:px-8 sm:py-28 md:px-16"
        >
            <div className="mx-auto w-full max-w-6xl space-y-14 sm:space-y-16">
                {/* Dual-Identity Final Architectural Synthesis */}
                <div className="space-y-6">
                    <div className="mx-auto max-w-3xl space-y-3 text-center">
                        <span className="museum-eyebrow block">
                            {roomLabel} // The Connection · Where Logic Meets
                            The Shutter
                        </span>
                        <h2 className="museum-heading text-3xl sm:text-5xl">
                            Two Disciplines, One Architectural Practice
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="museum-surface-stone space-y-2.5 p-6">
                            <span className="block font-mono text-[10px] tracking-[0.28em] text-muted-stone uppercase">
                                Identity I // Engineering
                            </span>
                            <h3 className="font-serif text-xl text-bone sm:text-2xl">
                                SAJNUSH — DEVELOPER
                            </h3>
                            <p className="font-mono text-xs leading-relaxed text-[#a39f97]">
                                {profile?.developer_intro ||
                                    'Laravel full-stack architectures, React & TypeScript platforms, and interactive 3D web experiences.'}
                            </p>
                        </div>

                        <div className="museum-surface-stone space-y-2.5 p-6">
                            <span className="block font-mono text-[10px] tracking-[0.28em] text-muted-stone uppercase">
                                Identity II // Visual Archive
                            </span>
                            <h3 className="font-serif text-xl text-bone sm:text-2xl">
                                SAJNUSH — PHOTOGRAPHER
                            </h3>
                            <p className="font-mono text-xs leading-relaxed text-[#a39f97]">
                                {profile?.photography_intro ||
                                    'Documentary street stories, architectural geometry, and editorial light studies.'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Creative & Engineering Workflow (CMS Workflow Steps) */}
                {workflowSteps.length > 0 && (
                    <div className="museum-surface-obsidian space-y-6 p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#191816] pb-3 font-mono text-xs text-[#7c7972]">
                            <span className="tracking-widest uppercase">
                                Creative &amp; Engineering Methodology
                            </span>
                            <Link
                                href="/workflow"
                                className="text-[#d4d0c8] transition-colors hover:text-white"
                            >
                                Full Methodology →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {workflowSteps.map((wf: any) => (
                                <div
                                    key={wf.id}
                                    className="space-y-2 border-l border-[#22211e] pl-4"
                                >
                                    <span className="font-mono text-[10px] text-[#5e5b55] uppercase">
                                        STEP //{' '}
                                        {String(wf.step_number).padStart(
                                            2,
                                            '0',
                                        )}
                                    </span>
                                    <h4 className="font-serif text-base text-bone">
                                        {wf.title}
                                    </h4>
                                    {wf.subtitle && (
                                        <span className="block font-mono text-[10px] text-muted-stone">
                                            {wf.subtitle}
                                        </span>
                                    )}
                                    <p className="font-mono text-[11px] leading-relaxed text-[#7c7972]">
                                        {wf.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 10. Verified Testimonials (Published CMS Testimonials Only) */}
                {testimonials.length > 0 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.3em] text-[#7c7972] uppercase">
                            <span>
                                Verified Testimonials &amp; Endorsements
                            </span>
                            <span>
                                {testimonials.length} Published Appraisals
                            </span>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {testimonials.map((t: any) => (
                                <div
                                    key={t.id}
                                    className="museum-surface-obsidian flex flex-col justify-between space-y-4 p-6"
                                >
                                    <p className="font-serif text-sm leading-relaxed text-[#dcd8d0] italic sm:text-base">
                                        "{t.content}"
                                    </p>
                                    <div className="flex items-center justify-between border-t border-[#1d1c1a] pt-4 font-mono text-xs">
                                        <div className="flex items-center gap-3">
                                            {t.avatar && (
                                                <img
                                                    src={t.avatar}
                                                    alt={t.author}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="h-8 w-8 border border-titanium object-cover grayscale"
                                                />
                                            )}
                                            <div>
                                                <span className="block font-medium text-bone">
                                                    {t.author}
                                                </span>
                                                <span className="text-[10px] text-[#7c7972]">
                                                    {[
                                                        t.designation,
                                                        t.organization,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="border border-[#2e2d2a] bg-[#141413] px-2 py-0.5 text-[9px] text-[#e6e1d7]">
                                            VERIFIED
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Contact Portal & Secure Dispatch Form */}
                <div className="space-y-8">
                    <div className="mx-auto max-w-3xl space-y-3 text-center">
                        <span className="museum-eyebrow block">
                            Direct Dispatch · {location}
                        </span>
                        <h3 className="museum-heading text-2xl sm:text-4xl">
                            Initiate a Transmission
                        </h3>
                        <p className="font-mono text-xs leading-relaxed text-[#9c9890] sm:text-sm">
                            {isAvailable
                                ? 'Available for Laravel full-stack systems, interactive 3D websites, and documentary photography commissions.'
                                : 'Currently booked for primary retainers — open for select advisory and print inquiries.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                        {/* Direct Channels from CMS */}
                        <div className="space-y-4 lg:col-span-5">
                            {contactEmail && (
                                <a
                                    href={`mailto:${contactEmail}`}
                                    className="museum-surface-obsidian block p-5 transition-colors hover:border-[#4a4742]"
                                >
                                    <span className="block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                        Primary Email
                                    </span>
                                    <span className="font-serif text-lg break-all text-bone">
                                        {contactEmail}
                                    </span>
                                </a>
                            )}

                            {contactPhone && (
                                <a
                                    href={`tel:${contactPhone.replace(/[^+0-9]/g, '')}`}
                                    className="museum-surface-obsidian block p-5 transition-colors hover:border-[#4a4742]"
                                >
                                    <span className="block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                        Direct Phone
                                    </span>
                                    <span className="font-serif text-lg text-bone">
                                        {contactPhone}
                                    </span>
                                </a>
                            )}

                            {socialLinks.length > 0 && (
                                <div className="museum-surface-obsidian space-y-3 p-5">
                                    <span className="block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                        Verified Channels
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {socialLinks.map((sl: any) => {
                                            const safeHref = getSafeExternalUrl(
                                                sl.url,
                                            );
                                            if (!safeHref) return null;
                                            return (
                                                <a
                                                    key={sl.id}
                                                    href={safeHref}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="border border-titanium bg-[#111110] px-3 py-1.5 font-mono text-[11px] text-silver transition-colors hover:border-[#5e5b55] hover:text-white"
                                                >
                                                    {sl.platform} ↗
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Inline Working Contact Form with Honeypot Spam Protection */}
                        <div className="museum-surface-obsidian p-6 sm:p-8 lg:col-span-7">
                            {(status || recentlySuccessful) && (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="mb-5 space-y-1 border border-[#3a3834] bg-[#141413] p-4 font-mono"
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

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Honeypot field hidden from human users */}
                                <div aria-hidden="true" className="hidden">
                                    <label htmlFor="home-website-trap">
                                        Website
                                    </label>
                                    <input
                                        id="home-website-trap"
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

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                            Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="Your name"
                                            className="w-full border border-titanium bg-charcoal px-3.5 py-2.5 font-mono text-xs text-bone outline-none focus:border-bone"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 font-mono text-[11px] text-red-400">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="you@organization.com"
                                            className="w-full border border-titanium bg-charcoal px-3.5 py-2.5 font-mono text-xs text-bone outline-none focus:border-bone"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 font-mono text-[11px] text-red-400">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                        Discipline
                                    </label>
                                    <select
                                        value={data.discipline}
                                        onChange={(e) =>
                                            setData(
                                                'discipline',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full border border-titanium bg-charcoal px-3 py-2.5 font-mono text-xs text-bone outline-none focus:border-bone"
                                    >
                                        <option value="Full-Stack Architecture & Engineering">
                                            Full-Stack Architecture &amp;
                                            Engineering
                                        </option>
                                        <option value="Frontend & Interactive Web">
                                            Frontend &amp; Interactive Web
                                        </option>
                                        <option value="Documentary Photography Commission">
                                            Documentary Photography Commission
                                        </option>
                                        <option value="General Inquiry">
                                            General Inquiry
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1.5 block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                        Message *
                                    </label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={data.message}
                                        onChange={(e) =>
                                            setData('message', e.target.value)
                                        }
                                        placeholder="Describe your software architecture goals or photographic project..."
                                        className="w-full border border-titanium bg-charcoal p-3.5 font-mono text-xs text-bone outline-none focus:border-bone"
                                    />
                                    {errors.message && (
                                        <p className="mt-1 font-mono text-[11px] text-red-400">
                                            {errors.message}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full cursor-pointer bg-bone py-3 font-mono text-xs font-semibold tracking-widest text-[#050505] uppercase transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing
                                        ? 'TRANSMITTING...'
                                        : 'SEND TRANSMISSION'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Colophon */}
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-[#1d1c1a] pt-8 font-mono text-[11px] text-[#5e5b55] sm:flex-row">
                <div className="flex flex-wrap items-center gap-3">
                    <span>
                        © {new Date().getFullYear()} {authorName.toUpperCase()}
                    </span>
                    <span>·</span>
                    <span>{brand}</span>
                    <span>·</span>
                    <span>{location}</span>
                </div>

                <div className="flex items-center gap-6">
                    <button
                        type="button"
                        onClick={() => masterTimeline.scrollToScene(1)}
                        className="flex items-center gap-2 transition-colors hover:text-silver"
                    >
                        <span>Chapter I</span>
                        <span>[↑]</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => masterTimeline.scrollToVoid()}
                        className="flex items-center gap-2 text-[#7c7972] transition-colors hover:text-silver"
                    >
                        <span>Return to Void</span>
                        <span>[⌂]</span>
                    </button>
                </div>
            </div>
        </section>
    );
};
