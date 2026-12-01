import React, { useState } from 'react';
import { MuseumButton } from '../museum';

interface IdentityProps {
    roomIndex?: number;
    profile?: any;
    settings?: any;
}

export const Identity: React.FC<IdentityProps> = ({
    roomIndex = 2,
    profile,
    settings,
}) => {
    const [portraitFailed, setPortraitFailed] = useState(false);
    const roomLabel = String(roomIndex).padStart(2, '0');
    const name =
        profile?.full_name || settings?.author_name || 'Sajnush Hossain';
    const headline =
        profile?.headline ||
        'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer';
    const brand = settings?.brand_moniker || 'AYESHA.SH';
    const location =
        profile?.location || settings?.location_city || 'Jashore, Bangladesh';
    const portraitUrl =
        profile?.portrait_image || settings?.portrait_image || null;
    const bioParagraphs = profile?.bio
        ? String(profile.bio)
              .split(/\n\s*\n/)
              .filter(Boolean)
        : [];
    const quote = profile?.creative_philosophy || '';
    const resumeUrl = profile?.resume_url || null;
    const isAvailable = profile?.is_available_for_hire ?? true;

    const roles = headline
        .split(/[&·,|]/)
        .map((r: string) => r.trim())
        .filter(Boolean);

    return (
        <section
            id="scene-identity"
            aria-label={`Room ${roomLabel}: The Human Behind the Work`}
            className="relative flex min-h-screen w-full items-center justify-center border-t border-[#161514] px-5 py-20 sm:min-h-[135vh] sm:px-8 sm:py-28 md:px-16"
        >
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                {/* Left: Portrait Aperture */}
                <div className="order-2 flex justify-center lg:order-1 lg:col-span-5">
                    <div className="museum-surface-stone group relative aspect-3/4 w-64 p-3 sm:w-72 md:w-80">
                        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden border border-[#1d1c1a] bg-[#090909]">
                            <div className="absolute inset-0 z-0">
                                {portraitUrl && !portraitFailed ? (
                                    <img
                                        src={portraitUrl}
                                        alt={name}
                                        onError={() => setPortraitFailed(true)}
                                        className="h-full w-full object-cover object-center brightness-[0.92] contrast-[1.1] grayscale filter transition-transform duration-700 group-hover:scale-[1.03]"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-basalt p-6 text-center">
                                        <span className="font-serif text-xl tracking-[0.28em] text-[#7c7972]">
                                            {name.toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#090909] via-transparent to-[#090909]/45" />
                            </div>

                            <div className="relative z-10 flex items-center justify-between p-4 font-mono text-[9px] tracking-widest text-[#e6e1d7] uppercase">
                                <span className="border border-[#272623] bg-[#050505]/80 px-2 py-0.5">
                                    PORTRAIT
                                </span>
                                <span className="border border-[#272623] bg-[#050505]/80 px-2 py-0.5">
                                    {location}
                                </span>
                            </div>

                            <div className="relative z-10 bg-linear-to-t from-[#090909] via-[#090909]/92 to-transparent p-4">
                                <div className="flex flex-col text-left">
                                    <span className="font-serif text-xl tracking-wider text-bone">
                                        {name}
                                    </span>
                                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#a39f97]">
                                        <span className="tracking-[0.25em] text-silver uppercase">
                                            {brand}
                                        </span>
                                        {isAvailable && (
                                            <span className="inline-flex items-center gap-1.5 text-[#e6e1d7]">
                                                <span className="h-1.5 w-1.5 bg-bone" />
                                                <span>OPEN</span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: CMS-Driven Biography & Dual Identity */}
                <div className="order-1 space-y-6 text-left lg:order-2 lg:col-span-7">
                    <div className="space-y-2">
                        <span className="museum-eyebrow block">
                            {roomLabel} // The Human Behind the Work
                        </span>
                        <h2 className="museum-heading text-3xl sm:text-4xl md:text-5xl">
                            Where Logic Meets The Shutter
                        </h2>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {roles.map((r: string, idx: number) => {
                                const accent =
                                    idx === 0
                                        ? 'bg-[#141413] text-[#f0ece4] border-[#383632]'
                                        : idx === 1
                                          ? 'bg-[#121211] text-[#dfd9cf] border-[#2e2d2a]'
                                          : 'bg-[#101010] text-[#c8c5be] border-[#262624]';
                                return (
                                    <span
                                        key={idx}
                                        className={`border px-2.5 py-1 font-mono text-[10px] tracking-wider ${accent}`}
                                    >
                                        {r}
                                    </span>
                                );
                            })}
                        </div>
                    </div>

                    {quote && (
                        <blockquote className="border-l-2 border-[#4a4742] bg-basalt/80 py-2 pl-4 sm:pl-6">
                            <p className="font-serif text-base leading-relaxed text-[#dcd8d0] italic sm:text-lg">
                                "{quote}"
                            </p>
                            <cite className="mt-2 block font-mono text-[9px] tracking-widest text-[#7c7972] uppercase not-italic">
                                — {name} · {brand}
                            </cite>
                        </blockquote>
                    )}

                    {bioParagraphs.length > 0 && (
                        <div className="space-y-3 text-xs leading-relaxed font-light text-[#a39f97] sm:text-sm">
                            {bioParagraphs.map((para: string, idx: number) => (
                                <p key={idx}>{para}</p>
                            ))}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <MuseumButton href="/about" variant="secondary">
                            Full Dossier Profile →
                        </MuseumButton>
                        {resumeUrl && (
                            <MuseumButton
                                href={resumeUrl}
                                external
                                variant="ghost"
                            >
                                Resume ↓
                            </MuseumButton>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
