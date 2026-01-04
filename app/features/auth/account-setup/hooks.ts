import { useEffect, useState } from "react";


/**
 * Hook to calculate remaining seconds until `nextResendAt`.
 * Returns 0 when the countdown is complete or if `nextResendAt` is null.
 * Useful for OTP resend countdown timers.
 */
export function useResendCountdown(nextResendAt: Date | null): number {
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    useEffect(() => {
        if (!nextResendAt) {
            setRemainingSeconds(0);
            return;
        }

        const calculateRemaining = () => {
            const now = Date.now();
            const target = new Date(nextResendAt).getTime();
            const diff = Math.max(0, Math.ceil((target - now) / 1000));
            setRemainingSeconds(diff);
            return diff;
        };

        // Initial calculation
        const initialRemaining = calculateRemaining();
        if (initialRemaining <= 0) {
            return;
        }

        // Update every second
        const interval = setInterval(() => {
            const remaining = calculateRemaining();
            if (remaining <= 0) {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [nextResendAt]);

    return remainingSeconds;
}
