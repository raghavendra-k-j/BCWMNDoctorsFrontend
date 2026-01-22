import { apptBaseNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { CircleCheck, CircleX, Clock, IndianRupee, type LucideIcon } from "lucide-react";

export type ApptRenderStatusType = "confirmed" | "completed" | "cancelled" | "tentative" | "slotExpired";

interface ApptStatusHeaderProps {
    status: ApptRenderStatusType;
    t: TFunction;
}

interface StatusConfig {
    bg: string;
    text: string;
    icon: LucideIcon;
    labelKey: string;
}

const statusConfigs: Record<ApptRenderStatusType, StatusConfig> = {
    slotExpired: {
        bg: "bg-neutral-500",
        text: "text-white",
        icon: Clock,
        labelKey: "apptStatus.slotExpired",
    },
    confirmed: {
        bg: "bg-primary",
        text: "text-white",
        icon: CircleCheck,
        labelKey: "apptStatus.confirmed",
    },
    completed: {
        bg: "bg-success-600",
        text: "text-white",
        icon: CircleCheck,
        labelKey: "apptStatus.completed",
    },
    cancelled: {
        bg: "bg-destructive-600",
        text: "text-white",
        icon: CircleX,
        labelKey: "apptStatus.cancelled",
    },
    tentative: {
        bg: "bg-warning-600",
        text: "text-white",
        icon: IndianRupee,
        labelKey: "apptStatus.tentative",
    },
};

/**
 * Colored header bar showing current appointment status.
 * Displays an icon and status label with appropriate background color.
 */
export function ApptStatusHeader({ status, t }: ApptStatusHeaderProps) {
    const config = statusConfigs[status];
    const Icon = config.icon;

    return (
        <div className={cn("px-4 py-3 flex items-center gap-3", config.bg)}>
            <Icon className={cn("size-5 shrink-0", config.text)} />
            <span className={cn("text-base font-semibold", config.text)}>
                {t(config.labelKey, { ns: apptBaseNamespace })}
            </span>
        </div>
    );
}
