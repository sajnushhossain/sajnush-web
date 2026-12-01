import React from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ExhibitionHeader, MuseumButton } from '../components/museum';
import { Link } from '@inertiajs/react';
import { getSafeExternalUrl } from '../lib/safeUrl';

interface AboutProps {
    profile?: any;
    equipment?: any[];
    services?: any[];
    testimonials?: any[];
    socialLinks?: any[];
    settings?: any;
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        brand?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
}

export default function About({
    profile,
    equipment = [],
    services = [],
    testimonials = [],
    socialLinks = [],
    settings,
    meta,
}: AboutProps) {
    const authorName =
        profile?.full_name || settings?.author_name || 'Sajnush Hossain';
    const authorBrand = settings?.brand_moniker || meta?.brand || 'AYESHA.SH';
    const authorLocation =
        profile?.location || settings?.location_city || 'Jashore, Bangladesh';
    const portraitUrl =
        profile?.portrait_image || settings?.portrait_image || null;
    const headline =
        profile?.headline ||
        'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer';
    const philosophyQuote =
        profile?.creative_philosophy || settings?.creative_philosophy || '';
    const bioText = profile?.bio || settings?.biography_excerpt || '';
    const developerIntro = profile?.developer_intro || '';
    const photographyIntro = profile?.photography_intro || '';
    const resumeUrl = profile?.resume_url || settings?.resume_url || null;
    const availabilityStatus = profile?.availability_status || null;

    const gearList = equipment.map((e) => ({
        id: e.id,
        category: e.category || 'Field Setup',
        model: e.name,
        focalAperture: e.focal_aperture || null,
        specs: e.specs || 'Field-verified optical setup.',
        condition: e.condition || 'Verified Field Rig',
        notes: e.notes || null,
    }));

    return (
        <EditorialLayout
            title={meta?.title || 'Profile & Philosophy'}
            description={meta?.description || bioText}
            keywords={meta?.keywords}
            ogImage={meta?.og_image || portraitUrl}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Dossier Section 01 · Identity & Philosophy"
        >
            <div className="space-y-16 sm:space-y-24">
                {/* Hero Profile Block */}
                <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
                    {/* Left: Authentic Portrait Aperture */}
                    <div className="flex flex-col items-center lg:col-span-5">
                        <div className="museum-surface-stone relative aspect-3/4 w-full max-w-sm p-3 shadow-2xl">
                            <div className="relative h-full w-full overflow-hidden border border-[#1d1c1a] bg-basalt">
                                {portraitUrl ? (
                                    <img
                                        src={portraitUrl}
                                        alt={authorName}
                                        loading="lazy"
                                        decoding="async"
                                        onError={(e) => {
                                            const img =
                                                e.currentTarget as HTMLImageElement;
                                            if (!img.dataset.fallbackApplied) {
                                                img.dataset.fallbackApplied =
                                                    '1';
                                                img.src =
                                                    '/images/profile/sajnush-portrait.jpg';
                                            }
                                        }}
                                        className="h-full w-full object-cover object-center brightness-[0.92] contrast-[1.12] grayscale filter"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center p-6 text-center">
                                        <span className="font-serif text-xl tracking-widest text-[#7c7972]">
                                            {authorName.toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-obsidian via-transparent to-transparent" />

                                <div className="absolute top-3 right-3 left-3 flex justify-between border border-titanium bg-[#050505]/80 px-2.5 py-1 font-mono text-[9px] tracking-widest text-[#dcd8d0]">
                                    <span>PORTRAIT SPECIMEN</span>
                                    <span>{authorLocation.toUpperCase()}</span>
                                </div>

                                <div className="absolute right-3 bottom-3 left-3 space-y-0.5 border border-titanium bg-[#050505]/85 px-3 py-2 font-mono text-[9px] text-[#a39f97]">
                                    <div className="font-medium text-bone">
                                        {authorName}
                                    </div>
                                    <div className="flex justify-between text-[#7c7972]">
                                        <span className="truncate pr-2">
                                            {headline}
                                        </span>
                                        {availabilityStatus && (
                                            <span className="shrink-0 text-bone">
                                                ▪
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 space-y-1 text-center font-mono text-xs text-[#7c7972]">
                            <div>STUDIO // {authorBrand}</div>
                            <div>BASE // {authorLocation.toUpperCase()}</div>
                            {availabilityStatus && (
                                <div className="pt-1 text-[#e6e1d7]">
                                    {availabilityStatus}
                                </div>
                            )}
                        </div>

                        {resumeUrl && (
                            <div className="mt-4">
                                <MuseumButton
                                    href={resumeUrl}
                                    external
                                    variant="secondary"
                                >
                                    Download Verified Resume ↓
                                </MuseumButton>
                            </div>
                        )}
                    </div>

                    {/* Right: Architectural Biography & Dual-Identity Ethos */}
                    <div className="space-y-8 lg:col-span-7">
                        <div>
                            <span className="museum-eyebrow mb-3 block">
                                Creative Statement & Engineering Identity
                            </span>
                            <h1 className="museum-display text-3xl leading-tight sm:text-5xl">
                                {authorName}
                            </h1>
                            <p className="mt-2 font-mono text-xs tracking-wider text-[#a39f97] uppercase sm:text-sm">
                                {headline}
                            </p>
                        </div>

                        {philosophyQuote && (
                            <blockquote className="border-l-2 border-[#4a4742] bg-basalt/80 py-2 pl-6">
                                <p className="font-serif text-base leading-relaxed text-[#dcd8d0] italic sm:text-xl">
                                    "{philosophyQuote}"
                                </p>
                                <cite className="mt-3 block font-mono text-[10px] tracking-widest text-[#7c7972] uppercase not-italic">
                                    — {authorName} · {authorBrand}
                                </cite>
                            </blockquote>
                        )}

                        {bioText && (
                            <div className="space-y-4 text-sm leading-relaxed font-light whitespace-pre-line text-[#a39f97] sm:text-base">
                                {bioText}
                            </div>
                        )}

                        {/* Balanced Dual Identity Showcase */}
                        {(developerIntro || photographyIntro) && (
                            <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">
                                {developerIntro && (
                                    <div className="museum-surface-stone space-y-3 p-6">
                                        <span className="block font-mono text-[10px] tracking-widest text-[#e6e1d7] uppercase">
                                            01 // Laravel Full-Stack &amp; 3D
                                            Web
                                        </span>
                                        <h3 className="font-serif text-lg text-bone">
                                            Laravel Developer &amp; 3D Websites
                                        </h3>
                                        <p className="font-mono text-xs leading-relaxed text-[#a39f97]">
                                            {developerIntro}
                                        </p>
                                        <Link
                                            href="/projects"
                                            className="inline-block pt-1 font-mono text-[10px] tracking-widest text-[#dcd8d0] uppercase transition-colors hover:text-white"
                                        >
                                            Inspect Projects →
                                        </Link>
                                    </div>
                                )}

                                {photographyIntro && (
                                    <div className="museum-surface-obsidian space-y-3 p-6">
                                        <span className="block font-mono text-[10px] tracking-widest text-[#a39f97] uppercase">
                                            02 // Visual Storytelling
                                        </span>
                                        <h3 className="font-serif text-lg text-bone">
                                            Documentary Photography
                                        </h3>
                                        <p className="font-mono text-xs leading-relaxed text-[#a39f97]">
                                            {photographyIntro}
                                        </p>
                                        <Link
                                            href="/photography"
                                            className="inline-block pt-1 font-mono text-[10px] tracking-widest text-[#dcd8d0] uppercase transition-colors hover:text-white"
                                        >
                                            Open Visual Archive →
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        {socialLinks.length > 0 && (
                            <div className="flex flex-wrap gap-3 pt-2">
                                {socialLinks.map((sl: any) => {
                                    const safeHref = getSafeExternalUrl(sl.url);
                                    if (!safeHref) return null;
                                    return (
                                        <a
                                            key={sl.id}
                                            href={safeHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="border border-titanium bg-obsidian px-3 py-1.5 font-mono text-[10px] tracking-widest text-[#a39f97] uppercase transition-colors hover:border-[#5e5b55] hover:text-bone"
                                        >
                                            {sl.platform} ↗
                                        </a>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Active Development & Creative Services from Database */}
                {services.length > 0 && (
                    <div className="space-y-8 border-t border-[#1d1c1a] pt-16">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow="Services & Engagements"
                            title="Architecture & Production Capabilities"
                            bordered={false}
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {services.map((service: any) => (
                                <div
                                    key={service.id}
                                    className="museum-surface-obsidian space-y-3 p-6"
                                >
                                    <span className="font-mono text-[10px] text-[#5e5b55] uppercase">
                                        {service.category || 'Discipline'}
                                    </span>
                                    <h3 className="font-serif text-xl text-bone">
                                        {service.title}
                                    </h3>
                                    <p className="font-mono text-xs leading-relaxed text-muted-stone">
                                        {service.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Verified Testimonials from Database */}
                {testimonials.length > 0 && (
                    <div className="space-y-8 border-t border-[#1d1c1a] pt-16">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow="Appraisals & Verification"
                            title="Colleague & Client Testimonials"
                            bordered={false}
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {testimonials.map((t: any) => (
                                <div
                                    key={t.id}
                                    className="museum-surface-obsidian space-y-4 p-6"
                                >
                                    <p className="font-serif text-sm leading-relaxed text-[#dcd8d0] italic">
                                        "{t.content}"
                                    </p>
                                    <div className="flex items-center justify-between border-t border-[#1d1c1a] pt-3 font-mono text-xs">
                                        <div>
                                            <span className="block font-medium text-bone">
                                                {t.author}
                                            </span>
                                            <span className="text-[10px] text-[#7c7972]">
                                                {t.designation}
                                                {t.organization
                                                    ? ` · ${t.organization}`
                                                    : ''}
                                            </span>
                                        </div>
                                        <span className="border border-[#2c2b28] bg-[#141413] px-2 py-0.5 text-[9px] text-[#e6e1d7]">
                                            VERIFIED
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Verified Equipment & Field Notes from Database */}
                {gearList.length > 0 && (
                    <div className="space-y-8 border-t border-[#1d1c1a] pt-16">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow={`Optics & Hardware · ${String(gearList.length).padStart(2, '0')} Curated Setups`}
                            title="Equipment & Field Notes"
                            description="Focused, field-tested setups built for street storytelling, sub-zero architectural assignments, and editorial studio lighting."
                            bordered={false}
                        />

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            {gearList.map((gear, idx) => (
                                <div
                                    key={gear.id}
                                    className="museum-surface-obsidian museum-interactive flex flex-col justify-between space-y-5 p-6"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between gap-2 border-b border-[#1d1c1a] pb-3 font-mono text-[10px] tracking-widest uppercase">
                                            <span className="text-silver">
                                                SETUP //{' '}
                                                {String(idx + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                            <span className="truncate text-[#7c7972]">
                                                {gear.category}
                                            </span>
                                        </div>

                                        <div className="space-y-2.5">
                                            <h4 className="font-serif text-xl leading-snug text-bone">
                                                {gear.model}
                                            </h4>
                                            {gear.focalAperture && (
                                                <div className="inline-flex items-center border border-titanium bg-charcoal px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#dcd8d0]">
                                                    {gear.focalAperture}
                                                </div>
                                            )}
                                        </div>

                                        <p className="border-l-2 border-titanium pl-3.5 font-mono text-xs leading-relaxed text-[#a39f97]">
                                            {gear.specs}
                                        </p>
                                        {gear.notes && (
                                            <p className="border-t border-[#1d1c1a] pt-1 font-mono text-[11px] text-[#a39f97]">
                                                {gear.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-2 border-t border-[#1d1c1a] pt-3.5 font-mono text-[10px]">
                                        <span className="truncate tracking-wider text-muted-stone uppercase">
                                            {gear.condition}
                                        </span>
                                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[#e6e1d7]">
                                            <span className="h-1.5 w-1.5 bg-bone" />
                                            <span>ACTIVE RIG</span>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Call to Explore */}
                <div className="museum-surface-stone flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-12">
                    <div className="space-y-2 text-center sm:text-left">
                        <h3 className="font-serif text-xl text-bone sm:text-2xl">
                            Explore Engineering & Visual Works
                        </h3>
                        <p className="font-mono text-xs text-muted-stone">
                            Inspect software architecture case studies or
                            explore published photography plates.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <MuseumButton href="/projects" variant="primary">
                            View Projects
                        </MuseumButton>
                        <MuseumButton href="/photography" variant="secondary">
                            View Photography
                        </MuseumButton>
                    </div>
                </div>
            </div>
        </EditorialLayout>
    );
}
