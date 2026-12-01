import React, { useState } from 'react';
import { EditorialLayout } from '../../layouts/EditorialLayout';
import type { PhotoItem } from '../../data/photography';
import { mapCmsPhotograph } from '../../data/mapCmsPhotograph';
import { PhotographyViewer } from '../../components/interface/PhotographyViewer';
import { PhotographPlate } from '../../components/museum';
import { Link } from '@inertiajs/react';

interface PhotographyShowProps {
    collectionId?: string;
    collection?: any;
    photographs?: any[];
    otherCollections?: any[];
    isPreview?: boolean;
    previewStatus?: string;
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
}

export default function PhotographyShow({
    collectionId,
    collection,
    photographs = [],
    otherCollections = [],
    isPreview = false,
    previewStatus,
    meta,
}: PhotographyShowProps) {
    const currentTitle = collection?.title || 'Visual Collection';
    const currentSubtitle = collection?.subtitle || '';
    const currentNotes = collection?.description || '';
    const currentId = collection?.slug || collectionId || '';
    const currentLocation =
        collection?.subtitle?.split('(')[0]?.trim() || 'Archive';

    // Map published database photographs strictly with zero invented metadata
    const items: PhotoItem[] = photographs.map((p) =>
        mapCmsPhotograph(p, currentTitle),
    );

    const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);
    const [viewMode, setViewMode] = useState<'exhibition' | 'grid'>(
        'exhibition',
    );
    const [opticFilter, setOpticFilter] = useState<string>('ALL');

    const opticOptions = Array.from(
        new Set(items.map((p) => p.focalLength).filter(Boolean)),
    );

    const visibleItems =
        opticFilter === 'ALL'
            ? items
            : items.filter((p) => p.focalLength === opticFilter);

    const handleNext = () => {
        if (!activePhoto || visibleItems.length === 0) return;
        const idx = visibleItems.findIndex((p) => p.id === activePhoto.id);
        setActivePhoto(visibleItems[(idx + 1) % visibleItems.length]);
    };

    const handlePrev = () => {
        if (!activePhoto || visibleItems.length === 0) return;
        const idx = visibleItems.findIndex((p) => p.id === activePhoto.id);
        setActivePhoto(
            visibleItems[(idx - 1 + visibleItems.length) % visibleItems.length],
        );
    };

    return (
        <EditorialLayout
            title={meta?.title || `${currentTitle} · Visual Collection`}
            description={meta?.description || currentNotes}
            keywords={meta?.keywords}
            ogImage={meta?.og_image || collection?.cover_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter={`Photo Folder // ${currentTitle.toUpperCase()}`}
        >
            <div className="space-y-12">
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
                                Collection Status:{' '}
                                <strong className="uppercase">
                                    {previewStatus || 'draft'}
                                </strong>{' '}
                                (includes draft plates for pre-publish review)
                            </span>
                        </div>
                        <Link
                            href="/admin/collections"
                            className="border border-[#3a3834] bg-[#0a0a0a] px-3 py-1 text-[10px] tracking-wider text-bone uppercase hover:border-white"
                        >
                            Return to Control Room
                        </Link>
                    </div>
                )}
                {/* Back button */}
                <div>
                    <Link
                        href="/photography"
                        className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#7c7972] uppercase transition-colors hover:text-bone"
                    >
                        <span>← </span>
                        <span>Back to All Collections</span>
                    </Link>
                </div>

                {/* Header */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#7c7972] uppercase">
                        <span>SERIES // {currentId}</span>
                        {currentLocation && (
                            <>
                                <span>·</span>
                                <span>{currentLocation}</span>
                            </>
                        )}
                        <span>·</span>
                        <span className="text-[#a39f97]">
                            {items.length}{' '}
                            {isPreview
                                ? items.length === 1
                                    ? 'PLATE'
                                    : 'PLATES'
                                : items.length === 1
                                  ? 'PUBLISHED PLATE'
                                  : 'PUBLISHED PLATES'}
                        </span>
                    </div>

                    <h1 className="museum-display text-3xl sm:text-5xl">
                        {currentTitle}
                    </h1>

                    {currentSubtitle && (
                        <p className="max-w-3xl font-mono text-base leading-relaxed text-[#a39f97]">
                            {currentSubtitle}
                        </p>
                    )}

                    {currentNotes && (
                        <blockquote className="max-w-3xl border-l border-[#4a4742] py-1 pl-4 text-xs font-light text-muted-stone">
                            "{currentNotes}"
                        </blockquote>
                    )}
                </div>

                {/* Museum Controls: View Mode & Optical Filter */}
                {items.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#1f1e1c] py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                            <span className="mr-1 text-[#6b6862] uppercase">
                                Optic:
                            </span>
                            <button
                                type="button"
                                onClick={() => setOpticFilter('ALL')}
                                className={`border px-2.5 py-1 uppercase ${
                                    opticFilter === 'ALL'
                                        ? 'border-[#52504b] bg-[#171615] text-white'
                                        : 'border-[#22211e] text-muted-stone hover:text-white'
                                }`}
                            >
                                ALL ({items.length})
                            </button>
                            {opticOptions.map((opt) => (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setOpticFilter(opt)}
                                    className={`border px-2.5 py-1 uppercase ${
                                        opticFilter === opt
                                            ? 'border-[#52504b] bg-[#171615] text-white'
                                            : 'border-[#22211e] text-muted-stone hover:text-white'
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase">
                            <button
                                type="button"
                                onClick={() => setViewMode('exhibition')}
                                className={`border px-3 py-1 ${
                                    viewMode === 'exhibition'
                                        ? 'border-bone bg-bone font-semibold text-[#050505]'
                                        : 'border-[#262522] text-[#9c9890] hover:text-white'
                                }`}
                            >
                                Exhibition Plates
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                className={`border px-3 py-1 ${
                                    viewMode === 'grid'
                                        ? 'border-bone bg-bone font-semibold text-[#050505]'
                                        : 'border-[#262522] text-[#9c9890] hover:text-white'
                                }`}
                            >
                                Contact Sheet
                            </button>
                        </div>
                    </div>
                )}

                {/* Plates Display (Preserves Native Aspect Ratios — No Forced Identical Cropping) */}
                {visibleItems.length > 0 ? (
                    viewMode === 'exhibition' ? (
                        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
                            {visibleItems.map((item, idx) => {
                                const isLeadSpan = idx % 3 === 0;
                                return (
                                    <PhotographPlate
                                        key={item.id}
                                        photo={item}
                                        onClick={() => setActivePhoto(item)}
                                        aspect="natural"
                                        featuredSpan={isLeadSpan}
                                        showDescription
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
                            {visibleItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="break-inside-avoid"
                                >
                                    <PhotographPlate
                                        photo={item}
                                        onClick={() => setActivePhoto(item)}
                                        aspect="natural"
                                        showDescription={false}
                                    />
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    <div className="museum-surface-obsidian space-y-2 p-10 text-center">
                        <p className="font-serif text-xl text-[#dcd8d0]">
                            No Published Plates in This Collection Yet
                        </p>
                        <p className="font-mono text-xs text-[#7c7972]">
                            Published photographs assigned to this collection
                            from the Control Room will appear here
                            automatically.
                        </p>
                    </div>
                )}

                {/* Other Published Collections */}
                {otherCollections.length > 0 && (
                    <div className="space-y-6 border-t border-[#1d1c1a] pt-12">
                        <div className="flex items-center justify-between">
                            <span className="museum-eyebrow">
                                Continue Exploring Archive
                            </span>
                            <Link
                                href="/photography"
                                className="font-mono text-[11px] tracking-widest text-[#a39f97] uppercase transition-colors hover:text-bone"
                            >
                                All Collections →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {otherCollections.map((col: any) => (
                                <Link
                                    key={col.id}
                                    href={`/photography/${col.slug}`}
                                    className="museum-surface-obsidian museum-interactive group flex items-center justify-between gap-4 p-4"
                                >
                                    <div className="min-w-0">
                                        <span className="block font-mono text-[9px] text-[#5e5b55] uppercase">
                                            SERIES // {col.slug}
                                        </span>
                                        <h4 className="truncate font-serif text-base text-[#dcd8d0] group-hover:text-bone">
                                            {col.title}
                                        </h4>
                                    </div>
                                    <span className="shrink-0 font-mono text-xs text-[#7c7972] group-hover:text-bone">
                                        →
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Lightbox / Optics Viewer Modal */}
            <PhotographyViewer
                photo={activePhoto}
                items={visibleItems}
                onSelect={(photo) => setActivePhoto(photo)}
                onClose={() => setActivePhoto(null)}
                onNext={visibleItems.length > 1 ? handleNext : undefined}
                onPrev={visibleItems.length > 1 ? handlePrev : undefined}
            />
        </EditorialLayout>
    );
}
