import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";

type ApptCardProps = {
    children: React.ReactNode;
    className?: string;
};

/**
 * Common Card container for appointment detail sections.
 * Provides a styled wrapper for appointment-related content.
 * Code Review: COMPLETED
 */
export function ApptCard({ children, className }: ApptCardProps) {
    return (
        <div className={cn("bg-surface rounded-(--card-radius) border border-default shadow-sm", className)}>
            {children}
        </div>
    );
}


type ApptCardHeaderProps = {
    title: string;
    icon: LucideIcon;
    iconBgClass?: string;
    iconColorClass?: string;
    headerFgClass?: string;
};

/**
 * ApptCard header with icon and title.
 * Displays an icon and title at the top of the appointment card.
 * Code Review: COMPLETED
 */
export function ApptCardHeader({ 
    title, 
    icon: Icon, 
    iconBgClass = "bg-primary-50", 
    iconColorClass = "text-primary",
    headerFgClass = "text-(--color-blue-600)"
}: ApptCardHeaderProps) {
    return (
        <div className="px-3 py-2 border-b border-default rounded-t-(--card-radius)">
            <div className="flex items-center gap-2">
                <div className={cn("flex items-center justify-center size-8 rounded-(--detail-icon-radius) shrink-0", iconBgClass)}>
                    <Icon className={cn("size-4", iconColorClass)} />
                </div>
                <h2 className={cn("text-base font-semibold", headerFgClass)}>
                    {title}
                </h2>
            </div>
        </div>
    );
}

type ApptDetailItemProps = {
    label: React.ReactNode;
    value: React.ReactNode;
};

/**
 * Displays a label-value pair for appointment details.
 * Shows structured information with a label and corresponding value.
 * Code Review: COMPLETED
 */
export function ApptDetailItem({ label, value }: ApptDetailItemProps) {
    return (
        <div className="flex flex-col gap-0.5 min-w-0 px-4 py-3">
            <span className="text-xs text-secondary tracking-wide">
                {label}
            </span>
            <span className="text-sm text-default font-medium min-w-0 break-words">
                {value}
            </span>
        </div>
    );
}