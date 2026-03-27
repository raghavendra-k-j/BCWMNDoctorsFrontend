/**
 * Formats seconds into a MM:SS timer string.
 * e.g. 277 → "4:37", 60 → "1:00", 5 → "0:05"
 */
export function formatOtpTimer(totalSeconds: number): string {
    const s = Math.max(0, totalSeconds);
    const minutes = Math.floor(s / 60);
    const seconds = s % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}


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


/**
 * Formats seconds into a user-friendly countdown string.
 * Intelligently shows only the relevant time units.
 *
 * Examples (long format - default):
 * - 20 → "20 seconds"
 * - 65 → "1 minute 5 seconds"
 * - 3665 → "1 hour 1 minute 5 seconds"
 * - 90061 → "1 day 1 hour 1 minute 1 second"
 *
 * Examples (short format - isShort: true):
 * - 20 → "20s"
 * - 65 → "1m 5s"
 * - 3665 → "1h 1m 5s"
 * - 90061 → "1d 1h 1m 1s"
 *
 * @param totalSeconds - The total number of seconds to format
 * @param options - Optional settings
 * @param options.isShort - If true, uses short format (1d, 2h, 30m, 45s). Default: false
 * @returns User-friendly countdown string
 */
export function formatCountdown(
    totalSeconds: number,
    options?: { isShort?: boolean }
): string {
    const isShort = options?.isShort ?? false;

    if (totalSeconds <= 0) {
        return isShort ? '0s' : '0 seconds';
    }

    const SECONDS_PER_MINUTE = 60;
    const SECONDS_PER_HOUR = 3600; // 60 * 60
    const SECONDS_PER_DAY = 86400; // 24 * 60 * 60

    const days = Math.floor(totalSeconds / SECONDS_PER_DAY);
    const remainingAfterDays = totalSeconds % SECONDS_PER_DAY;
    const hours = Math.floor(remainingAfterDays / SECONDS_PER_HOUR);
    const remainingAfterHours = remainingAfterDays % SECONDS_PER_HOUR;
    const minutes = Math.floor(remainingAfterHours / SECONDS_PER_MINUTE);
    const seconds = remainingAfterHours % SECONDS_PER_MINUTE;

    const parts: string[] = [];

    if (isShort) {
        // Short format: 1d 2h 30m 45s
        if (days > 0) {
            parts.push(`${days}d`);
        }
        if (hours > 0) {
            parts.push(`${hours}h`);
        }
        if (minutes > 0) {
            parts.push(`${minutes}m`);
        }
        if (seconds > 0 || parts.length === 0) {
            parts.push(`${seconds}s`);
        }
        return parts.join(' ');
    } else {
        // Long format: 1 day 2 hours 30 minutes 45 seconds
        if (days > 0) {
            parts.push(days === 1 ? '1 day' : `${days} days`);
        }
        if (hours > 0) {
            parts.push(hours === 1 ? '1 hour' : `${hours} hours`);
        }
        if (minutes > 0) {
            parts.push(minutes === 1 ? '1 minute' : `${minutes} minutes`);
        }
        if (seconds > 0 || parts.length === 0) {
            parts.push(seconds === 1 ? '1 second' : `${seconds} seconds`);
        }

        // Join with space for countdown (no "and" for cleaner countdown display)
        return parts.join(' ');
    }
}

/**
 * Formats a duration in minutes strictly into a deterministic duration string 
 * without approximate words, using the format {d}d {h}h {m}m.
 *
 * Example:
 * - 1440 mins -> "1d"
 * - 1500 mins -> "1d 1h"
 * - 20 mins -> "20m"
 *
 * @param minutes - The lead time in minutes
 * @returns Formatted lead time duration string
 */
export function formatLeadTimeDuration(minutes: number): string {
    if (minutes <= 0) return '0m';

    const MINUTES_PER_HOUR = 60;
    const MINUTES_PER_DAY = 1440; // 24 * 60

    if (minutes === MINUTES_PER_DAY) {
        return '24h';
    }

    const days = Math.floor(minutes / MINUTES_PER_DAY);
    const remainingAfterDays = minutes % MINUTES_PER_DAY;
    const hours = Math.floor(remainingAfterDays / MINUTES_PER_HOUR);
    const mins = remainingAfterDays % MINUTES_PER_HOUR;

    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (mins > 0) parts.push(`${mins}m`);

    return parts.join(' ');
}
