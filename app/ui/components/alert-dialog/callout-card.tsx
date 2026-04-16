import * as React from "react";
import { cn } from "@/ui/utils/cn";

export type CalloutCardIntent = "error" | "warning" | "info";

export interface CalloutCardProps {
    intent: CalloutCardIntent;
    message?: React.ReactNode;
    detail?: React.ReactNode;
    className?: string;
}

const INTENT_STYLES: Record<
    CalloutCardIntent,
    {
        borderClass: string;
        bgClass: string;
        messageClass: string;
        detailClass: string;
    }
> = {
    error: {
        borderClass: "border-l-red-500",
        bgClass: "bg-red-50",
        messageClass: "text-red-800",
        detailClass: "text-red-700",
    },
    warning: {
        borderClass: "border-l-amber-500",
        bgClass: "bg-amber-50",
        messageClass: "text-amber-900",
        detailClass: "text-amber-800",
    },
    info: {
        borderClass: "border-l-primary-500",
        bgClass: "bg-primary-50",
        messageClass: "text-primary-900",
        detailClass: "text-primary-800",
    },
};

export function CalloutCard({
    intent,
    message,
    detail,
    className,
}: CalloutCardProps) {
    const styles = INTENT_STYLES[intent];
    const hasOnlyDetail = !message && !!detail;

    if (!message && !detail) return null;

    return (
        <div
            className={cn(
                "border-l-4 px-3.5 py-2.5",
                styles.borderClass,
                styles.bgClass,
                className,
            )}
        >
            {message && (
                <p
                    className={cn("leading-snug", styles.messageClass)}
                    style={{
                        fontSize: "var(--dialog-body-font-size)",
                        fontWeight: 500,
                        lineHeight: "var(--dialog-body-line-height)",
                    }}
                >
                    {message}
                </p>
            )}
            {detail && (
                <p
                    className={cn(
                        "leading-relaxed",
                        hasOnlyDetail ? styles.messageClass : styles.detailClass,
                    )}
                    style={{
                        fontSize: "var(--dialog-body-font-size)",
                        fontWeight: hasOnlyDetail ? 500 : 400,
                        lineHeight: "var(--dialog-body-line-height)",
                        marginTop: message ? "2px" : undefined,
                    }}
                >
                    {detail}
                </p>
            )}
        </div>
    );
}
