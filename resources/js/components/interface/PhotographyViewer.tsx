import React, { useEffect, useRef, useState } from 'react';
import { PhotoItem } from '../../data/photography';

interface PhotographyViewerProps {
    photo: PhotoItem | null;
    items?: PhotoItem[];
    onSelect?: (photo: PhotoItem) => void;
    onClose: () => void;
    onNext?: () => void;
    onPrev?: () => void;
}

export const PhotographyViewer: React.FC<PhotographyViewerProps> = ({
    photo,
    items = [],
    onSelect,
    onClose,
    onNext,
    onPrev,
}) => {
    const dialogRef = useRef<HTMLDivElement>(null);
    const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(
        null,
    );
    const [swipeOffset, setSwipeOffset] = useState({ x: 0, y: 0 });
    const [zoomed, setZoomed] = useState(false);
    const [showMetadata, setShowMetadata] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>(
        {},
    );

    const activeIndex =
        photo && items.length > 0
            ? items.findIndex((p) => p.id === photo.id)
            : -1;

    useEffect(() => {
        setZoomed(false);
        setSwipeOffset({ x: 0, y: 0 });
        setImageLoaded(false);
        setImageFailed(!photo?.src);
    }, [photo?.id, photo?.src]);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () =>
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange,
            );
    }, []);

    const toggleFullscreen = async () => {
        if (!dialogRef.current) return;
        try {
            if (!document.fullscreenElement) {
                await dialogRef.current.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            // Gracefully ignore fullscreen denial
        }
    };

    useEffect(() => {
        if (!photo) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key === 'Escape') {
                if (zoomed) {
                    setZoomed(false);
                } else {
                    onClose();
                }
            } else if (e.key === 'ArrowRight' && onNext) {
                e.preventDefault();
                onNext();
            } else if (e.key === 'ArrowLeft' && onPrev) {
                e.preventDefault();
                onPrev();
            } else if (e.key === 'Home' && onSelect && items.length > 1) {
                e.preventDefault();
                onSelect(items[0]);
            } else if (e.key === 'End' && onSelect && items.length > 1) {
                e.preventDefault();
                onSelect(items[items.length - 1]);
            } else if (e.key === 'i' || e.key === 'I') {
                e.preventDefault();
                setShowMetadata((v) => !v);
            } else if (e.key === 'f' || e.key === 'F') {
                e.preventDefault();
                void toggleFullscreen();
            } else if (e.key === 'z' || e.key === 'Z' || e.key === ' ') {
                e.preventDefault();
                setZoomed((v) => !v);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [photo, zoomed, items, onSelect, onClose, onNext, onPrev]);

    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];
        touchStartRef.current = {
            x: touch.clientX,
            y: touch.clientY,
            time: Date.now(),
        };
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!touchStartRef.current || e.touches.length !== 1 || zoomed) return;
        const touch = e.touches[0];
        const dx = touch.clientX - touchStartRef.current.x;
        const dy = touch.clientY - touchStartRef.current.y;
        setSwipeOffset({ x: dx * 0.35, y: dy > 0 ? dy * 0.35 : 0 });
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStartRef.current) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartRef.current.x;
        const dy = touch.clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        setSwipeOffset({ x: 0, y: 0 });

        if (zoomed) return;

        // Horizontal swipe navigation
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0 && onNext) {
                onNext();
            } else if (dx > 0 && onPrev) {
                onPrev();
            }
            return;
        }

        // Swipe down to close
        if (dy > 95 && Math.abs(dy) > Math.abs(dx) * 1.4) {
            onClose();
        }
    };

    if (!photo) return null;

    const exposureDetails = [
        photo.focalLength,
        photo.aperture,
        photo.shutterSpeed,
        photo.iso ? `ISO ${photo.iso}` : '',
        photo.exposureBias,
    ]
        .filter(Boolean)
        .join(' · ');

    const hasTechnicalMetadata = Boolean(
        photo.camera ||
        photo.lens ||
        exposureDetails ||
        photo.meteringMode ||
        photo.colorSpace ||
        photo.dimensions,
    );
    const hasAnyDetails = hasTechnicalMetadata || Boolean(photo.description);

    return (
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Museum Plate Viewer: ${photo.title}`}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050505]/98 p-3 text-bone select-none sm:p-6 md:p-8"
            onClick={onClose}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Top Museum Bar */}
            <div
                className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-[#1c1b19] pb-3 sm:pb-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-widest text-[#8e8b84] uppercase">
                        {[photo.series, photo.location, photo.year]
                            .filter(Boolean)
                            .map((part, idx) => (
                                <React.Fragment key={idx}>
                                    {idx > 0 && <span>·</span>}
                                    <span>{part}</span>
                                </React.Fragment>
                            ))}
                        {activeIndex >= 0 && items.length > 1 && (
                            <>
                                {(photo.series ||
                                    photo.location ||
                                    photo.year) && <span>·</span>}
                                <span className="text-[#e6e1d7]">
                                    PLATE{' '}
                                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                                    {String(items.length).padStart(2, '0')}
                                </span>
                            </>
                        )}
                    </div>
                    <h2 className="truncate font-serif text-base tracking-wide text-bone sm:text-xl">
                        {photo.title}
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                        type="button"
                        onClick={() => setZoomed((v) => !v)}
                        title="Toggle Zoom (Z)"
                        className="border border-[#242320] px-2.5 py-1.5 font-mono text-[10px] text-[#b4b0a8] uppercase transition-colors hover:border-[#4b4944] hover:text-white"
                    >
                        {zoomed ? '1× FIT' : '2× ZOOM'}
                    </button>
                    {hasAnyDetails && (
                        <button
                            type="button"
                            onClick={() => setShowMetadata((v) => !v)}
                            title="Toggle EXIF Dossier (I)"
                            className="border border-[#242320] px-2.5 py-1.5 font-mono text-[10px] text-[#b4b0a8] uppercase transition-colors hover:border-[#4b4944] hover:text-white"
                        >
                            {showMetadata ? 'HIDE EXIF' : 'SHOW EXIF'}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        title="Toggle Fullscreen (F)"
                        className="hidden border border-[#242320] px-2.5 py-1.5 font-mono text-[10px] text-[#b4b0a8] uppercase transition-colors hover:border-[#4b4944] hover:text-white md:inline-block"
                    >
                        {isFullscreen ? 'EXIT FULL' : 'FULLSCREEN'}
                    </button>
                    {onPrev && (
                        <button
                            type="button"
                            onClick={onPrev}
                            aria-label="Previous photograph"
                            className="border border-[#242320] px-2.5 py-1.5 font-mono text-[10px] text-[#c7c3bc] transition-colors hover:border-[#52504b] hover:text-white sm:text-xs"
                        >
                            ← PREV
                        </button>
                    )}
                    {onNext && (
                        <button
                            type="button"
                            onClick={onNext}
                            aria-label="Next photograph"
                            className="border border-[#242320] px-2.5 py-1.5 font-mono text-[10px] text-[#c7c3bc] transition-colors hover:border-[#52504b] hover:text-white sm:text-xs"
                        >
                            NEXT →
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        autoFocus
                        aria-label="Close photography viewer"
                        className="border border-[#2a2926] bg-[#101010] px-2.5 py-1.5 font-mono text-[10px] text-[#d6d2ca] transition-colors hover:border-[#63605a] hover:text-white sm:text-xs"
                    >
                        ESC [×]
                    </button>
                </div>
            </div>

            {/* Center Exhibition Plate Stage */}
            <div
                className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col items-center justify-center py-3 sm:py-5"
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className={`relative flex items-center justify-center border border-[#22211e] bg-[#090909] p-2 shadow-2xl transition-transform duration-200 sm:p-4 ${
                        zoomed
                            ? 'max-h-[72vh] max-w-full cursor-zoom-out overflow-auto'
                            : 'max-h-[66vh] cursor-zoom-in'
                    }`}
                    style={{
                        transform:
                            !zoomed &&
                            (swipeOffset.x !== 0 || swipeOffset.y !== 0)
                                ? `translate3d(${swipeOffset.x}px, ${swipeOffset.y}px, 0)`
                                : undefined,
                    }}
                    onClick={() => setZoomed((v) => !v)}
                >
                    {photo.src && !imageFailed ? (
                        <img
                            key={photo.id}
                            src={
                                zoomed
                                    ? photo.src
                                    : photo.optimizedSrc || photo.src
                            }
                            srcSet={zoomed ? undefined : photo.srcSet}
                            sizes="(max-width: 1024px) 96vw, 84vw"
                            alt={photo.altText || photo.title}
                            width={photo.width ?? undefined}
                            height={photo.height ?? undefined}
                            decoding="async"
                            onLoad={() => setImageLoaded(true)}
                            onError={(e) => {
                                const img = e.currentTarget;
                                if (
                                    photo.src &&
                                    img.src !== photo.src &&
                                    !img.dataset.origTried
                                ) {
                                    img.dataset.origTried = '1';
                                    img.src = photo.src;
                                    img.srcset = '';
                                } else {
                                    setImageFailed(true);
                                }
                            }}
                            className={`transition-all duration-300 ${
                                imageLoaded ? 'opacity-100' : 'opacity-60'
                            } ${
                                zoomed
                                    ? 'h-auto w-[145vw] max-w-none object-contain sm:w-[115vw] md:w-[95vw]'
                                    : 'max-h-[58vh] max-w-full object-contain'
                            }`}
                        />
                    ) : (
                        <div className="flex aspect-4/3 w-70 flex-col items-center justify-center space-y-2 border border-[#1e1d1b] bg-[#0d0d0c] p-8 text-center sm:w-115 md:w-150">
                            <span className="font-mono text-[9px] tracking-[0.28em] text-[#6b6862] uppercase">
                                Archival Plate Unavailable
                            </span>
                            <span className="font-serif text-lg tracking-widest text-[#d4d0c8]">
                                {photo.title}
                            </span>
                            {photo.description && (
                                <span className="max-w-md font-mono text-xs leading-relaxed text-[#7c7972]">
                                    {photo.description}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {photo.description && showMetadata && (
                    <p className="mt-3 line-clamp-2 max-w-3xl px-2 text-center font-serif text-xs text-[#c4c0b8] italic">
                        "{photo.description}"
                    </p>
                )}
            </div>

            {/* Bottom EXIF Optical Bar + Interactive Filmstrip Scrubber */}
            <div
                className="w-full space-y-3 border-t border-[#1c1b19] pt-3"
                onClick={(e) => e.stopPropagation()}
            >
                {showMetadata && hasTechnicalMetadata && (
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#7a7770]">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                            {photo.camera && (
                                <div>
                                    <span className="text-[#55534e]">
                                        BODY:
                                    </span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {photo.camera}
                                    </span>
                                </div>
                            )}
                            {photo.lens && (
                                <div>
                                    <span className="text-[#55534e]">
                                        OPTIC:
                                    </span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {photo.lens}
                                    </span>
                                </div>
                            )}
                            {exposureDetails && (
                                <div>
                                    <span className="text-[#55534e]">EXP:</span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {exposureDetails}
                                    </span>
                                </div>
                            )}
                            {photo.meteringMode && (
                                <div>
                                    <span className="text-[#55534e]">
                                        METER:
                                    </span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {photo.meteringMode}
                                    </span>
                                </div>
                            )}
                            {photo.colorSpace && (
                                <div>
                                    <span className="text-[#55534e]">
                                        COLOR:
                                    </span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {photo.colorSpace}
                                    </span>
                                </div>
                            )}
                            {photo.dimensions && (
                                <div>
                                    <span className="text-[#55534e]">RES:</span>{' '}
                                    <span className="text-[#cfcbc3]">
                                        {photo.dimensions}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="hidden text-[10px] text-[#5c5a55] sm:block">
                            Swipe · ←/→ Navigate · Z Zoom · F Fullscreen · I
                            EXIF
                        </div>
                    </div>
                )}

                {items.length > 1 && onSelect && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {items.map((item, idx) => {
                            const isCurrent = item.id === photo.id;
                            const thumbSrc = item.thumbnailSrc || item.src;
                            const thumbUnavailable =
                                !thumbSrc || failedThumbs[item.id];
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onSelect(item)}
                                    aria-label={`View ${item.title}`}
                                    aria-current={
                                        isCurrent ? 'true' : undefined
                                    }
                                    className={`relative h-10 w-14 shrink-0 overflow-hidden border bg-[#0c0c0b] transition-all sm:h-11 sm:w-16 ${
                                        isCurrent
                                            ? 'scale-[1.03] border-[#e6e1d7] opacity-100'
                                            : 'border-[#22211e] opacity-45 hover:opacity-85'
                                    }`}
                                >
                                    {thumbUnavailable ? (
                                        <span className="flex h-full w-full items-center justify-center font-mono text-[9px] text-[#6b6862]">
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                    ) : (
                                        <img
                                            src={thumbSrc}
                                            alt={item.altText || item.title}
                                            loading="lazy"
                                            decoding="async"
                                            onError={() =>
                                                setFailedThumbs((prev) => ({
                                                    ...prev,
                                                    [item.id]: true,
                                                }))
                                            }
                                            className="h-full w-full object-cover"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
