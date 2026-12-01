import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

interface EditorialLayoutProps {
    title: string;
    description?: string;
    keywords?: string;
    ogImage?: string | null;
    canonicalUrl?: string | null;
    chapter?: string;
    children: React.ReactNode;
}

export const EditorialLayout: React.FC<EditorialLayoutProps> = ({
    title,
    description,
    keywords,
    ogImage,
    canonicalUrl: canonicalUrlProp,
    chapter,
    children,
}) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { url, props } = usePage<any>();
    const site = props?.site || {};

    const currentPath = (url || '/').split('?')[0];
    const siteTitle = (site.site_name || 'SAJNUSH').split('—')[0].trim();
    const tagline = site.site_tagline || 'The Art of Becoming';
    const brand = site.brand_moniker || 'AYESHA.SH';
    const authorName = site.author_name || 'Sajnush Hossain';
    const locationCity = site.location_city || 'Jashore, Bangladesh';
    const contactEmail = site.contact_email || 'sajnushhossain.cse@gmail.com';
    const contactPhone = site.contact_phone || '';
    const metaDesc =
        description ||
        site.seo_description ||
        `${authorName} — ${tagline}. Laravel Full-Stack Developer, 3D Web Creator & Documentary Photographer.`;
    const metaKeywords = keywords || site.seo_keywords || '';
    const resolvedOgImage = ogImage || site.seo_og_image || null;
    const canonicalUrl = canonicalUrlProp || site.seo_canonical_url || null;
    const twitterCard = site.seo_twitter_card || 'summary_large_image';
    const twitterHandle = site.seo_twitter_handle || null;
    const ogSiteName = site.seo_og_site_name || brand;

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [mobileOpen]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const navLinks = [
        { label: 'Exhibition', href: '/' },
        { label: 'Profile', href: '/about' },
        { label: 'Developer Lab', href: '/projects' },
        { label: 'Arsenal', href: '/skills' },
        { label: 'Photo Museum', href: '/photography' },
        { label: 'Workflow', href: '/workflow' },
        { label: 'Contact', href: '/contact' },
    ];

    const isActiveLink = (href: string) => {
        if (href === '/') return currentPath === '/';
        return currentPath === href || currentPath.startsWith(`${href}/`);
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-[#050505] font-sans text-bone antialiased selection:bg-[#272624] selection:text-bone">
            <Head>
                <title>{`${title} — ${siteTitle}`}</title>
                <meta name="description" content={metaDesc} />
                {metaKeywords && (
                    <meta name="keywords" content={metaKeywords} />
                )}
                {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
                <meta property="og:title" content={`${title} — ${siteTitle}`} />
                <meta property="og:description" content={metaDesc} />
                <meta property="og:site_name" content={ogSiteName} />
                {resolvedOgImage && (
                    <meta property="og:image" content={resolvedOgImage} />
                )}
                <meta
                    property="og:type"
                    content={site.seo_og_type || 'website'}
                />
                <meta name="twitter:card" content={twitterCard} />
                {twitterHandle && (
                    <meta name="twitter:site" content={twitterHandle} />
                )}
                <meta
                    name="twitter:title"
                    content={`${title} — ${siteTitle}`}
                />
                <meta name="twitter:description" content={metaDesc} />
                {resolvedOgImage && (
                    <meta name="twitter:image" content={resolvedOgImage} />
                )}
                <meta name="theme-color" content="#050505" />
            </Head>

            {/* Minimal Architectural Museum Header */}
            <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#1d1c1a] bg-[#050505]/95 px-5 py-4 sm:px-8 md:px-12">
                <Link
                    href="/"
                    className="group flex flex-col p-1 text-left focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none"
                >
                    <span className="font-serif text-sm font-normal tracking-[0.3em] text-bone transition-colors group-hover:text-white">
                        {siteTitle}
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.26em] text-[#7c7972] uppercase">
                        {tagline}
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav
                    aria-label="Exhibition wing navigation"
                    className="hidden items-center gap-6 font-mono text-[10px] tracking-[0.2em] text-muted-stone uppercase lg:flex"
                >
                    {navLinks.map((link) => {
                        const active = isActiveLink(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={active ? 'page' : undefined}
                                className={`relative py-1.5 transition-colors ${
                                    active
                                        ? 'text-bone'
                                        : 'hover:text-[#d4d0c8]'
                                }`}
                            >
                                <span>{link.label}</span>
                                {active && (
                                    <span className="absolute right-0 bottom-0 left-0 h-px bg-bone" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Inquiry CTA & Mobile Toggle */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/contact"
                        className="hidden border border-[#2c2b28] bg-[#0c0c0b] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#d4d0c8] uppercase transition-colors hover:border-[#5e5b55] hover:text-white sm:inline-flex"
                    >
                        Inquire
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label="Toggle Navigation Menu"
                        aria-expanded={mobileOpen}
                        className="p-2 text-silver hover:text-white focus:outline-none lg:hidden"
                    >
                        <div
                            className="flex w-5 flex-col gap-1.5"
                            aria-hidden="true"
                        >
                            <span
                                className={`block h-px bg-current transition-transform duration-200 ${
                                    mobileOpen
                                        ? 'translate-y-1.75 rotate-45'
                                        : ''
                                }`}
                            />
                            <span
                                className={`block h-px bg-current transition-opacity duration-200 ${
                                    mobileOpen ? 'opacity-0' : ''
                                }`}
                            />
                            <span
                                className={`block h-px bg-current transition-transform duration-200 ${
                                    mobileOpen
                                        ? '-translate-y-1.75 -rotate-45'
                                        : ''
                                }`}
                            />
                        </div>
                    </button>
                </div>
            </header>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 top-15.25 z-30 flex flex-col justify-between overflow-y-auto border-t border-[#1d1c1a] bg-[#050505] px-6 py-8 sm:px-8 lg:hidden">
                    <div className="space-y-4">
                        <span className="museum-eyebrow block border-b border-[#1d1c1a] pb-3">
                            Exhibition Index
                        </span>
                        <div className="flex flex-col">
                            {navLinks.map((link) => {
                                const active = isActiveLink(link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`border-b border-[#191816] py-3 font-mono text-xs tracking-[0.22em] uppercase transition-colors ${
                                            active
                                                ? 'text-bone'
                                                : 'text-muted-stone hover:text-bone'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-1 border-t border-[#1d1c1a] pt-6 font-mono text-[10px] text-[#7c7972]">
                        <div>
                            {brand} · EDITION {new Date().getFullYear()}
                        </div>
                        <div>{locationCity.toUpperCase()}</div>
                    </div>
                </div>
            )}

            {/* Main Exhibition Wing Container */}
            <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-14 sm:px-8 sm:py-20 md:px-12">
                {chapter && (
                    <div className="mb-8 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-[#7c7972] uppercase">
                        <span>{chapter}</span>
                        <span className="text-[#44413c]">//</span>
                        <span className="text-[#b4b0a8]">{brand}</span>
                    </div>
                )}
                {children}
            </main>

            {/* Architectural Museum Footer */}
            <footer className="border-t border-[#1d1c1a] bg-obsidian px-5 py-12 font-mono text-xs text-[#7c7972] sm:px-8 md:px-12">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-4">
                    <div className="space-y-3">
                        <span className="block font-serif text-base tracking-[0.22em] text-bone">
                            {authorName.toUpperCase()}
                        </span>
                        <p className="text-[11px] leading-relaxed text-[#9c9890]">
                            {site.footer_copy ||
                                'Laravel Full-Stack Developer, 3D Web Creator & Documentary Photographer. Synthesizing disciplined logic with visceral light.'}
                        </p>
                    </div>

                    <div className="space-y-2">
                        <span className="block text-[10px] tracking-[0.25em] text-[#5e5b55] uppercase">
                            Base Location
                        </span>
                        <div className="space-y-1 text-[11px] text-[#a39f97]">
                            <div>{locationCity}</div>
                            <div>Studio: {brand}</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <span className="block text-[10px] tracking-[0.25em] text-[#5e5b55] uppercase">
                            Direct Dispatch
                        </span>
                        <div className="space-y-1 text-[11px] text-[#a39f97]">
                            <div>
                                <a
                                    href={`mailto:${contactEmail}`}
                                    className="break-all transition-colors hover:text-bone"
                                >
                                    {contactEmail}
                                </a>
                            </div>
                            {contactPhone && (
                                <div>
                                    <a
                                        href={`tel:${contactPhone.replace(/[^+0-9]/g, '')}`}
                                        className="transition-colors hover:text-bone"
                                    >
                                        Phone: {contactPhone}
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <span className="block text-[10px] tracking-[0.25em] text-[#5e5b55] uppercase">
                            Navigation
                        </span>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#a39f97]">
                            <Link href="/" className="hover:text-bone">
                                Exhibition
                            </Link>
                            <Link href="/about" className="hover:text-bone">
                                Profile
                            </Link>
                            <Link href="/projects" className="hover:text-bone">
                                Developer Lab
                            </Link>
                            <Link
                                href="/photography"
                                className="hover:text-bone"
                            >
                                Photo Museum
                            </Link>
                            <Link href="/skills" className="hover:text-bone">
                                Arsenal
                            </Link>
                            <Link href="/contact" className="hover:text-bone">
                                Contact
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-[#181715] pt-6 text-[10px] text-[#5e5b55] sm:flex-row">
                    <span>
                        © {new Date().getFullYear()} {authorName.toUpperCase()}{' '}
                        · {brand}
                    </span>
                    <span>SAJNUSH — DEVELOPER · SAJNUSH — PHOTOGRAPHER</span>
                </div>
            </footer>
        </div>
    );
};
