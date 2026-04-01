export function formatApptLeadTime(minutes: number, isShort: boolean = true): string {
    const safeMinutes = Math.max(0, Math.floor(minutes));

    if (safeMinutes === 0) {
        return isShort ? '0m' : '0 minutes';
    }

    const hours = Math.floor(safeMinutes / 60);
    const remainingMinutes = safeMinutes % 60;

    if (isShort) {
        const shortParts: string[] = [];
        if (hours > 0) {
            shortParts.push(`${hours}h`);
        }
        if (remainingMinutes > 0 || shortParts.length === 0) {
            shortParts.push(`${remainingMinutes}m`);
        }
        return shortParts.join(' ');
    }

    const longParts: string[] = [];
    if (hours > 0) {
        longParts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
    }
    if (remainingMinutes > 0 || longParts.length === 0) {
        longParts.push(`${remainingMinutes} ${remainingMinutes === 1 ? 'minute' : 'minutes'}`);
    }
    return longParts.join(' ');
}

/**
 * Format elapsed time in seconds to a short human-readable format.
 * Examples: "1s", "1m 5s", "2m 30s", "1h 5m 30s"
 */
export function formatElapsedTime(seconds: number): string {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    if (safeSeconds === 0) {
        return '0s';
    }

    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const remainingSeconds = safeSeconds % 60;

    const parts: string[] = [];
    if (hours > 0) {
        parts.push(`${hours}h`);
    }
    if (minutes > 0) {
        parts.push(`${minutes}m`);
    }
    if (remainingSeconds > 0 || parts.length === 0) {
        parts.push(`${remainingSeconds}s`);
    }

    return parts.join(' ');
}
