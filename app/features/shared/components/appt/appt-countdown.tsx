import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { Badge } from "@/ui/components/badge";
import { Clock, AlertTriangle, Play, Timer } from "lucide-react";
import { 
    calculateCountdown, 
    formatCountdownTime, 
    type CountdownState 
} from "../../utils/appt-utils";

/**
 * Hook that provides live countdown state, updating every second.
 * Returns null if targetTime is null/undefined.
 */
export function useCountdown(targetTime: Date | null | undefined): CountdownState | null {
    const [state, setState] = useState<CountdownState | null>(() => 
        targetTime ? calculateCountdown(targetTime) : null
    );

    useEffect(() => {
        if (!targetTime) {
            setState(null);
            return;
        }

        // Initial calculation
        setState(calculateCountdown(targetTime));

        // Update every second
        const interval = setInterval(() => {
            const newState = calculateCountdown(targetTime);
            setState(newState);

            // Stop updating if in progress (time passed)
            if (newState.mode === "inProgress") {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [targetTime]);

    return state;
}

/**
 * Props for StartsInBadge component.
 */
interface StartsInBadgeProps {
    startsAt: Date;
    className?: string;
}

/**
 * Displays "Starts In" countdown for confirmed appointments.
 * Shows days for > 1 day, live timer for < 24 hours, pulsing animation for < 15 minutes.
 */
export function StartsInBadge({ startsAt, className }: StartsInBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);
    const countdown = useCountdown(startsAt);

    if (!countdown) return null;

    // Appointment has started
    if (countdown.mode === "inProgress") {
        return (
            <Badge 
                variant="outline" 
                className={cn(
                    "bg-success-100 text-success-700 border-success-300",
                    className
                )}
            >
                <Play className="size-3" />
                {t("labels.inProgress")}
            </Badge>
        );
    }

    // More than 1 day away
    if (countdown.mode === "days") {
        return (
            <Badge 
                variant="outline" 
                className={cn(
                    "bg-blue-50 text-blue-700 border-blue-200",
                    className
                )}
            >
                <Clock className="size-3" />
                {t("countdown.startsInDays", { count: countdown.days })}
            </Badge>
        );
    }

    // Urgent (< 15 minutes) - with pulsing animation
    if (countdown.mode === "urgent") {
        return (
            <Badge 
                variant="outline" 
                className={cn(
                    "bg-warning-100 text-warning-700 border-warning-300 animate-pulse",
                    className
                )}
            >
                <AlertTriangle className="size-3" />
                {formatCountdownTime(countdown)}
            </Badge>
        );
    }

    // Timer mode (< 24 hours but > 15 minutes)
    return (
        <Badge 
            variant="outline" 
            className={cn(
                "bg-primary-50 text-primary-700 border-primary-200 font-mono",
                className
            )}
        >
            <Timer className="size-3" />
            {formatCountdownTime(countdown)}
        </Badge>
    );
}

/**
 * Props for PaymentCountdownBadge component.
 */
interface PaymentCountdownBadgeProps {
    holdExpiresAt: Date;
    className?: string;
}

/**
 * Displays countdown timer for payment deadline.
 * Used in tentative payment section.
 */
export function PaymentCountdownBadge({ holdExpiresAt, className }: PaymentCountdownBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);
    const countdown = useCountdown(holdExpiresAt);

    if (!countdown) return null;

    // Expired
    if (countdown.mode === "inProgress") {
        return (
            <Badge 
                variant="outline" 
                className={cn(
                    "bg-neutral-100 text-neutral-600 border-neutral-300",
                    className
                )}
            >
                <AlertTriangle className="size-3" />
                00:00
            </Badge>
        );
    }

    // Urgent (< 15 minutes)
    if (countdown.mode === "urgent") {
        return (
            <Badge 
                variant="outline" 
                className={cn(
                    "bg-destructive-100 text-destructive-700 border-destructive-300 animate-pulse font-mono",
                    className
                )}
            >
                <AlertTriangle className="size-3" />
                {formatCountdownTime(countdown)}
            </Badge>
        );
    }

    // Normal timer
    return (
        <Badge 
            variant="outline" 
            className={cn(
                "bg-warning-100 text-warning-700 border-warning-300 font-mono",
                className
            )}
        >
            <Clock className="size-3" />
            {formatCountdownTime(countdown)}
        </Badge>
    );
}
