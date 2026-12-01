import React, { useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { Project } from '../../data/projects';
import { getSafeExternalUrl } from '../../lib/safeUrl';

interface ProjectViewerProps {
    project: Project | null;
    onClose: () => void;
}

export const ProjectViewer: React.FC<ProjectViewerProps> = ({
    project,
    onClose,
}) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (project) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [project, onClose]);

    if (!project) return null;

    const safeLiveUrl = getSafeExternalUrl(project.liveUrl);
    const safeGithubUrl = getSafeExternalUrl(project.githubUrl);
    const headerMeta = [
        `Exhibit ${project.number}`,
        project.category,
        project.year,
    ].filter(Boolean);
    const galleryItems = Array.isArray(project.gallery) ? project.gallery : [];

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-viewer-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/95 p-4 sm:p-6 md:p-12"
            onClick={onClose}
        >
            <div
                className="museum-surface-obsidian relative max-h-[90vh] w-full max-w-4xl overflow-y-auto p-6 text-bone shadow-2xl sm:p-10"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header bar */}
                <div className="mb-8 flex items-start justify-between gap-4 border-b border-[#1d1c1a] pb-6">
                    <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2.5 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                            {headerMeta.map((item, idx) => (
                                <React.Fragment key={idx}>
                                    {idx > 0 && <span>·</span>}
                                    <span>{item}</span>
                                </React.Fragment>
                            ))}
                        </div>
                        <h2
                            id="project-viewer-title"
                            className="font-serif text-2xl tracking-wide text-bone md:text-3xl"
                        >
                            {project.title}
                        </h2>
                        {project.subtitle && (
                            <p className="mt-1 font-mono text-sm tracking-wider text-[#a39f97]">
                                {project.subtitle}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        autoFocus
                        aria-label="Close project modal"
                        className="shrink-0 border border-titanium p-2 font-mono text-xs text-[#7c7972] transition-colors hover:border-[#5e5b55] hover:text-bone focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none"
                    >
                        ESC [×]
                    </button>
                </div>

                {/* Project Visual Showcase */}
                {project.image && (
                    <div className="relative mb-8 aspect-16/8 w-full overflow-hidden border border-[#22211e] bg-basalt sm:aspect-16/7">
                        <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-center brightness-90 contrast-[1.1] grayscale filter transition-all duration-700 hover:filter-none"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-obsidian via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 border border-titanium bg-[#050505]/85 px-2.5 py-1 font-mono text-[9px] tracking-widest text-[#a39f97]">
                            ARCHIVAL SPECIMEN // {project.id.toUpperCase()}
                        </div>
                    </div>
                )}

                {/* Content grid */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Left 2 cols: Narrative, Objectives, Features & Gallery */}
                    <div className="space-y-6 lg:col-span-2">
                        <div>
                            <h3 className="mb-2 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                Architectural Abstract
                            </h3>
                            <p className="text-sm leading-relaxed font-light whitespace-pre-line text-silver md:text-base">
                                {project.description}
                            </p>
                        </div>

                        {project.objectives && (
                            <div className="border-l-2 border-[#4a4742] bg-basalt p-4">
                                <h3 className="mb-1.5 font-mono text-[10px] tracking-widest text-muted-stone uppercase">
                                    Project Objectives
                                </h3>
                                <p className="font-mono text-xs leading-relaxed whitespace-pre-line text-[#dcd8d0]">
                                    {project.objectives}
                                </p>
                            </div>
                        )}

                        {project.features.length > 0 && (
                            <div>
                                <h3 className="mb-3 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Challenges &amp; Engineering Notes
                                </h3>
                                <ul className="space-y-2.5">
                                    {project.features.map((feat, idx) => (
                                        <li
                                            key={idx}
                                            className="flex items-start gap-3 text-xs text-[#a39f97] md:text-sm"
                                        >
                                            <span className="mt-0.5 font-mono text-[#5e5b55]">
                                                0{idx + 1}
                                            </span>
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {project.architecture && (
                            <div>
                                <h3 className="mb-2 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    System Architecture
                                </h3>
                                <p className="border border-[#22211e] bg-charcoal p-4 font-mono text-xs leading-relaxed whitespace-pre-line text-[#a39f97] md:text-sm">
                                    {project.architecture}
                                </p>
                            </div>
                        )}

                        {galleryItems.length > 0 && (
                            <div>
                                <h3 className="mb-3 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Interface Gallery ({galleryItems.length})
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {galleryItems.slice(0, 4).map((img, i) => (
                                        <div
                                            key={img.id ?? i}
                                            className="overflow-hidden border border-[#22211e] bg-basalt"
                                        >
                                            <img
                                                src={img.image_path}
                                                alt={
                                                    img.caption ||
                                                    `${project.title} gallery view ${i + 1}`
                                                }
                                                loading="lazy"
                                                decoding="async"
                                                className="aspect-16/10 w-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right col: Stack, Verified Links & Full Case Study */}
                    <div className="space-y-6 border-t border-[#1d1c1a] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                        {project.technologies.length > 0 && (
                            <div>
                                <h3 className="mb-3 font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                    Technology Stack
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {project.technologies.map((tech) => (
                                        <span
                                            key={tech}
                                            className="border border-titanium bg-charcoal px-2.5 py-1 font-mono text-xs text-[#d4d0c8]"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="space-y-2.5 border-t border-[#1d1c1a] pt-5">
                            <h3 className="font-mono text-xs tracking-widest text-[#7c7972] uppercase">
                                Verified Links
                            </h3>
                            <div className="flex flex-col gap-2">
                                <Link
                                    href={`/projects/${project.slug || project.id}`}
                                    onClick={onClose}
                                    className="bg-bone px-4 py-2.5 text-center font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-white"
                                >
                                    Open Full Case Study →
                                </Link>
                                {safeLiveUrl && (
                                    <a
                                        href={safeLiveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border border-[#34322e] bg-[#0c0c0b] px-4 py-2 text-center font-mono text-[10px] tracking-[0.2em] text-[#e6e1d7] uppercase transition-colors hover:border-[#7c7972] hover:text-white"
                                    >
                                        Launch Live Project ↗
                                    </a>
                                )}
                                {safeGithubUrl && (
                                    <a
                                        href={safeGithubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border border-titanium px-4 py-2 text-center font-mono text-[10px] tracking-[0.2em] text-[#a39f97] uppercase transition-colors hover:border-[#5e5b55] hover:text-bone"
                                    >
                                        GitHub Repository ↗
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
