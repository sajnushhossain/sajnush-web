import React, { useEffect, Suspense, lazy } from 'react';
import { Head } from '@inertiajs/react';
import { SceneManager } from '../components/cinematic/SceneManager';
import { SceneIndicator } from '../components/cinematic/SceneIndicator';
import { Navigation } from '../components/interface/Navigation';
import { LoadingScreen } from '../components/interface/LoadingScreen';
import {
    masterTimeline,
    resolveActiveScenes,
} from '../animations/masterTimeline';
import { resolveLivingArchitectureConfig } from '../animations/livingArchitectureConfig';

// Lazy-load the 3D WebGL Canvas for fast initial DOM hydration and code splitting
const CinematicCanvas = lazy(
    () => import('../components/cinematic/CinematicCanvas'),
);

interface HomeProps {
    meta?: {
        title: string;
        tagline?: string;
        description: string;
        keywords?: string;
        brand: string;
        location: string;
        author: string;
        og_image?: string | null;
        canonical_url?: string | null;
        og_type?: string;
        og_site_name?: string;
        twitter_card?: string;
        twitter_handle?: string | null;
    };
    profile?: any;
    projects?: any[];
    heroProject?: any;
    collections?: any[];
    featuredCollection?: any;
    featuredPhotos?: any[];
    skillCategories?: any[];
    skills?: any[];
    services?: any[];
    equipment?: any[];
    workflowSteps?: any[];
    testimonials?: any[];
    socialLinks?: any[];
    settings?: any;
    exhibition?: {
        scene_order?: string[];
        scene_visibility?: Record<string, boolean>;
        anim_reduced_motion_mode?: string;
    };
    status?: string;
}

class CanvasErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean }
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error: unknown) {
        console.warn('3D WebGL Canvas fallback active:', error);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 -z-10 bg-[#050505]"
                />
            );
        }
        return this.props.children;
    }
}

export default function Home({
    meta,
    profile,
    projects = [],
    heroProject,
    collections = [],
    featuredCollection,
    featuredPhotos = [],
    skillCategories = [],
    skills = [],
    services = [],
    equipment = [],
    workflowSteps = [],
    testimonials = [],
    socialLinks = [],
    settings = {},
    exhibition,
    status,
}: HomeProps) {
    const pageTitle =
        meta?.title || settings?.site_name || 'SAJNUSH — The Art of Becoming';
    const pageDescription =
        meta?.description ||
        settings?.seo_description ||
        profile?.bio ||
        'Laravel Full-Stack Developer, 3D Website Creator & Documentary Photographer. Where Logic Meets The Shutter.';

    const activeScenes = React.useMemo(
        () =>
            resolveActiveScenes(
                exhibition?.scene_order,
                exhibition?.scene_visibility,
            ),
        [exhibition],
    );

    const livingConfig = React.useMemo(
        () =>
            resolveLivingArchitectureConfig({
                ...settings,
                ...(exhibition?.anim_reduced_motion_mode
                    ? {
                          anim_reduced_motion_mode:
                              exhibition.anim_reduced_motion_mode,
                      }
                    : {}),
            }),
        [settings, exhibition],
    );

    // Keyboard navigation between active exhibition scenes (never hijacks normal scroll)
    useEffect(() => {
        const sceneCount = activeScenes.length;
        const handleKeyDown = (e: KeyboardEvent) => {
            const activeTag = document.activeElement?.tagName;
            if (
                activeTag === 'INPUT' ||
                activeTag === 'TEXTAREA' ||
                activeTag === 'SELECT'
            ) {
                return;
            }

            if (
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                e.key >= '1' &&
                e.key <= String(sceneCount)
            ) {
                masterTimeline.scrollToScene(Number(e.key));
                return;
            }

            if (e.key === 'PageDown' || (e.altKey && e.key === 'ArrowDown')) {
                e.preventDefault();
                const nextScene = Math.min(
                    sceneCount,
                    masterTimeline.activeScene + 1,
                );
                masterTimeline.scrollToScene(nextScene);
            } else if (
                e.key === 'PageUp' ||
                (e.altKey && e.key === 'ArrowUp')
            ) {
                e.preventDefault();
                const prevScene = Math.max(1, masterTimeline.activeScene - 1);
                masterTimeline.scrollToScene(prevScene);
            } else if (e.key === 'Home') {
                e.preventDefault();
                masterTimeline.scrollToVoid();
            } else if (e.key === 'End') {
                e.preventDefault();
                masterTimeline.scrollToScene(sceneCount);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeScenes.length]);

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#050505] font-sans text-bone antialiased selection:bg-[#272624] selection:text-bone">
            <Head>
                <title>{pageTitle}</title>
                <meta name="description" content={pageDescription} />
                {meta?.keywords && (
                    <meta name="keywords" content={meta.keywords} />
                )}
                {meta?.canonical_url && (
                    <link rel="canonical" href={meta.canonical_url} />
                )}
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={pageDescription} />
                {meta?.og_site_name && (
                    <meta property="og:site_name" content={meta.og_site_name} />
                )}
                {meta?.og_image && (
                    <meta property="og:image" content={meta.og_image} />
                )}
                <meta property="og:type" content={meta?.og_type || 'website'} />
                <meta
                    name="twitter:card"
                    content={meta?.twitter_card || 'summary_large_image'}
                />
                {meta?.twitter_handle && (
                    <meta name="twitter:site" content={meta.twitter_handle} />
                )}
                <meta name="twitter:title" content={pageTitle} />
                <meta name="twitter:description" content={pageDescription} />
                {meta?.og_image && (
                    <meta name="twitter:image" content={meta.og_image} />
                )}
                <meta name="theme-color" content="#050505" />
            </Head>

            {/* Editorial Loading Curtain */}
            <LoadingScreen />

            {/* Architectural Fixed Navigation */}
            <Navigation scenes={activeScenes} />

            {/* Vertical Roman Chapter Indicator */}
            <SceneIndicator scenes={activeScenes} />

            {/* Continuous 3D Basalt & Obsidian Fragment Canvas */}
            <CanvasErrorBoundary>
                <Suspense
                    fallback={
                        <div
                            aria-hidden="true"
                            className="pointer-events-none fixed inset-0 -z-10 bg-[#050505]"
                        />
                    }
                >
                    <CinematicCanvas config={livingConfig} />
                </Suspense>
            </CanvasErrorBoundary>

            {/* Configured Sequential Museum DOM Experience */}
            <main
                id="main-content"
                tabIndex={-1}
                className="focus:outline-none"
            >
                <SceneManager
                    scenes={activeScenes}
                    profile={profile}
                    projects={projects}
                    heroProject={heroProject}
                    collections={collections}
                    featuredCollection={featuredCollection}
                    featuredPhotos={featuredPhotos}
                    skillCategories={skillCategories}
                    skills={skills}
                    services={services}
                    equipment={equipment}
                    workflowSteps={workflowSteps}
                    testimonials={testimonials}
                    socialLinks={socialLinks}
                    settings={settings}
                    status={status}
                />
            </main>
        </div>
    );
}
