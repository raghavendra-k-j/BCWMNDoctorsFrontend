/**
 * Checks if a string is a valid HTTP or HTTPS URL.
 * Only accepts absolute URLs with http:// or https:// protocol.
 * Relative URLs and other protocols are not considered valid.
 */
export function isValidUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (trimmed.length === 0) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}
