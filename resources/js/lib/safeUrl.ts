/**
 * Validates that an external link uses a safe HTTP/HTTPS URL before rendering in href.
 * Returns null for empty, malformed, or unsafe (e.g. javascript:, data:) values.
 */
export function getSafeExternalUrl(raw?: string | null): string | null {
    if (!raw || typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.toString();
        }
        return null;
    } catch {
        return null;
    }
}
