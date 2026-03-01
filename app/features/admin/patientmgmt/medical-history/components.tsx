import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

//#region NavTabItem
export interface NavTabItemConfig<T = string> {
    id: T;
    label: string;
    icon: LucideIcon;
    iconFg: string;
    badgeBg?: string;
    badgeFg?: string;
    hideIcon?: boolean;
}

export function NavTabItem<T = string>({
    tab,
    isActive,
    onClick,
    className,
    hideIcon = false,
}: {
    tab: NavTabItemConfig<T>;
    isActive: boolean;
    onClick: () => void;
    className?: string;
    hideIcon?: boolean;
}) {
    return (
        <button type="button"
            onClick={onClick}
            className={cn(
                "px-3 py-2 text-sm font-medium transition-all cursor-pointer flex items-center gap-2 text-left w-full",
                isActive
                    ? "bg-primary text-white"
                    : "bg-transparent text-secondary hover:bg-neutral-200",
                className
            )}
        >
            {!hideIcon && <tab.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : tab.iconFg)} />}
            <span>{tab.label}</span>
        </button>
    );
}
//#endregion

//#region MedHistoryTitleBar
export function MedHistoryTitleBar({
    icon: Icon,
    iconFg,
    label,
    badge,
    badgeBg,
    badgeFg,
    rightContent,
    hideIcon = false,
}: {
    icon: LucideIcon;
    iconFg: string;
    label: string;
    badge?: ReactNode;
    badgeBg?: string;
    badgeFg?: string;
    rightContent?: ReactNode;
    hideIcon?: boolean;
}) {
    return (
        <div className="min-h-14 bg-surface border-b border-default py-2 px-4 flex flex-row items-center justify-between">
            <div className="flex flex-row items-center gap-2">
                {!hideIcon && <Icon className={cn("size-5 shrink-0", iconFg)} />}
                <span className="font-semibold text-base">{label}</span>
                {badge && (
                    <span className={cn(
                        "text-sm font-medium px-2 py-0.5 rounded-full",
                        badgeFg || iconFg,
                        badgeBg || "bg-gray-100"
                    )}>
                        {badge}
                    </span>
                )}
            </div>
            {rightContent && (
                <div className="flex items-center gap-2">
                    {rightContent}
                </div>
            )}
        </div>
    );
}
//#endregion
