import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, RotateCcw } from "lucide-react";
import { memo } from "react";

interface AppointmentPaymentStatusBadgeProps {
    status: ApptPaymentStatus;
    variant?: 'outline' | 'solid';
    showIcon?: boolean;
    iconClassName?: string;
    textClassName?: string;
    containerClassName?: string;
    className?: string;
}

// Pre-computed mappings for better performance
const STATUS_CONFIG = {
    COMPLETED: {
        icon: CheckCircle,
        colors: {
            outline: "bg-emerald-50 text-emerald-700 border border-emerald-200",
            solid: "bg-emerald-600 text-white border border-emerald-600"
        }
    },
    PENDING: {
        icon: Clock,
        colors: {
            outline: "bg-amber-50 text-amber-700 border border-amber-200",
            solid: "bg-amber-600 text-white border border-amber-600"
        }
    },
    REFUNDED: {
        icon: RotateCcw,
        colors: {
            outline: "bg-red-50 text-red-700 border border-red-200",
            solid: "bg-red-600 text-white border border-red-600"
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
    // Get config for this status (computed once per render)
    const config = STATUS_CONFIG[status.value as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.default;
    const IconComponent = showIcon ? config.icon : null;

    return (
        <span
            className={cn(
                // Base badge styles
                "inline-flex items-center justify-center rounded-md px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 gap-1 transition-colors overflow-hidden",
                // Status-specific colors
                config.colors[variant],
                // Custom container className
                containerClassName,
                // General className override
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

// Memoize the component to prevent unnecessary re-renders
export const AppointmentPaymentStatusBadge = memo(AppointmentPaymentStatusBadgeComponent);