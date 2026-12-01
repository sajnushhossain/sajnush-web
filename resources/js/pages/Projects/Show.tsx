import React, { useEffect, useState } from 'react';
import { EditorialLayout } from '../../layouts/EditorialLayout';
import { LazyGalleryImage } from '../../components/interface/LazyGalleryImage';
import { ProjectArchitectureDiagram } from '../../components/interface/ProjectArchitectureDiagram';
import { getSafeExternalUrl } from '../../lib/safeUrl';
import { Link } from '@inertiajs/react';

interface ProjectShowProps {
    project: any;
    otherProjects?: any[];
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
    isPreview?: boolean;
    previewStatus?: string;
}

export default function ProjectShow({
    project,
    otherProjects = [],
    meta,
    isPreview = false,
    previewStatus,
}: ProjectShowProps) {
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

    const projectTitle = project.title;
    const projectSummary = project.description;
    const projectObjectives = project.objectives;
    const projectNumber = String(project.sort_order || 1).padStart(2, '0');
    const projectCategory = project.category;
    const projectYear = project.created_at
        ? String(project.created_at).slice(0, 4)
        : '';
    const projectRole = project.role || null;
    const projectClient = project.client || null;
    const projectProblem = project.problem;
    const projectSolution = project.solution;
    const projectCaseStudy = project.case_study;
    const projectTechs: string[] = Array.isArray(project.technologies)
        ? project.technologies
        : [];
    const safeLiveUrl = getSafeExternalUrl(project.url);
    const safeGithubUrl = getSafeExternalUrl(project.github_url);
    const projectImage = project.image;
    const projectImages: Array<{
        id?: number;
        image_path: string;
        caption?: string | null;
    }> = Array.isArray(project.images) ? project.images : [];

    useEffect(() => {
        if (lightboxIdx === null) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setLightboxIdx(null);
            if (e.key === 'ArrowRight' && projectImages.length > 1) {
                setLightboxIdx((prev) =>
                    prev === null ? null : (prev + 1) % projectImages.length,
                );
            }
            if (e.key === 'ArrowLeft' && projectImages.length > 1) {
                setLightboxIdx((prev) =>
                    prev === null
                        ? null
                        : (prev - 1 + projectImages.length) %
                          projectImages.length,
                );
            }
        };
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = 'unset';
        };
    }, [lightboxIdx, projectImages.length]);

    const activeGalleryItem =
        lightboxIdx !== null && projectImages[lightboxIdx]
            ? projectImages[lightboxIdx]
            : null;

    return (
        <EditorialLayout
            title={meta?.title || `${projectTitle} · Case Study`}
            description={meta?.description || projectSummary}
            keywords={meta?.keywords}
            ogImage={meta?.og_image || projectImage}
            canonicalUrl={meta?.canonical_url || null}
            chapter={`Developer Laboratory // Exhibit ${projectNumber}`}
        >
            <div className="space-y-16">
                {isPreview && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#4a4742] bg-[#141310] p-4 font-mono text-xs text-[#e6e1d7]">
                        <div>
                            <span className="font-semibold tracking-widest uppercase">
                                Admin Preview Mode
                            </span>
                            <span className="mx-2 text-[#7c7972]">
                                &middot;
                            </span>
                            <span>
                                Current Status:{' '}
                                <strong className="uppercase">
                                    {previewStatus || 'draft'}
                                </strong>{' '}
                                (not visible publicly until published)
                            </span>
                        </div>
                        <Link
                            href="/admin/projects"
                            className="border border-[#3a3834] bg-[#0a0a0a] px-3 py-1 text-[10px] tracking-wider text-bone uppercase hover:border-white"
                        >
                            Return to Control Room
                        </Link>
                    </div>
                )}

                <div>
                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-stone uppercase transition-colors hover:text-bone"
                    >
                        <span>←</span>
                        <span>Back to Developer Laboratory</span>
                    </Link>
                </div>

                {/* Exhibit Hero Header */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-stone uppercase">
                        <span className="text-[#e6e1d7]">
                            EXHIBIT // {projectNumber}
                        </span>
                        {projectCategory && (
                            <>
                                <span>·</span>
                                <span>{projectCategory}</span>
                            </>
                        )}
                        {projectYear && (
                            <>
                                <span>·</span>
                                <span>{projectYear}</span>
                            </>
                        )}
                        {projectRole && (
                            <>
                                <span>·</span>
                                <span className="text-silver">
                                    {projectRole}
                                </span>
                            </>
                        )}
                        {projectClient && (
                            <>
                                <span>·</span>
                                <span className="text-silver">
                                    {projectClient}
                                </span>
                            </>
                        )}
                    </div>

                    <h1 className="museum-display text-3xl sm:text-5xl">
                        {projectTitle}
                    </h1>

                    <p className="max-w-3xl font-mono text-base leading-relaxed text-[#b4b0a8] sm:text-lg">
                        {projectSummary}
                    </p>

                    {(safeLiveUrl || safeGithubUrl) && (
                        <div className="flex flex-wrap items-center gap-4 border-t border-[#1f1e1c] pt-4">
                            {safeLiveUrl && (
                                <a
                                    href={safeLiveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-bone px-5 py-2.5 font-mono text-xs font-semibold tracking-widest text-[#050505] uppercase transition-colors hover:bg-white"
                                >
                                    Launch Live Project ↗
                                </a>
                            )}
                            {safeGithubUrl && (
                                <a
                                    href={safeGithubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="border border-[#34322e] bg-[#0c0c0b] px-5 py-2.5 font-mono text-xs tracking-widest text-[#e6e1d7] uppercase transition-colors hover:border-[#7c7972] hover:text-white"
                                >
                                    GitHub Repository ↗
                                </a>
                            )}
                        </div>
                    )}
                </div>

                {/* Cover Visual */}
                {projectImage && (
                    <div className="relative aspect-video w-full overflow-hidden border border-[#22211e] bg-obsidian">
                        <LazyGalleryImage
                            src={projectImage}
                            alt={`${projectTitle} — primary interface`}
                            className="h-full w-full object-cover object-center contrast-[1.04] filter"
                        />
                    </div>
                )}

                {/* Project Objectives (Rendered Strictly When Present) */}
                {projectObjectives && (
                    <div className="museum-surface-stone space-y-3 p-6 sm:p-8">
                        <span className="museum-eyebrow block">
                            Specification // Project Objectives
                        </span>
                        <h2 className="font-serif text-2xl text-bone">
                            Core Objectives
                        </h2>
                        <p className="font-mono text-sm leading-relaxed whitespace-pre-line text-silver">
                            {projectObjectives}
                        </p>
                    </div>
                )}

                {/* Detailed Case Study */}
                {projectCaseStudy && (
                    <div className="museum-surface-obsidian space-y-4 p-6 sm:p-8">
                        <span className="museum-eyebrow block">
                            Architectural Dossier
                        </span>
                        <h2 className="font-serif text-2xl text-bone">
                            Deep Technical Analysis
                        </h2>
                        <p className="font-mono text-sm leading-relaxed whitespace-pre-line text-[#b4b0a8]">
                            {projectCaseStudy}
                        </p>
                    </div>
                )}

                {/* Verified Architecture Blueprint (Strictly From Real Project Data) */}
                <ProjectArchitectureDiagram
                    title={projectTitle}
                    category={projectCategory}
                    technologies={projectTechs}
                    problem={projectProblem}
                    solution={projectSolution}
                />

                {/* Challenges & Solutions */}
                {(projectProblem || projectSolution) && (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {projectProblem && (
                            <div className="museum-surface-obsidian space-y-3 p-6 sm:p-8">
                                <span className="block font-mono text-xs tracking-[0.25em] text-[#9c9890] uppercase">
                                    The Challenge // Problem
                                </span>
                                <h3 className="font-serif text-xl text-bone">
                                    Observed Fragility
                                </h3>
                                <p className="font-mono text-xs leading-relaxed whitespace-pre-line text-[#a39f97] sm:text-sm">
                                    {projectProblem}
                                </p>
                            </div>
                        )}
                        {projectSolution && (
                            <div className="museum-surface-stone space-y-3 p-6 sm:p-8">
                                <span className="block font-mono text-xs tracking-[0.25em] text-[#e6e1d7] uppercase">
                                    The Architecture // Solution
                                </span>
                                <h3 className="font-serif text-xl text-bone">
                                    Resilient Engineering
                                </h3>
                                <p className="font-mono text-xs leading-relaxed whitespace-pre-line text-silver sm:text-sm">
                                    {projectSolution}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Technology Stack */}
                {projectTechs.length > 0 && (
                    <div className="space-y-4">
                        <span className="museum-eyebrow block">
                            Verified Technology Stack
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {projectTechs.map((tech: string, i: number) => (
                                <span
                                    key={i}
                                    className="border border-[#272624] bg-charcoal px-3 py-1 font-mono text-xs text-[#e6e1d7]"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Interactive Image Gallery */}
                {projectImages.length > 0 && (
                    <div className="space-y-6 border-t border-[#1f1e1c] pt-6">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.28em] text-muted-stone uppercase">
                            <span>
                                Interface Captures &amp; Gallery (
                                {projectImages.length})
                            </span>
                            <span>Click frame to inspect fullscreen</span>
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            {projectImages.map((img, i) => (
                                <button
                                    key={img.id ?? i}
                                    type="button"
                                    onClick={() => setLightboxIdx(i)}
                                    className="museum-surface-obsidian museum-interactive group overflow-hidden text-left"
                                >
                                    <div className="aspect-16/10 overflow-hidden bg-obsidian">
                                        <LazyGalleryImage
                                            src={img.image_path}
                                            alt={
                                                img.caption ||
                                                `${projectTitle} interface view ${i + 1}`
                                            }
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                        />
                                    </div>
                                    {img.caption && (
                                        <p className="border-t border-[#1c1b19] p-3.5 font-mono text-[11px] text-[#a39f97]">
                                            {img.caption}
                                        </p>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Related Published Case Studies */}
                {otherProjects.length > 0 && (
                    <div className="space-y-6 border-t border-[#1f1e1c] pt-10">
                        <span className="museum-eyebrow block">
                            More Engineering Exhibits
                        </span>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {otherProjects.map((op: any) => (
                                <Link
                                    key={op.id}
                                    href={`/projects/${op.slug}`}
                                    className="museum-surface-obsidian museum-interactive block space-y-2 p-5"
                                >
                                    <span className="font-mono text-[10px] text-[#7c7972] uppercase">
                                        {op.category}
                                    </span>
                                    <h4 className="font-serif text-lg text-bone">
                                        {op.title}
                                    </h4>
                                    <p className="line-clamp-2 font-mono text-xs text-muted-stone">
                                        {op.description}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Project Gallery Fullscreen Lightbox */}
            {activeGalleryItem && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Inspect ${projectTitle} gallery image`}
                    onClick={() => setLightboxIdx(null)}
                    className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050505]/96 p-4 sm:p-8"
                >
                    <div
                        className="flex items-center justify-between gap-3 border-b border-[#1d1c1a] pb-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <span className="truncate font-mono text-xs text-[#d4d0c8]">
                            {projectTitle} · Frame {(lightboxIdx ?? 0) + 1} /{' '}
                            {projectImages.length}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                            {projectImages.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLightboxIdx((prev) =>
                                                prev === null
                                                    ? null
                                                    : (prev -
                                                          1 +
                                                          projectImages.length) %
                                                      projectImages.length,
                                            )
                                        }
                                        className="border border-[#2c2b28] px-2.5 py-1 font-mono text-[10px] text-[#d4d0c8] hover:text-white"
                                    >
                                        ← PREV
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLightboxIdx((prev) =>
                                                prev === null
                                                    ? null
                                                    : (prev + 1) %
                                                      projectImages.length,
                                            )
                                        }
                                        className="border border-[#2c2b28] px-2.5 py-1 font-mono text-[10px] text-[#d4d0c8] hover:text-white"
                                    >
                                        NEXT →
                                    </button>
                                </>
                            )}
                            <button
                                type="button"
                                onClick={() => setLightboxIdx(null)}
                                className="border border-[#3a3834] px-2.5 py-1 font-mono text-[10px] text-bone"
                            >
                                ESC [×]
                            </button>
                        </div>
                    </div>

                    <div
                        className="flex flex-1 items-center justify-center py-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={activeGalleryItem.image_path}
                            alt={activeGalleryItem.caption || projectTitle}
                            className="max-h-[76vh] max-w-full border border-[#242320] bg-[#080808] object-contain"
                        />
                    </div>

                    {activeGalleryItem.caption && (
                        <div
                            className="border-t border-[#1d1c1a] pt-3 text-center font-mono text-xs text-[#b4b0a8]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {activeGalleryItem.caption}
                        </div>
                    )}
                </div>
            )}
        </EditorialLayout>
    );
}
