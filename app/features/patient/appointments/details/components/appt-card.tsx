import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";

type ApptCardProps = {
    children: React.ReactNode;
    className?: string;
};

/** Styled card container for appointment detail sections. */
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
};

/** Card header with icon and title. */
export function ApptCardHeader({ 
    title, 
    icon: Icon, 
    iconBgClass = "bg-primary-50", 
    iconColorClass = "text-primary"
}: ApptCardHeaderProps) {
    return (
        <div className="px-4 py-3 border-b border-default rounded-t-(--card-radius)">
            <div className="flex items-center gap-3">
                <div className={cn("flex items-center justify-center size-8 rounded-(--detail-icon-radius) shrink-0", iconBgClass)}>
                    <Icon className={cn("size-4", iconColorClass)} />
                </div>
                <h2 className="text-base font-semibold text-default">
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

/** Displays a label-value pair for appointment details. */
export function ApptDetailItem({ label, value }: ApptDetailItemProps) {
    return (
        <div className="flex flex-col gap-0.5 min-w-0 px-4 py-3">
            <span className="text-xs text-secondary tracking-wide">
                {label}
            </span>
            <span className="text-sm text-default font-medium">
                {value}
            </span>
        </div>
    );
}
