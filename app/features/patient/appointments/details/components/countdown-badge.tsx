import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/ui/utils/cn";

type CountdownBadgeProps = {
    /** Target date/time when the countdown ends */
    targetTime: Date;
    /** Called when countdown reaches zero */
    onExpire?: () => void;
    /** Color variant */
    variant?: "warning" | "primary" | "destructive";
    /** Additional class names */
    className?: string;
};

const variantStyles = {
    warning: {
        bg: "bg-warning-100 border-warning-300",
        text: "text-warning-800",
        dot: "bg-warning-500",
    },
    primary: {
        bg: "bg-primary-100 border-primary-300",
        text: "text-primary-800",
        dot: "bg-primary-500",
    },
    destructive: {
        bg: "bg-destructive-100 border-destructive-300",
        text: "text-destructive-800",
        dot: "bg-destructive-500",
    },
};

/** Single animated digit component */
function AnimatedDigit({ value, textClass }: { value: string; textClass: string }) {
    return (
        <div className="relative h-5 w-[0.6em] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={value}
                    className={cn("absolute inset-0 flex items-center justify-center", textClass)}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                >
                    {value}
                </motion.span>
            </AnimatePresence>
        </div>
    );
}

/** Static separator (no animation) */
function Separator({ textClass }: { textClass: string }) {
    return <span className={cn("mx-0.5", textClass)}>:</span>;
}

export function CountdownBadge({
    targetTime,
    onExpire,
    variant = "warning",
    className,
}: CountdownBadgeProps) {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0, expired: false });
    const styles = variantStyles[variant];

    useEffect(() => {
        const calculateTime = () => {
            const now = Date.now();
            const diff = Math.max(0, targetTime.getTime() - now);
            const totalSeconds = Math.floor(diff / 1000);
            
            return {
                hours: Math.floor(totalSeconds / 3600),
                minutes: Math.floor((totalSeconds % 3600) / 60),
                seconds: totalSeconds % 60,
                expired: diff <= 0,
            };
        };

        setTimeLeft(calculateTime());

        const interval = setInterval(() => {
            const remaining = calculateTime();
            setTimeLeft(remaining);
            
            if (remaining.expired) {
                clearInterval(interval);
                onExpire?.();
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [targetTime, onExpire]);

    // Split time into individual digits
    const digits = useMemo(() => {
        const pad = (n: number) => n.toString().padStart(2, "0");
        const m = pad(timeLeft.minutes);
        const s = pad(timeLeft.seconds);
        
        if (timeLeft.hours > 0) {
            const h = pad(timeLeft.hours);
            return { h1: h[0], h2: h[1], m1: m[0], m2: m[1], s1: s[0], s2: s[1], showHours: true };
        }
        return { m1: m[0], m2: m[1], s1: s[0], s2: s[1], showHours: false };
    }, [timeLeft.hours, timeLeft.minutes, timeLeft.seconds]);

    if (timeLeft.expired) {
        return null;
    }

    const isUrgent = timeLeft.hours === 0 && timeLeft.minutes < 1;

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-(--badge-radius) border font-mono text-sm font-semibold",
                styles.bg,
                className
            )}
        >
            {/* Pulsing dot */}
            <span className="relative flex size-1.5">
                {isUrgent && (
                    <motion.span
                        className={cn("absolute inline-flex size-full rounded-full", styles.dot)}
                        animate={{ scale: [1, 1.8, 1], opacity: [1, 0.3, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                    />
                )}
                <span className={cn("relative inline-flex size-1.5 rounded-full", styles.dot)} />
            </span>
            
            {/* Timer digits */}
            <div className={cn("flex items-center", styles.text)}>
                {digits.showHours && (
                    <>
                        <AnimatedDigit value={digits.h1!} textClass={styles.text} />
                        <AnimatedDigit value={digits.h2!} textClass={styles.text} />
                        <Separator textClass={styles.text} />
                    </>
                )}
                <AnimatedDigit value={digits.m1} textClass={styles.text} />
                <AnimatedDigit value={digits.m2} textClass={styles.text} />
                <Separator textClass={styles.text} />
                <AnimatedDigit value={digits.s1} textClass={styles.text} />
                <AnimatedDigit value={digits.s2} textClass={styles.text} />
            </div>
        </div>
    );
}
