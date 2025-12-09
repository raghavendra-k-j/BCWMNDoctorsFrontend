import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, RotateCcw, HelpCircle } from "lucide-react";
import { memo } from "react";

interface AppointmentPaymentStatusBadgeProps {
    status: ApptPaymentStatus | null;
    variant?: 'outline' | 'solid';
    showIcon?: boolean;
    iconClassName?: string;
    textClassName?: string;
    containerClassName?: string;
    className?: string;
}

const STATUS_CONFIG = {
    INITIATED: {
        icon: Clock,
        colors: {
            outline: "bg-amber-50 text-amber-700 border border-amber-200",
            solid: "bg-amber-600 text-white border border-amber-600"
        }
    },
    PROCESSING: {
        icon: Clock,
        colors: {
            outline: "bg-amber-50 text-amber-700 border border-amber-200",
            solid: "bg-amber-600 text-white border border-amber-600"
        }
    },
    SUCCESS: {
        icon: CheckCircle,
        colors: {
            outline: "bg-emerald-50 text-emerald-700 border border-emerald-200",
            solid: "bg-emerald-600 text-white border border-emerald-600"
        }
    },
    FAILED: {
        icon: RotateCcw,
        colors: {
            outline: "bg-red-50 text-red-700 border border-red-200",
            solid: "bg-red-600 text-white border border-red-600"
        }
    },
    CANCELLED: {
        icon: RotateCcw,
        colors: {
            outline: "bg-red-50 text-red-700 border border-red-200",
            solid: "bg-red-600 text-white border border-red-600"
        }
    },
    null: {
        icon: HelpCircle,
        colors: {
            outline: "bg-gray-50 text-gray-500 border border-gray-200",
            solid: "bg-gray-400 text-white border border-gray-400"
        }
    },
    default: {
        icon: null as LucideIcon | null,
        colors: {
            outline: "bg-gray-50 text-gray-700 border border-gray-200",
            solid: "bg-gray-600 text-white border border-gray-600"
        }
    }
} as const;

function AppointmentPaymentStatusBadgeComponent({
    status,
    variant = 'outline',
    showIcon = false,
    iconClassName,
    textClassName,
    containerClassName,
    className,
    ...props
}: AppointmentPaymentStatusBadgeProps) {
    // Handle null status
    if (!status) {
        const nullConfig = STATUS_CONFIG.null;
        const NullIcon = showIcon ? nullConfig.icon : null;
        
        return (
            <span
                className={cn(
                    "inline-flex items-center justify-center rounded-md px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 gap-1 transition-colors overflow-hidden",
                    nullConfig.colors[variant],
                    containerClassName,
                    className
                )}
                {...props}
            >
                {NullIcon && (
                    <NullIcon
                        className={cn(
                            "size-3 pointer-events-none shrink-0",
                            iconClassName
                        )}
                    />
                )}
                <span className={cn(textClassName)}>
                    N/A
                </span>
            </span>
        );
    }

    const config = STATUS_CONFIG[status.value as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.default;
    const IconComponent = showIcon ? config.icon : null;

    return (
        <span
            className={cn(
                "inline-flex items-center justify-center rounded-md px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 gap-1 transition-colors overflow-hidden",
                config.colors[variant],
                containerClassName,
                className
            )}
            {...props}
        >
            {IconComponent && (
                <IconComponent
                    className={cn(
                        "size-3 pointer-events-none shrink-0",
                        iconClassName
                    )}
                />
            )}
            <span className={cn(textClassName)}>
                {status.label}
            </span>
        </span>
    );
}

export const AppointmentPaymentStatusBadge = memo(AppointmentPaymentStatusBadgeComponent);