import React, { useState, useEffect } from 'react';
import {
    masterTimeline,
    SCENES,
    SceneMeta,
} from '../../animations/masterTimeline';
import { Link, usePage } from '@inertiajs/react';

interface NavigationProps {
    scenes?: SceneMeta[];
}

export const Navigation: React.FC<NavigationProps> = ({ scenes = SCENES }) => {
    const [activeScene, setActiveScene] = useState(1);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { props } = usePage<any>();
    const site = props?.site || {};
    const siteTitle = (site.site_name || 'SAJNUSH').split('—')[0].trim();
    const tagline = site.site_tagline || 'The Art of Becoming';
    const locationCity = site.location_city || 'Jashore, Bangladesh';
    const contactEmail = site.contact_email || 'sajnushhossain.cse@gmail.com';

    useEffect(() => {
        return masterTimeline.subscribe((_, scene) => {
            setActiveScene(scene);
        });
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && mobileMenuOpen) {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen]);

    useEffect(() => {
        document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileMenuOpen]);

    const handleJump = (sceneIndex: number) => {
        masterTimeline.scrollToScene(sceneIndex);
        setMobileMenuOpen(false);
    };

    return (
        <>
            <a
                href="#main-content"
                className="sr-only z-100 border border-[#4a4742] bg-[#0e0e0d] px-4 py-2 font-mono text-xs tracking-widest text-bone uppercase focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
                Skip to Exhibition
            </a>

            <header
                role="banner"
                className="fixed top-0 right-0 left-0 z-50 flex items-center justify-between border-b border-[#1d1c1a] bg-[#050505]/95 px-5 py-4 transition-colors duration-300 sm:px-8 md:px-12"
            >
                {/* Museum Monogram */}
                <button
                    type="button"
                    onClick={() => masterTimeline.scrollToVoid()}
                    className="group flex flex-col p-1 text-left focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none"
                    title="Return to Exhibition Entrance"
                    aria-label="Sajnush — Return to top"
                >
                    <span className="font-serif text-sm font-normal tracking-[0.3em] text-bone transition-colors group-hover:text-white">
                        {siteTitle}
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.26em] text-[#7c7972] uppercase">
                        {tagline}
                    </span>
                </button>

                {/* Minimal Desktop Chapter Rail */}
                <nav
                    aria-label="Main architectural chapters"
                    className="hidden items-center gap-7 font-mono text-[10px] tracking-[0.22em] text-muted-stone uppercase lg:flex"
                >
                    {scenes.map((scene) => {
                        const isActive = activeScene === scene.index;
                        return (
                            <button
                                key={scene.key}
                                type="button"
                                onClick={() => handleJump(scene.index)}
                                aria-current={isActive ? 'true' : undefined}
                                className={`relative py-1.5 transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none ${
                                    isActive
                                        ? 'text-bone'
                                        : 'hover:text-[#d4d0c8]'
                                }`}
                            >
                                <span className="mr-1.5 text-[#5e5b55]">
                                    {String(scene.index).padStart(2, '0')}
                                </span>
                                <span>{scene.shortTitle}</span>
                                {isActive && (
                                    <span className="absolute right-0 bottom-0 left-0 h-px bg-bone" />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Direct Dossier Links & Mobile Trigger */}
                <div className="flex items-center gap-3 sm:gap-4">
                    <Link
                        href="/about"
                        className="hidden font-mono text-[10px] tracking-[0.2em] text-[#7c7972] uppercase transition-colors hover:text-bone xl:inline-flex"
                    >
                        Bio
                    </Link>
                    <Link
                        href="/projects"
                        className="hidden font-mono text-[10px] tracking-[0.2em] text-[#7c7972] uppercase transition-colors hover:text-bone xl:inline-flex"
                    >
                        Lab
                    </Link>
                    <Link
                        href="/photography"
                        className="hidden font-mono text-[10px] tracking-[0.2em] text-[#7c7972] uppercase transition-colors hover:text-bone xl:inline-flex"
                    >
                        Museum
                    </Link>

                    <Link
                        href="/contact"
                        className="hidden items-center border border-[#2c2b28] bg-[#0c0c0b] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#d4d0c8] uppercase transition-colors hover:border-[#5e5b55] hover:text-white focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:inline-flex"
                    >
                        Inquire
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={
                            mobileMenuOpen
                                ? 'Close navigation menu'
                                : 'Open navigation menu'
                        }
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-navigation-menu"
                        className="p-2 text-silver hover:text-bone focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none lg:hidden"
                    >
                        <div
                            className="flex w-5 flex-col gap-1.5"
                            aria-hidden="true"
                        >
                            <span
                                className={`block h-px bg-current transition-transform duration-200 ${
                                    mobileMenuOpen
                                        ? 'translate-y-1.75 rotate-45'
                                        : ''
                                }`}
                            />
                            <span
                                className={`block h-px bg-current transition-opacity duration-200 ${
                                    mobileMenuOpen ? 'opacity-0' : ''
                                }`}
                            />
                            <span
                                className={`block h-px bg-current transition-transform duration-200 ${
                                    mobileMenuOpen
                                        ? '-translate-y-1.75 -rotate-45'
                                        : ''
                                }`}
                            />
                        </div>
                    </button>
                </div>

                {/* Mobile Drawer */}
                {mobileMenuOpen && (
                    <div
                        id="mobile-navigation-menu"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile Navigation"
                        className="fixed inset-0 top-15.25 z-50 flex flex-col justify-between overflow-y-auto border-t border-[#1d1c1a] bg-[#050505] p-6 sm:p-8 lg:hidden"
                    >
                        <div className="space-y-8">
                            <div>
                                <span className="museum-eyebrow mb-3 block">
                                    Exhibition Chapters
                                </span>
                                <nav
                                    aria-label="Mobile chapters list"
                                    className="flex flex-col"
                                >
                                    {scenes.map((scene) => {
                                        const isActive =
                                            activeScene === scene.index;
                                        return (
                                            <button
                                                key={scene.key}
                                                type="button"
                                                onClick={() =>
                                                    handleJump(scene.index)
                                                }
                                                className={`flex items-center justify-between border-b border-[#1c1b19] py-3 text-left font-mono text-xs tracking-[0.2em] uppercase transition-colors ${
                                                    isActive
                                                        ? 'text-bone'
                                                        : 'text-muted-stone hover:text-bone'
                                                }`}
                                            >
                                                <span>
                                                    <span className="mr-3 text-[#5e5b55]">
                                                        {String(
                                                            scene.index,
                                                        ).padStart(2, '0')}
                                                    </span>
                                                    {scene.title}
                                                </span>
                                                <span className="text-[10px] text-[#6b6862]">
                                                    {scene.roman}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>

                            <div>
                                <span className="museum-eyebrow mb-3 block">
                                    Exhibition Wing Pages
                                </span>
                                <div className="grid grid-cols-2 gap-2.5 font-mono text-[11px] tracking-[0.18em] text-[#b4b0a8] uppercase">
                                    <Link
                                        href="/about"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Profile
                                    </Link>
                                    <Link
                                        href="/projects"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Projects
                                    </Link>
                                    <Link
                                        href="/skills"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Arsenal
                                    </Link>
                                    <Link
                                        href="/photography"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Museum
                                    </Link>
                                    <Link
                                        href="/workflow"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Workflow
                                    </Link>
                                    <Link
                                        href="/contact"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="museum-surface-obsidian p-3 hover:text-white"
                                    >
                                        Contact
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5 border-t border-[#1d1c1a] pt-6 font-mono text-[10px] text-[#7c7972]">
                            <p className="tracking-widest uppercase">
                                {locationCity}
                            </p>
                            <a
                                href={`mailto:${contactEmail}`}
                                className="break-all text-[#d4d0c8] hover:text-white"
                            >
                                {contactEmail}
                            </a>
                        </div>
                    </div>
                )}
            </header>
        </>
    );
};
