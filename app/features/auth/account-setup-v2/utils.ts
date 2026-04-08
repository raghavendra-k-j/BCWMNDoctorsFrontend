/**
 * Calculate remaining seconds until a target date.
 * Used for OTP countdown timers.
 */
export function calculateRemainingSeconds(targetDate: Date | null | undefined): number {
    if (!targetDate) {
        return 0;
    }
    const now = Date.now();
    const target = new Date(targetDate).getTime();
    return Math.max(0, Math.ceil((target - now) / 1000));
}
