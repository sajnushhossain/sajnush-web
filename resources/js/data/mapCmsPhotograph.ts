import type { PhotoItem } from './photography';

/**
 * Strictly maps a CMS database Photograph record to a PhotoItem.
 * NEVER fabricates camera, lens, exposure, date, location, or dimensions when absent.
 */
export function mapCmsPhotograph(p: any, fallbackSeries = ''): PhotoItem {
    const title = String(p?.title || 'Untitled Photograph').trim();
    const series = String(p?.collection?.title || fallbackSeries || '').trim();
    const location = String(p?.location || '').trim();
    const rawCapturedAt = String(p?.metadata?.captured_at || '').trim();
    const fallbackCapturedDate = rawCapturedAt
        ? rawCapturedAt.slice(0, 10)
        : '';
    const year = String(p?.date || '').trim() || fallbackCapturedDate;
    const camera = String(p?.camera || p?.metadata?.camera_model || '').trim();
    const lens = String(p?.lens || p?.metadata?.lens_model || '').trim();
    const focalLength = String(
        p?.focal_length || p?.metadata?.focal_length || '',
    ).trim();
    const aperture = String(p?.aperture || p?.metadata?.aperture || '').trim();
    const shutterSpeed =
        p?.shutter_speed || p?.metadata?.shutter_speed || undefined;
    const rawIso = String(p?.iso || p?.metadata?.iso || '').trim();
    const iso = rawIso.replace(/^ISO\s*/i, '');
    const width =
        typeof p?.width === 'number' && p.width > 0
            ? p.width
            : typeof p?.metadata?.width === 'number' && p.metadata.width > 0
              ? p.metadata.width
              : null;
    const height =
        typeof p?.height === 'number' && p.height > 0
            ? p.height
            : typeof p?.metadata?.height === 'number' && p.metadata.height > 0
              ? p.metadata.height
              : null;

    const rawDimensionsLabel = String(p?.dimensions_label || '').trim();
    const safeDimensionsLabel =
        rawDimensionsLabel &&
        rawDimensionsLabel.toLowerCase() !== 'standard res'
            ? rawDimensionsLabel
            : '';
    const dimensions =
        width && height ? `${width} × ${height} px` : safeDimensionsLabel;

    const altParts = [title, location, year].filter(Boolean);
    const altText = String(p?.alt_text || '').trim() || altParts.join(' — ');

    return {
        id: String(p.id),
        title,
        series,
        location,
        year,
        camera,
        lens,
        focalLength,
        aperture,
        shutterSpeed: shutterSpeed ? String(shutterSpeed).trim() : undefined,
        iso,
        exposureBias: p?.metadata?.exposure_bias
            ? String(p.metadata.exposure_bias).trim()
            : undefined,
        meteringMode: p?.metadata?.metering_mode
            ? String(p.metadata.metering_mode).trim()
            : undefined,
        colorSpace: p?.metadata?.color_space
            ? String(p.metadata.color_space).trim()
            : undefined,
        aspectRatio: String(p?.aspect_ratio || '').trim(),
        description: String(p?.caption || '').trim(),
        dimensions,
        altText,
        width,
        height,
        src: String(p?.src || '').trim(),
        thumbnailSrc:
            p?.thumbnail_url || p?.variants?.thumbnail || p?.src || '',
        optimizedSrc:
            p?.optimized_url ||
            p?.variants?.large ||
            p?.variants?.medium ||
            p?.src ||
            '',
        srcSet: p?.srcset || undefined,
    };
}

/**
 * Parse numeric CSS aspect-ratio string from width/height or "W:H" label.
 */
export function resolvePhotoCssAspect(photo: PhotoItem): string | undefined {
    if (photo.width && photo.height && photo.width > 0 && photo.height > 0) {
        return `${photo.width} / ${photo.height}`;
    }
    if (
        photo.aspectRatio &&
        /^\d+(\.\d+)?\s*[:/]\s*\d+(\.\d+)?$/.test(photo.aspectRatio)
    ) {
        const [w, h] = photo.aspectRatio
            .split(/[:/]/)
            .map((v) => parseFloat(v.trim()));
        if (w > 0 && h > 0) {
            return `${w} / ${h}`;
        }
    }
    return undefined;
}
