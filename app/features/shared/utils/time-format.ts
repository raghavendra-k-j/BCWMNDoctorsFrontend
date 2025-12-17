/**
 * Converts a number of minutes to a human-readable string.
 *
 * Examples (long format - default):
 * - 30 minutes → "30 minutes"
 * - 60 minutes → "1 hour"
 * - 90 minutes → "1 hour and 30 minutes"
 * - 1440 minutes → "1 day"
 *
 * Examples (short format - isShort: true):
 * - 30 minutes → "30m"
 * - 60 minutes → "1h"
 * - 90 minutes → "1h 30m"
 * - 1440 minutes → "1d"
 *
 * @param minutes - The number of minutes to convert
 * @param options - Optional settings
 * @param options.isShort - If true, uses short format (1d, 2h, 30m). Default: false
 * @returns Human-readable string representation
 */
export function humanReadableMinutes(
    minutes: number,
    options?: { isShort?: boolean }
): string {
    const isShort = options?.isShort ?? false;

    if (minutes <= 0) {
        return isShort ? '0m' : '0 minutes';
    }

    const MINUTES_PER_HOUR = 60;
    const MINUTES_PER_DAY = 1440; // 24 * 60

    const days = Math.floor(minutes / MINUTES_PER_DAY);
    const remainingAfterDays = minutes % MINUTES_PER_DAY;
    const hours = Math.floor(remainingAfterDays / MINUTES_PER_HOUR);
    const mins = remainingAfterDays % MINUTES_PER_HOUR;

    const parts: string[] = [];

    if (isShort) {
        // Short format: 1d, 2h, 30m
        if (days > 0) {
            parts.push(`${days}d`);
        }
        if (hours > 0) {
            parts.push(`${hours}h`);
        }
        if (mins > 0) {
            parts.push(`${mins}m`);
        }
        // Join with space for short format
        return parts.join(' ');
    } else {
        // Long format: 1 day, 2 hours, 30 minutes
        if (days > 0) {
            parts.push(days === 1 ? '1 day' : `${days} days`);
        }
        if (hours > 0) {
            parts.push(hours === 1 ? '1 hour' : `${hours} hours`);
        }
        if (mins > 0) {
            parts.push(mins === 1 ? '1 minute' : `${mins} minutes`);
        }

        // If only one part, return it directly
        if (parts.length === 1) {
            return parts[0];
        }

        // If two parts, join with "and"
        if (parts.length === 2) {
            return `${parts[0]} and ${parts[1]}`;
        }

        // For three parts (days, hours, minutes)
        if (parts.length === 3) {
            return `${parts[0]}, ${parts[1]} and ${parts[2]}`;
        }

        return parts.join(', ');
    }
}

