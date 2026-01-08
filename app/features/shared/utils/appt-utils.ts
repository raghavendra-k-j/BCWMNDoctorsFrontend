/**
 * Countdown display mode based on time remaining.
 */
export type CountdownMode = "days" | "timer" | "urgent" | "inProgress" | "expired";

/**
 * Result of calculating countdown state.
 */
export interface CountdownState {
    mode: CountdownMode;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
    isUrgent: boolean;
}

/**
 * Calculates the countdown state between now and target time.
 * Used for "Starts In" timers and payment deadlines.
 */
export function calculateCountdown(targetTime: Date, now: Date = new Date()): CountdownState {
    const totalMs = targetTime.getTime() - now.getTime();
    
    // Already passed
    if (totalMs <= 0) {
        return {
            mode: "inProgress",
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            totalMs: 0,
            isUrgent: false,
        };
    }

    const totalSeconds = Math.floor(totalMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    // Determine mode based on time remaining
    const isUrgent = totalMs < 15 * 60 * 1000; // < 15 minutes
    let mode: CountdownMode;

    if (days >= 1) {
        mode = "days";
    } else if (isUrgent) {
        mode = "urgent";
    } else {
        mode = "timer";
    }

    return {
        mode,
        days,
        hours,
        minutes,
        seconds,
        totalMs,
        isUrgent,
    };
}

/**
 * Formats countdown time as HH:MM:SS or MM:SS string.
 */
export function formatCountdownTime(state: CountdownState): string {
    const { hours, minutes, seconds } = state;
    const pad = (n: number) => n.toString().padStart(2, "0");

    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Checks if appointment has started based on slot start time.
 */
export function hasAppointmentStarted(startsAt: Date, now: Date = new Date()): boolean {
    return now.getTime() >= startsAt.getTime();
}

/**
 * Checks if hold has expired using the isHoldExpired flag.
 */
export function isSlotHoldExpired(isHoldExpired: boolean | null): boolean {
    return isHoldExpired === true;
}
