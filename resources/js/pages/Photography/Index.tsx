import React, { useState } from 'react';
import { EditorialLayout } from '../../layouts/EditorialLayout';
import { PhotoItem } from '../../data/photography';
import { mapCmsPhotograph } from '../../data/mapCmsPhotograph';
import { PhotographyViewer } from '../../components/interface/PhotographyViewer';
import { LazyGalleryImage } from '../../components/interface/LazyGalleryImage';
import { ExhibitionHeader, PhotographPlate } from '../../components/museum';
import { Link } from '@inertiajs/react';

interface PhotographyIndexProps {
    profile?: any;
    collections?: any[];
    featuredPhotos?: any[];
    equipment?: any[];
    meta?: any;
}

export default function PhotographyIndex({
    profile,
    collections = [],
    featuredPhotos = [],
    equipment = [],
    meta,
}: PhotographyIndexProps) {
    const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);
    const [collectionQuery, setCollectionQuery] = useState('');
    const [heroIndex, setHeroIndex] = useState(0);

    const displayCollections = collections.map((c) => {
        const firstPhotoSrc =
            c.published_photographs?.[0]?.thumbnail_url ||
            c.published_photographs?.[0]?.src ||
            '';
        return {
            id: c.slug || String(c.id),
            title: c.title,
            subtitle: c.subtitle || '',
            coverSrc: c.cover_image || firstPhotoSrc || '',
            location: c.subtitle?.split('(')[0]?.trim() || '',
            curatorNotes: c.description || '',
            itemsCount:
                c.published_photographs_count ??
                c.published_photographs?.length ??
                0,
        };
    });

    const filteredCollections = displayCollections.filter((c) => {
        if (!collectionQuery.trim()) return true;
        const q = collectionQuery.toLowerCase();
        return (
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.location.toLowerCase().includes(q) ||
            c.curatorNotes.toLowerCase().includes(q)
        );
    });

    const featuredItems: PhotoItem[] = featuredPhotos.map((p) =>
        mapCmsPhotograph(p, p.collection?.title || ''),
    );

    const totalPlates = collections.reduce(
        (acc, c) =>
            acc +
            (c.published_photographs_count ??
                c.published_photographs?.length ??
                0),
        0,
    );

    const handleNext = () => {
        if (!activePhoto || featuredItems.length === 0) return;
        const idx = featuredItems.findIndex((p) => p.id === activePhoto.id);
        setActivePhoto(featuredItems[(idx + 1) % featuredItems.length]);
    };

    const handlePrev = () => {
        if (!activePhoto || featuredItems.length === 0) return;
        const idx = featuredItems.findIndex((p) => p.id === activePhoto.id);
        setActivePhoto(
            featuredItems[
                (idx - 1 + featuredItems.length) % featuredItems.length
            ],
        );
    };

    return (
        <EditorialLayout
            title={meta?.title || 'Photography Archive'}
            description={
                meta?.description ||
                profile?.photography_intro ||
                'Curated documentary and architectural photography collections.'
            }
            keywords={meta?.keywords}
            ogImage={meta?.og_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Dossier Section 04 · Photo Archives"
        >
            <div className="space-y-16">
                {/* Header */}
                <ExhibitionHeader
                    as="h1"
                    eyebrow="Curated Collections & Featured Plates"
                    title="The Photography Museum"
                    description={
                        profile?.photography_intro ||
                        'Documentary photography is not taking pictures of what things look like, but capturing what they feel like.'
                    }
                />

                {/* Telemetry Stats Banner */}
                <div className="museum-surface-obsidian grid grid-cols-2 gap-4 p-6 sm:grid-cols-4">
                    <div>
                        <span className="block font-mono text-[10px] tracking-widest text-[#5e5b55] uppercase">
                            Published Plates
                        </span>
                        <span className="font-serif text-2xl text-bone sm:text-3xl">
                            {totalPlates} Plates
                        </span>
                    </div>
                    <div>
                        <span className="block font-mono text-[10px] tracking-widest text-[#5e5b55] uppercase">
                            Published Series
                        </span>
                        <span className="font-serif text-2xl text-bone sm:text-3xl">
                            {displayCollections.length} Series
                        </span>
                    </div>
                    <div>
                        <span className="block font-mono text-[10px] tracking-widest text-[#5e5b55] uppercase">
                            Featured Heroes
                        </span>
                        <span className="font-serif text-2xl text-bone sm:text-3xl">
                            {featuredItems.length} Plates
                        </span>
                    </div>
                    <div>
                        <span className="block font-mono text-[10px] tracking-widest text-[#5e5b55] uppercase">
                            Field Kit
                        </span>
                        <span className="font-serif text-2xl text-bone sm:text-3xl">
                            {equipment.length} Units
                        </span>
                    </div>
                </div>

                {/* Large Cinematic Museum Hero Plate */}
                {featuredItems.length > 0 &&
                    (() => {
                        const heroPlate =
                            featuredItems[heroIndex % featuredItems.length];
                        return (
                            <div className="space-y-4 border border-[#22211e] bg-[#090909] p-4 sm:p-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.28em] text-muted-stone uppercase">
                                    <span>
                                        Museum Lead Exhibition · Plate{' '}
                                        {String(
                                            (heroIndex % featuredItems.length) +
                                                1,
                                        ).padStart(2, '0')}{' '}
                                        /{' '}
                                        {String(featuredItems.length).padStart(
                                            2,
                                            '0',
                                        )}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setHeroIndex(
                                                    (i) =>
                                                        (i -
                                                            1 +
                                                            featuredItems.length) %
                                                        featuredItems.length,
                                                )
                                            }
                                            className="border border-[#2a2926] px-2.5 py-1 text-[#d4d0c8] hover:border-[#52504b] hover:text-white"
                                        >
                                            ← Prev
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setHeroIndex(
                                                    (i) =>
                                                        (i + 1) %
                                                        featuredItems.length,
                                                )
                                            }
                                            className="border border-[#2a2926] px-2.5 py-1 text-[#d4d0c8] hover:border-[#52504b] hover:text-white"
                                        >
                                            Next →
                                        </button>
                                    </div>
                                </div>

                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Inspect lead exhibition photograph: ${heroPlate.title}`}
                                    onClick={() => setActivePhoto(heroPlate)}
                                    onKeyDown={(e) => {
                                        if (
                                            e.key === 'Enter' ||
                                            e.key === ' '
                                        ) {
                                            e.preventDefault();
                                            setActivePhoto(heroPlate);
                                        }
                                    }}
                                    className="group relative aspect-16/10 max-h-135 w-full cursor-pointer overflow-hidden border border-[#1c1b19] bg-[#060606] focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:aspect-21/9"
                                >
                                    <LazyGalleryImage
                                        src={
                                            heroPlate.optimizedSrc ||
                                            heroPlate.src
                                        }
                                        fallbackSrc={heroPlate.src}
                                        srcSet={heroPlate.srcSet}
                                        sizes="95vw"
                                        alt={
                                            heroPlate.altText || heroPlate.title
                                        }
                                        width={heroPlate.width ?? undefined}
                                        height={heroPlate.height ?? undefined}
                                        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#050505]/90 via-transparent to-transparent" />
                                    <div className="absolute right-3 bottom-3 left-3 flex flex-col justify-between gap-2 border border-[#262522] bg-[#050505]/85 px-4 py-3 sm:flex-row sm:items-end">
                                        <div>
                                            {[
                                                heroPlate.series,
                                                heroPlate.location,
                                                heroPlate.year,
                                            ].filter(Boolean).length > 0 && (
                                                <span className="block font-mono text-[9px] tracking-widest text-muted-stone uppercase">
                                                    {[
                                                        heroPlate.series,
                                                        heroPlate.location,
                                                        heroPlate.year,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </span>
                                            )}
                                            <h2 className="font-serif text-xl text-bone sm:text-2xl">
                                                {heroPlate.title}
                                            </h2>
                                        </div>
                                        {[
                                            heroPlate.camera,
                                            heroPlate.focalLength,
                                            heroPlate.aperture,
                                        ].filter(Boolean).length > 0 && (
                                            <span className="font-mono text-[10px] text-[#d4d0c8]">
                                                {[
                                                    heroPlate.camera,
                                                    heroPlate.focalLength,
                                                    heroPlate.aperture,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                {/* Featured Photography Showcase (Preserves True Native Proportions) */}
                {featuredItems.length > 0 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-[#1f1e1c] pb-3 font-mono text-xs tracking-widest text-[#827e76] uppercase">
                            <span className="text-[#e6e1d7]">
                                ★ Featured Photography
                            </span>
                            <span>Click plate to inspect optics</span>
                        </div>
                        <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
                            {featuredItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="break-inside-avoid"
                                >
                                    <PhotographPlate
                                        photo={item}
                                        aspect="natural"
                                        badge="Featured"
                                        onClick={() => setActivePhoto(item)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Published Collections Grid */}
                <div className="space-y-6">
                    <div className="flex flex-col justify-between gap-3 border-b border-[#1f1e1c] pb-3 font-mono text-xs tracking-widest text-[#827e76] uppercase sm:flex-row sm:items-center">
                        <span>
                            Published Photography Collections (
                            {filteredCollections.length})
                        </span>
                        <input
                            type="search"
                            value={collectionQuery}
                            onChange={(e) => setCollectionQuery(e.target.value)}
                            placeholder="Filter collections by title or location..."
                            className="w-full border border-[#262522] bg-[#0c0c0b] px-3 py-1.5 font-mono text-[11px] tracking-normal text-bone normal-case outline-none focus:border-[#5e5b55] sm:w-72"
                        />
                    </div>

                    {filteredCollections.length > 0 ? (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {filteredCollections.map((col) => (
                                <div
                                    key={col.id}
                                    className="museum-surface-obsidian museum-interactive group flex flex-col justify-between p-5 shadow-xl"
                                >
                                    <div className="space-y-4">
                                        <div className="relative aspect-4/3 w-full overflow-hidden border border-[#1d1c1a] bg-basalt">
                                            <LazyGalleryImage
                                                src={col.coverSrc}
                                                alt={col.title}
                                                className="h-full w-full object-cover object-center brightness-90 contrast-[1.08] grayscale filter transition-all duration-700 group-hover:scale-105 group-hover:filter-none"
                                            />
                                            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-obsidian via-transparent to-transparent" />
                                            <div className="absolute top-2 right-2 left-2 flex justify-between border border-titanium bg-[#050505]/80 px-2 py-0.5 font-mono text-[9px] text-[#dcd8d0]">
                                                <span>
                                                    {col.location || 'SERIES'}
                                                </span>
                                                <span>
                                                    {col.itemsCount}{' '}
                                                    {col.itemsCount === 1
                                                        ? 'PLATE'
                                                        : 'PLATES'}
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <h2 className="font-serif text-xl text-bone sm:text-2xl">
                                                {col.title}
                                            </h2>
                                            {col.subtitle && (
                                                <p className="mt-1 font-mono text-xs text-[#a39f97]">
                                                    {col.subtitle}
                                                </p>
                                            )}
                                        </div>

                                        {col.curatorNotes && (
                                            <p className="line-clamp-3 text-xs leading-relaxed font-light text-muted-stone">
                                                {col.curatorNotes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#1d1c1a] pt-6">
                                        <span className="font-mono text-[10px] text-[#5e5b55]">
                                            CMS ARCHIVE
                                        </span>
                                        <Link
                                            href={`/photography/${col.id}`}
                                            className="flex items-center gap-1.5 font-mono text-xs tracking-widest text-silver uppercase transition-colors hover:text-bone"
                                        >
                                            <span>Open Folder</span>
                                            <span>→</span>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="museum-surface-obsidian p-12 text-center font-mono text-xs text-[#7c7972]">
                            No published photography collections are currently
                            active.
                        </div>
                    )}
                </div>
            </div>

            <PhotographyViewer
                photo={activePhoto}
                items={featuredItems}
                onSelect={(photo) => setActivePhoto(photo)}
                onClose={() => setActivePhoto(null)}
                onNext={featuredItems.length > 1 ? handleNext : undefined}
                onPrev={featuredItems.length > 1 ? handlePrev : undefined}
            />
        </EditorialLayout>
    );
}
