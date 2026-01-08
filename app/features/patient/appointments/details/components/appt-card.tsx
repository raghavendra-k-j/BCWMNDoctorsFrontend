import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";

//#region ApptCard
type ApptCardProps = {
    children: React.ReactNode;
    className?: string;
};

export function ApptCard({ children, className }: ApptCardProps) {
    return (
        <div className={cn("bg-surface rounded-(--card-radius) border border-default shadow-sm", className)}>
            {children}
        </div>
    );
}
//#endregion


//#region ApptCardHeader
type ApptCardHeaderProps = {
    title: string;
    icon: LucideIcon;
    iconBgClass?: string;
    iconColorClass?: string;
};

export function ApptCardHeader({ 
    title, 
    icon: Icon, 
    iconBgClass = "bg-emerald-50", 
    iconColorClass = "text-emerald-600"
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
//#endregion


//#region ApptDetailItem
type ApptDetailItemProps = {
    label: React.ReactNode;
    value: React.ReactNode;
};

export function ApptDetailItem({ label, value }: ApptDetailItemProps) {
    const displayValue = value || "-";
    return (
        <div className="flex flex-col gap-0.5 min-w-0 px-4 py-3">
            <span className="text-sm text-secondary">
                {label}
            </span>
            <span className="text-base text-default">
                {displayValue}
            </span>
        </div>
    );
}
//#endregion
