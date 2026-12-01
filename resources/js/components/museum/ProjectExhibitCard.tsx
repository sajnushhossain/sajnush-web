import React from 'react';
import { Link } from '@inertiajs/react';
import { LazyGalleryImage } from '../interface/LazyGalleryImage';
import { getSafeExternalUrl } from '../../lib/safeUrl';

export interface ProjectExhibitData {
    id: number | string;
    slug: string;
    title: string;
    category?: string | null;
    role?: string | null;
    client?: string | null;
    description: string;
    technologies?: string[] | null;
    image?: string | null;
    images?: Array<{ id?: number; image_path: string }> | null;
    url?: string | null;
    github_url?: string | null;
    sort_order?: number | null;
}

interface ProjectExhibitCardProps {
    project: ProjectExhibitData;
    index: number;
    active?: boolean;
    onSelect?: () => void;
    onQuickView?: () => void;
    className?: string;
}

export const ProjectExhibitCard: React.FC<ProjectExhibitCardProps> = ({
    project,
    index,
    active = false,
    onSelect,
    onQuickView,
    className = '',
}) => {
    const num = String(project.sort_order || index + 1).padStart(2, '0');
    const techs: string[] = Array.isArray(project.technologies)
        ? project.technologies
        : [];
    const safeLiveUrl = getSafeExternalUrl(project.url);
    const safeGithubUrl = getSafeExternalUrl(project.github_url);
    const galleryCount = Array.isArray(project.images)
        ? project.images.length
        : 0;

    const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (!onSelect || e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
        }
    };

    return (
        <article
            onClick={onSelect}
            onKeyDown={handleCardKeyDown}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={
                onSelect
                    ? `Select exhibit blueprint: ${project.title}`
                    : undefined
            }
            className={`group museum-surface-obsidian museum-interactive flex flex-col justify-between p-5 focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:p-6 ${
                onSelect ? 'cursor-pointer' : ''
            } ${active ? 'border-[#7c7972]!' : ''} ${className}`}
        >
            <div className="space-y-4">
                {project.image && (
                    <div className="relative aspect-video w-full overflow-hidden border border-[#1c1b19] bg-obsidian">
                        <LazyGalleryImage
                            src={project.image}
                            alt={project.title}
                            className="h-full w-full object-cover object-center brightness-[0.88] contrast-[1.08] grayscale filter transition-all duration-700 group-hover:scale-[1.03] group-hover:filter-none"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#090909] via-transparent to-transparent" />
                        {galleryCount > 0 && (
                            <span className="pointer-events-none absolute right-2.5 bottom-2.5 border border-[#272623] bg-[#050505]/85 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-[#d4d0c8] uppercase">
                                {galleryCount}{' '}
                                {galleryCount === 1 ? 'VIEW' : 'VIEWS'}
                            </span>
                        )}
                    </div>
                )}

                <div className="flex items-center justify-between gap-2 border-b border-[#191816] pb-3 font-mono text-[10px] tracking-[0.2em] text-[#7c7972] uppercase">
                    <span className="text-[#b4b0a8]">EXHIBIT // {num}</span>
                    <span className="truncate">
                        {project.category || 'Engineering'}
                    </span>
                </div>

                <div>
                    <h3 className="font-serif text-xl text-bone transition-colors group-hover:text-white sm:text-2xl">
                        {project.title}
                    </h3>
                    {(project.role || project.client) && (
                        <p className="mt-1 font-mono text-[10px] tracking-wider text-muted-stone uppercase">
                            {[project.role, project.client]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                    )}
                </div>

                <p className="line-clamp-3 text-xs leading-relaxed font-light text-[#a39f97]">
                    {project.description}
                </p>
            </div>

            <div className="mt-5 space-y-4 border-t border-[#191816] pt-5">
                {techs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {techs.slice(0, 5).map((tech) => (
                            <span
                                key={tech}
                                className="border border-titanium bg-charcoal px-2 py-0.5 font-mono text-[10px] text-silver"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                )}

                <div
                    className="flex flex-wrap items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                >
                    <Link
                        href={`/projects/${project.slug}`}
                        className="flex-1 bg-bone px-3 py-2 text-center font-mono text-[10px] font-semibold tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-white"
                    >
                        Case Study →
                    </Link>
                    {onQuickView && (
                        <button
                            type="button"
                            onClick={onQuickView}
                            className="border border-[#2c2b28] px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-[#d4d0c8] uppercase transition-colors hover:border-[#5e5b55] hover:text-white"
                        >
                            Quick View
                        </button>
                    )}
                    {safeLiveUrl && (
                        <a
                            href={safeLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Live Build"
                            className="border border-[#2c2b28] px-2.5 py-2 font-mono text-[10px] text-silver uppercase transition-colors hover:border-[#5e5b55] hover:text-white"
                        >
                            Live ↗
                        </a>
                    )}
                    {safeGithubUrl && (
                        <a
                            href={safeGithubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="GitHub Repository"
                            className="border border-titanium px-2.5 py-2 font-mono text-[10px] text-[#a39f97] uppercase transition-colors hover:border-[#5e5b55] hover:text-white"
                        >
                            GH ↗
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
};
