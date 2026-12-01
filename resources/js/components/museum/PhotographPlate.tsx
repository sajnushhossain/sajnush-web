import React from 'react';
import { PhotoItem } from '../../data/photography';
import { resolvePhotoCssAspect } from '../../data/mapCmsPhotograph';
import { LazyGalleryImage } from '../interface/LazyGalleryImage';

interface PhotographPlateProps {
    photo: PhotoItem;
    onClick?: () => void;
    aspect?: 'natural' | '4/3' | '16/10' | '16/9';
    badge?: string;
    showDescription?: boolean;
    featuredSpan?: boolean;
    sizes?: string;
    className?: string;
}

const FIXED_ASPECT_MAP = {
    '4/3': 'aspect-4/3',
    '16/10': 'aspect-16/10',
    '16/9': 'aspect-video max-h-145',
};

export const PhotographPlate: React.FC<PhotographPlateProps> = ({
    photo,
    onClick,
    aspect = 'natural',
    badge,
    showDescription = true,
    featuredSpan = false,
    sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
    className = '',
}) => {
    const gearLine = [photo.camera, photo.lens].filter(Boolean).join(' · ');
    const exposureLine = [
        photo.focalLength,
        photo.aperture,
        photo.shutterSpeed,
        photo.iso ? `ISO ${photo.iso}` : '',
    ]
        .filter(Boolean)
        .join(' · ');

    const naturalCssAspect =
        aspect === 'natural' ? resolvePhotoCssAspect(photo) : undefined;
    const isNatural = aspect === 'natural';
    const topLeftBadge = badge || photo.year || '';
    const altText = photo.altText || photo.title;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
        }
    };

    return (
        <article
            onClick={onClick}
            onKeyDown={handleKeyDown}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
            aria-label={
                onClick ? `Inspect photograph: ${photo.title}` : undefined
            }
            className={`group museum-surface-obsidian museum-interactive flex flex-col justify-between p-3.5 focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:p-4 ${
                onClick ? 'cursor-pointer' : ''
            } ${featuredSpan ? 'md:col-span-2' : ''} ${className}`}
        >
            <div className="space-y-3.5">
                {/* Matte Obsidian Plate Aperture — preserves authentic photo proportions when aspect="natural" */}
                <div
                    className={`relative overflow-hidden border border-[#1c1b19] bg-[#060606] ${
                        !isNatural ? FIXED_ASPECT_MAP[aspect] : ''
                    }`}
                    style={
                        isNatural && naturalCssAspect
                            ? { aspectRatio: naturalCssAspect }
                            : undefined
                    }
                >
                    <LazyGalleryImage
                        src={
                            featuredSpan
                                ? photo.optimizedSrc || photo.src
                                : photo.thumbnailSrc || photo.src
                        }
                        fallbackSrc={photo.src}
                        srcSet={photo.srcSet}
                        sizes={featuredSpan ? '95vw' : sizes}
                        alt={altText}
                        width={photo.width ?? undefined}
                        height={photo.height ?? undefined}
                        containerClassName={
                            isNatural && !naturalCssAspect ? 'min-h-50' : ''
                        }
                        className={
                            isNatural && !naturalCssAspect
                                ? 'mx-auto h-auto max-h-155 w-full object-contain brightness-[0.94] contrast-[1.06] grayscale filter transition-all duration-700 group-hover:scale-[1.02] group-hover:filter-none'
                                : 'h-full w-full object-cover object-center brightness-[0.94] contrast-[1.06] grayscale filter transition-all duration-700 group-hover:scale-[1.03] group-hover:filter-none'
                        }
                    />
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#060606]/70 via-transparent to-transparent" />

                    {(topLeftBadge || photo.aspectRatio) && (
                        <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.2em] text-[#e6e1d7] uppercase">
                            {topLeftBadge ? (
                                <span className="border border-[#272623] bg-[#050505]/85 px-2 py-0.5">
                                    {topLeftBadge}
                                </span>
                            ) : (
                                <span />
                            )}
                            {photo.aspectRatio && (
                                <span className="border border-[#272623] bg-[#050505]/85 px-2 py-0.5 text-[#a39f97]">
                                    {photo.aspectRatio}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Engraved Exhibition Plaque (only renders real CMS metadata) */}
                <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-lg text-bone transition-colors group-hover:text-white sm:text-xl">
                            {photo.title}
                        </h3>
                        {photo.series && (
                            <span className="shrink-0 font-mono text-[9px] tracking-widest text-[#7c7972] uppercase">
                                {photo.series}
                            </span>
                        )}
                    </div>

                    {showDescription && photo.description && (
                        <p className="line-clamp-2 font-mono text-xs leading-relaxed text-[#9c9890]">
                            {photo.description}
                        </p>
                    )}

                    {(gearLine || exposureLine) && (
                        <div className="space-y-0.5 border-t border-[#191816] pt-2 font-mono text-[10px] text-[#7c7972]">
                            {gearLine && (
                                <div className="truncate">{gearLine}</div>
                            )}
                            {exposureLine && (
                                <div className="truncate text-[#b4b0a8]">
                                    {exposureLine}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#191816] pt-3 font-mono text-[9px] tracking-widest text-[#6b6862] uppercase">
                <span className="truncate">
                    {[photo.location, photo.year].filter(Boolean).join(' · ') ||
                        'Archival Plate'}
                </span>
                <span className="shrink-0 text-[#a39f97] transition-colors group-hover:text-bone">
                    Inspect Plate →
                </span>
            </div>
        </article>
    );
};
