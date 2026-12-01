import React, { useEffect, useRef, useState } from 'react';

interface LazyGalleryImageProps {
    src: string;
    fallbackSrc?: string;
    srcSet?: string;
    sizes?: string;
    alt: string;
    className?: string;
    containerClassName?: string;
    width?: number;
    height?: number;
    rootMargin?: string;
}

/**
 * Progressive lazy-loading image component for the Photography Museum.
 * Combines IntersectionObserver viewport gating, native `loading="lazy"`,
 * async decoding, and a dignified dark architectural unavailable-image fallback
 * (never substituting unrelated stock images).
 */
export const LazyGalleryImage: React.FC<LazyGalleryImageProps> = ({
    src,
    fallbackSrc,
    srcSet,
    sizes,
    alt,
    className = '',
    containerClassName = '',
    width,
    height,
    rootMargin = '240px 0px',
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [shouldLoad, setShouldLoad] = useState<boolean>(
        () => typeof IntersectionObserver === 'undefined',
    );
    const [isLoaded, setIsLoaded] = useState<boolean>(false);
    const [hasFailed, setHasFailed] = useState<boolean>(!src);
    const [activeSrc, setActiveSrc] = useState<string>(src);
    const [activeSrcSet, setActiveSrcSet] = useState<string | undefined>(
        srcSet,
    );

    useEffect(() => {
        setActiveSrc(src);
        setActiveSrcSet(srcSet);
        setIsLoaded(false);
        setHasFailed(!src);
    }, [src, srcSet]);

    useEffect(() => {
        if (shouldLoad || hasFailed) return;

        const node = containerRef.current;
        if (!node || typeof IntersectionObserver === 'undefined') {
            setShouldLoad(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true);
                    observer.disconnect();
                }
            },
            { rootMargin, threshold: 0.01 },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, [shouldLoad, hasFailed, rootMargin]);

    const handleError = () => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
            setActiveSrc(fallbackSrc);
            setActiveSrcSet(undefined);
        } else {
            setHasFailed(true);
            setIsLoaded(true);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`relative h-full w-full bg-[#090909] ${containerClassName}`}
        >
            {!isLoaded && !hasFailed && (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-br from-charcoal via-[#090909] to-[#161514]"
                />
            )}

            {hasFailed ? (
                <div
                    role="img"
                    aria-label={`${alt} (image unavailable)`}
                    className="flex h-full min-h-45 w-full flex-col items-center justify-center space-y-2 border border-[#1d1c1a] bg-[#0c0c0b] p-6 text-center"
                >
                    <span className="font-mono text-[9px] tracking-[0.28em] text-[#6b6862] uppercase">
                        Archival Plate Unavailable
                    </span>
                    <span className="line-clamp-2 max-w-xs font-serif text-sm text-[#b4b0a8]">
                        {alt}
                    </span>
                </div>
            ) : (
                shouldLoad && (
                    <img
                        src={activeSrc}
                        srcSet={activeSrcSet}
                        sizes={sizes}
                        alt={alt}
                        width={width}
                        height={height}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        onLoad={() => setIsLoaded(true)}
                        onError={handleError}
                        className={`${className} transition-opacity duration-500 ${
                            isLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                )
            )}
        </div>
    );
};
