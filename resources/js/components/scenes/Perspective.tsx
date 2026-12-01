import React, { useState, useMemo, useRef } from 'react';
import { Link } from '@inertiajs/react';
import { PhotoItem } from '../../data/photography';
import { mapCmsPhotograph } from '../../data/mapCmsPhotograph';
import { LazyGalleryImage } from '../interface/LazyGalleryImage';
import { ExhibitionHeader, MuseumButton, PhotographPlate } from '../museum';

interface PerspectiveProps {
    roomIndex?: number;
    onSelectPhoto: (photo: PhotoItem) => void;
    profile?: any;
    collections?: any[];
    featuredCollection?: any;
    featuredPhotos?: any[];
    equipment?: any[];
}

export const Perspective: React.FC<PerspectiveProps> = ({
    roomIndex = 4,
    onSelectPhoto,
    profile,
    collections = [],
    featuredCollection,
    featuredPhotos = [],
    equipment = [],
}) => {
    const roomLabel = String(roomIndex).padStart(2, '0');
    const walkthroughRef = useRef<HTMLDivElement>(null);

    const displayCollections = useMemo(() => {
        return collections.map((c) => ({
            id: c.slug || String(c.id),
            slug: c.slug || String(c.id),
            title: c.title,
            subtitle: c.subtitle || '',
            description: c.description || '',
            location: c.subtitle?.split('(')[0]?.trim() || '',
            items: (c.published_photographs || c.photographs || []).map(
                (p: any) => mapCmsPhotograph(p, c.title),
            ),
        }));
    }, [collections]);

    const featuredItems = useMemo(
        () =>
            featuredPhotos.map((p) =>
                mapCmsPhotograph(p, p.collection?.title || ''),
            ),
        [featuredPhotos],
    );

    const defaultCollectionId =
        featuredCollection?.slug ||
        (featuredCollection?.id ? String(featuredCollection.id) : '') ||
        displayCollections[0]?.id ||
        '';
    const [selectedCollectionId, setSelectedCollectionId] =
        useState(defaultCollectionId);
    const [viewMode, setViewMode] = useState<
        'exhibition' | 'wall' | 'walkthrough'
    >('exhibition');
    const [focalFilter, setFocalFilter] = useState<string>('ALL');
    const [stageIndex, setStageIndex] = useState<number>(0);

    const activeCollection =
        displayCollections.find((c) => c.id === selectedCollectionId) ||
        displayCollections[0];

    const focalOptions = useMemo(() => {
        if (!activeCollection) return [];
        const set = new Set<string>();
        activeCollection.items.forEach((p: PhotoItem) => {
            if (p.focalLength) set.add(p.focalLength);
        });
        return Array.from(set);
    }, [activeCollection]);

    const filteredItems: PhotoItem[] = useMemo(() => {
        if (!activeCollection) return [];
        if (focalFilter === 'ALL') return activeCollection.items;
        return activeCollection.items.filter(
            (p: PhotoItem) => p.focalLength === focalFilter,
        );
    }, [activeCollection, focalFilter]);

    const currentStagePhoto =
        filteredItems[stageIndex % Math.max(1, filteredItems.length)] ||
        filteredItems[0] ||
        null;

    const handleCollectionSwitch = (colId: string) => {
        setSelectedCollectionId(colId);
        setFocalFilter('ALL');
        setStageIndex(0);
    };

    const scrollWalkthrough = (dir: -1 | 1) => {
        if (!walkthroughRef.current) return;
        walkthroughRef.current.scrollBy({
            left: dir * 420,
            behavior: 'smooth',
        });
    };

    const photographyIntro =
        profile?.photography_intro ||
        'Documentary street stories, architectural brutalism, and editorial light studies curated directly from the darkroom archive.';

    return (
        <section
            id="scene-museum"
            aria-label={`Room ${roomLabel}: The Photography Museum`}
            className="relative flex min-h-screen w-full flex-col justify-center border-t border-[#161514] px-5 py-20 sm:min-h-[155vh] sm:px-8 sm:py-28 md:px-16"
        >
            <div className="mx-auto w-full max-w-7xl space-y-14">
                {/* Museum Header */}
                <ExhibitionHeader
                    eyebrow={`${roomLabel} // The Photography Museum · SAJNUSH — PHOTOGRAPHER`}
                    title="The Perspective of Light"
                    description={photographyIntro}
                    actions={
                        <MuseumButton href="/photography" variant="secondary">
                            Enter Photography Museum (
                            {displayCollections.length}) →
                        </MuseumButton>
                    }
                />

                {/* Featured Exhibition Plates (Natural Aspect Ratio Editorial Wall) */}
                {featuredItems.length > 0 && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.3em] text-[#827e76] uppercase">
                            <span className="text-[#e6e1d7]">
                                ★ Curated Exhibition Highlights
                            </span>
                            <span>{featuredItems.length} Master Plates</span>
                        </div>
                        <div className="columns-1 gap-6 space-y-6 md:columns-2 lg:columns-3">
                            {featuredItems.slice(0, 6).map((item) => (
                                <div
                                    key={`featured-${item.id}`}
                                    className="break-inside-avoid"
                                >
                                    <PhotographPlate
                                        photo={item}
                                        aspect="natural"
                                        badge="Featured"
                                        showDescription
                                        onClick={() => onSelectPhoto(item)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Immersive Interactive Gallery Explorer */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.28em] text-[#827e76] uppercase">
                        <span>Interactive Museum Gallery</span>
                        <div className="flex items-center gap-1.5">
                            {(
                                ['exhibition', 'wall', 'walkthrough'] as const
                            ).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setViewMode(mode)}
                                    className={`border px-3 py-1.5 font-mono text-[10px] tracking-wider uppercase transition-colors ${
                                        viewMode === mode
                                            ? 'border-bone bg-bone font-semibold text-[#050505]'
                                            : 'border-[#242320] bg-[#0a0a0a]/90 text-[#9c9890] hover:border-[#4b4944] hover:text-white'
                                    }`}
                                >
                                    {mode === 'exhibition'
                                        ? 'Cinema Stage'
                                        : mode === 'wall'
                                          ? 'Gallery Wall'
                                          : 'Walkthrough'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {displayCollections.length > 0 && activeCollection ? (
                        <>
                            {/* Collection Filter Strip */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1e1c] pb-4">
                                <div className="flex flex-wrap gap-2">
                                    {displayCollections.map((col) => {
                                        const isCurrent =
                                            col.id === activeCollection.id;
                                        return (
                                            <button
                                                key={col.id}
                                                type="button"
                                                onClick={() =>
                                                    handleCollectionSwitch(
                                                        col.id,
                                                    )
                                                }
                                                className={`border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-all ${
                                                    isCurrent
                                                        ? 'border-[#52504b] bg-[#171615] text-bone shadow-lg'
                                                        : 'border-[#1f1e1c] bg-[#0a0a0a]/85 text-[#807c74] hover:border-[#383632] hover:text-[#d6d2ca]'
                                                }`}
                                            >
                                                {col.title} ({col.items.length})
                                            </button>
                                        );
                                    })}
                                </div>
                                <Link
                                    href={`/photography/${activeCollection.slug}`}
                                    className="font-mono text-[10px] tracking-widest text-[#d4d0c8] uppercase underline underline-offset-4 hover:text-white"
                                >
                                    Open {activeCollection.title} Room →
                                </Link>
                            </div>

                            {/* Optical Filter Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#191816] pb-3 font-mono text-xs text-[#7c7972]">
                                <span>
                                    {[
                                        activeCollection.subtitle ||
                                            activeCollection.title,
                                        activeCollection.location,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </span>
                                {focalOptions.length > 1 && (
                                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                        <span className="mr-1 text-[#5e5b55] uppercase">
                                            Optic:
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFocalFilter('ALL');
                                                setStageIndex(0);
                                            }}
                                            className={`border px-2 py-0.5 ${
                                                focalFilter === 'ALL'
                                                    ? 'border-[#52504b] bg-[#171615] text-white'
                                                    : 'border-[#22211e] text-[#7c7972] hover:text-[#d4d0c8]'
                                            }`}
                                        >
                                            ALL
                                        </button>
                                        {focalOptions.map((fl) => (
                                            <button
                                                key={fl}
                                                type="button"
                                                onClick={() => {
                                                    setFocalFilter(fl);
                                                    setStageIndex(0);
                                                }}
                                                className={`border px-2 py-0.5 ${
                                                    focalFilter === fl
                                                        ? 'border-[#52504b] bg-[#171615] text-white'
                                                        : 'border-[#22211e] text-[#7c7972] hover:text-[#d4d0c8]'
                                                }`}
                                            >
                                                {fl}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {filteredItems.length > 0 ? (
                                viewMode === 'exhibition' &&
                                currentStagePhoto ? (
                                    /* LARGE CINEMATIC EXHIBITION STAGE */
                                    <div className="space-y-4">
                                        <div className="space-y-4 border border-[#242320] bg-[#090909]/95 p-4 shadow-2xl sm:p-6">
                                            <div
                                                role="button"
                                                tabIndex={0}
                                                aria-label={`Inspect photograph fullscreen: ${currentStagePhoto.title}`}
                                                onClick={() =>
                                                    onSelectPhoto(
                                                        currentStagePhoto,
                                                    )
                                                }
                                                onKeyDown={(e) => {
                                                    if (
                                                        e.key === 'Enter' ||
                                                        e.key === ' '
                                                    ) {
                                                        e.preventDefault();
                                                        onSelectPhoto(
                                                            currentStagePhoto,
                                                        );
                                                    }
                                                }}
                                                className="group relative aspect-16/10 max-h-140 w-full cursor-pointer overflow-hidden border border-[#1d1c1a] bg-[#060606] focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:aspect-video"
                                            >
                                                <LazyGalleryImage
                                                    src={
                                                        currentStagePhoto.optimizedSrc ||
                                                        currentStagePhoto.src
                                                    }
                                                    fallbackSrc={
                                                        currentStagePhoto.src
                                                    }
                                                    srcSet={
                                                        currentStagePhoto.srcSet
                                                    }
                                                    sizes="(max-width: 1024px) 100vw, 85vw"
                                                    alt={
                                                        currentStagePhoto.altText ||
                                                        currentStagePhoto.title
                                                    }
                                                    width={
                                                        currentStagePhoto.width ??
                                                        undefined
                                                    }
                                                    height={
                                                        currentStagePhoto.height ??
                                                        undefined
                                                    }
                                                    className="h-full w-full object-contain object-center transition-transform duration-700 group-hover:scale-[1.02] sm:object-cover"
                                                />
                                                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#050505]/90 via-transparent to-[#050505]/30" />

                                                <div className="absolute top-3 right-3 left-3 flex justify-between font-mono text-[10px] text-[#e6e1d7]">
                                                    <span className="border border-[#2c2b27] bg-[#050505]/80 px-2.5 py-1">
                                                        PLATE{' '}
                                                        {String(
                                                            (stageIndex %
                                                                filteredItems.length) +
                                                                1,
                                                        ).padStart(2, '0')}{' '}
                                                        /{' '}
                                                        {String(
                                                            filteredItems.length,
                                                        ).padStart(2, '0')}
                                                    </span>
                                                    <span className="border border-[#2c2b27] bg-[#050505]/80 px-2.5 py-1">
                                                        CLICK TO INSPECT
                                                        FULLSCREEN ↗
                                                    </span>
                                                </div>

                                                <div className="absolute right-3 bottom-3 left-3 flex flex-col justify-between gap-2 border border-[#262522] bg-[#050505]/85 p-3.5 sm:flex-row sm:items-end">
                                                    <div>
                                                        <h3 className="font-serif text-lg text-bone sm:text-2xl">
                                                            {
                                                                currentStagePhoto.title
                                                            }
                                                        </h3>
                                                        {currentStagePhoto.description && (
                                                            <p className="mt-0.5 line-clamp-1 font-mono text-xs text-[#a39f97]">
                                                                {
                                                                    currentStagePhoto.description
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="shrink-0 font-mono text-[10px] text-[#d4d0c8]">
                                                        {[
                                                            currentStagePhoto.camera,
                                                            currentStagePhoto.focalLength,
                                                            currentStagePhoto.aperture,
                                                            currentStagePhoto.iso
                                                                ? `ISO ${currentStagePhoto.iso}`
                                                                : '',
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Stage Navigation + Filmstrip */}
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1">
                                                    {filteredItems
                                                        .slice(0, 12)
                                                        .map((item, idx) => (
                                                            <button
                                                                key={item.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    setStageIndex(
                                                                        idx,
                                                                    )
                                                                }
                                                                className={`h-11 w-16 shrink-0 overflow-hidden border transition-all ${
                                                                    idx ===
                                                                    stageIndex %
                                                                        filteredItems.length
                                                                        ? 'border-[#e6e1d7] opacity-100'
                                                                        : 'border-[#22211e] opacity-45 hover:opacity-85'
                                                                }`}
                                                            >
                                                                <img
                                                                    src={
                                                                        item.thumbnailSrc ||
                                                                        item.src
                                                                    }
                                                                    alt={
                                                                        item.title
                                                                    }
                                                                    loading="lazy"
                                                                    decoding="async"
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            </button>
                                                        ))}
                                                </div>
                                                <div className="flex shrink-0 items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setStageIndex(
                                                                (prev) =>
                                                                    (prev -
                                                                        1 +
                                                                        filteredItems.length) %
                                                                    filteredItems.length,
                                                            )
                                                        }
                                                        className="border border-[#2a2926] px-3 py-1.5 font-mono text-[10px] text-[#d4d0c8] uppercase hover:border-[#5e5b55] hover:text-white"
                                                    >
                                                        ← Prev Plate
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setStageIndex(
                                                                (prev) =>
                                                                    (prev + 1) %
                                                                    filteredItems.length,
                                                            )
                                                        }
                                                        className="border border-[#2a2926] px-3 py-1.5 font-mono text-[10px] text-[#d4d0c8] uppercase hover:border-[#5e5b55] hover:text-white"
                                                    >
                                                        Next Plate →
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : viewMode === 'walkthrough' ? (
                                    /* HORIZONTAL MUSEUM WALKTHROUGH */
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    scrollWalkthrough(-1)
                                                }
                                                className="border border-[#2a2926] px-3 py-1.5 font-mono text-[10px] text-[#d4d0c8] uppercase hover:border-[#5e5b55] hover:text-white"
                                            >
                                                ← Pan Left
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    scrollWalkthrough(1)
                                                }
                                                className="border border-[#2a2926] px-3 py-1.5 font-mono text-[10px] text-[#d4d0c8] uppercase hover:border-[#5e5b55] hover:text-white"
                                            >
                                                Pan Right →
                                            </button>
                                        </div>
                                        <div
                                            ref={walkthroughRef}
                                            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
                                        >
                                            {filteredItems.map((item) => (
                                                <div
                                                    key={item.id}
                                                    role="button"
                                                    tabIndex={0}
                                                    aria-label={`Inspect photograph: ${item.title}`}
                                                    onClick={() =>
                                                        onSelectPhoto(item)
                                                    }
                                                    onKeyDown={(e) => {
                                                        if (
                                                            e.key === 'Enter' ||
                                                            e.key === ' '
                                                        ) {
                                                            e.preventDefault();
                                                            onSelectPhoto(item);
                                                        }
                                                    }}
                                                    className="group w-[82vw] shrink-0 cursor-pointer snap-start space-y-3 border border-[#22211e] bg-[#0a0a0a]/95 p-4 transition-all hover:border-[#52504b] focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none sm:w-110"
                                                >
                                                    <div className="relative aspect-4/3 overflow-hidden border border-[#1b1a18] bg-[#0c0c0b]">
                                                        <LazyGalleryImage
                                                            src={
                                                                item.thumbnailSrc ||
                                                                item.src
                                                            }
                                                            fallbackSrc={
                                                                item.src
                                                            }
                                                            srcSet={item.srcSet}
                                                            sizes="440px"
                                                            alt={
                                                                item.altText ||
                                                                item.title
                                                            }
                                                            width={
                                                                item.width ??
                                                                undefined
                                                            }
                                                            height={
                                                                item.height ??
                                                                undefined
                                                            }
                                                            className="h-full w-full object-cover contrast-[1.08] grayscale filter transition-all duration-700 group-hover:scale-105 group-hover:filter-none"
                                                        />
                                                    </div>
                                                    <div className="flex items-baseline justify-between gap-2">
                                                        <h4 className="truncate font-serif text-lg text-bone">
                                                            {item.title}
                                                        </h4>
                                                        {[
                                                            item.focalLength,
                                                            item.aperture,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ') && (
                                                            <span className="shrink-0 font-mono text-[10px] text-muted-stone">
                                                                {[
                                                                    item.focalLength,
                                                                    item.aperture,
                                                                ]
                                                                    .filter(
                                                                        Boolean,
                                                                    )
                                                                    .join(
                                                                        ' · ',
                                                                    )}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    /* GALLERY WALL MASONRY (Preserves Native Portrait & Landscape Proportions) */
                                    <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
                                        {filteredItems
                                            .slice(0, 9)
                                            .map((item: PhotoItem) => (
                                                <div
                                                    key={item.id}
                                                    className="break-inside-avoid"
                                                >
                                                    <PhotographPlate
                                                        photo={item}
                                                        aspect="natural"
                                                        onClick={() =>
                                                            onSelectPhoto(item)
                                                        }
                                                    />
                                                </div>
                                            ))}
                                    </div>
                                )
                            ) : (
                                <div className="border border-[#201f1d] bg-[#0a0a0a]/90 p-8 text-center font-mono text-xs text-[#7c7972]">
                                    No published photographs match this optical
                                    filter yet.
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="border border-[#201f1d] bg-[#0a0a0a]/90 p-10 text-center font-mono text-xs text-[#7c7972]">
                            No published photography collections are currently
                            active.
                        </div>
                    )}
                </div>

                {/* 8. Equipment & Field Notes (Curated 3-Setup Showcase) */}
                {equipment.length > 0 && (
                    <div className="space-y-6 border-t border-[#1f1e1c] pt-10">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div className="space-y-2">
                                <span className="block font-mono text-[10px] tracking-[0.35em] text-muted-stone uppercase">
                                    Field Configuration ·{' '}
                                    {String(
                                        Math.min(equipment.length, 3),
                                    ).padStart(2, '0')}{' '}
                                    Curated Setups
                                </span>
                                <h3 className="font-serif text-2xl font-normal tracking-wide text-bone sm:text-3xl">
                                    Equipment &amp; Field Notes
                                </h3>
                                <p className="max-w-2xl font-mono text-xs leading-relaxed text-[#96928a]">
                                    Purpose-built optical rigs distilled from
                                    street, architectural, and editorial
                                    assignments — minimal kit, maximum intent.
                                </p>
                            </div>
                            {equipment.length > 3 && (
                                <Link
                                    href="/about"
                                    className="self-start border border-[#2a2926] px-3.5 py-2 font-mono text-[10px] tracking-widest text-[#a39f97] uppercase transition-colors hover:border-[#52504b] hover:text-white sm:self-auto"
                                >
                                    All {equipment.length} Setups →
                                </Link>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
                            {equipment
                                .slice(0, 3)
                                .map((gear: any, idx: number) => (
                                    <div
                                        key={gear.id}
                                        className="museum-surface-stone museum-interactive group relative flex flex-col justify-between space-y-5 p-6 shadow-2xl"
                                    >
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between gap-2 border-b border-[#191816] pb-3 font-mono text-[10px] tracking-widest uppercase">
                                                <span className="text-[#d6d2ca]">
                                                    SETUP // 0{idx + 1}
                                                </span>
                                                <span className="truncate text-[#7c7972]">
                                                    {gear.category}
                                                </span>
                                            </div>

                                            <div className="space-y-2.5">
                                                <h4 className="font-serif text-xl leading-snug text-bone transition-colors group-hover:text-white">
                                                    {gear.name}
                                                </h4>
                                                {gear.focal_aperture && (
                                                    <div className="inline-flex items-center border border-[#292825] bg-[#121211] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#dcd8d0]">
                                                        {gear.focal_aperture}
                                                    </div>
                                                )}
                                            </div>

                                            {gear.specs && (
                                                <p className="border-l-2 border-[#2c2b27] pl-3.5 font-mono text-xs leading-relaxed text-[#9c9890]">
                                                    {gear.specs}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-2 border-t border-[#191816] pt-3.5 font-mono text-[10px]">
                                            <span className="truncate tracking-wider text-muted-stone uppercase">
                                                {gear.condition ||
                                                    'Verified Field Setup'}
                                            </span>
                                            <span className="inline-flex shrink-0 items-center gap-1.5 text-[#d6d2ca]">
                                                <span className="h-1.5 w-1.5 bg-bone" />
                                                <span>ACTIVE RIG</span>
                                            </span>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};
