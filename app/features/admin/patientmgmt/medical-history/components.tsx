import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

//#region NavTabItem
export interface NavTabItemConfig<T = string> {
    id: T;
    label: string;
    icon: LucideIcon;
    iconFg: string;
}

export function NavTabItem<T = string>({
    tab,
    isActive,
    onClick,
}: {
    tab: NavTabItemConfig<T>;
    isActive: boolean;
    onClick: () => void;
}) {
    return (
        <button type="button"
            onClick={onClick}
            className={cn(
                "px-3 py-2 text-sm font-medium transition-all cursor-pointer flex items-center gap-2 text-left w-full",
                isActive
                    ? "bg-primary text-white"
                    : "bg-transparent text-secondary hover:bg-neutral-200"
            )}
        >
            <tab.icon className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-white" : tab.iconFg)} />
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
    rightContent,
}: {
    icon: LucideIcon;
    iconFg: string;
    label: string;
    badge?: string | null;
    rightContent?: ReactNode;
}) {
    return (
        <div className="min-h-[44px] bg-surface border-b border-default py-2 px-4 flex flex-row items-center justify-between">
            <div className="flex flex-row items-center gap-2">
                <Icon className={cn("w-5 h-5 flex-shrink-0", iconFg)} />
                <span className="font-semibold text-base">{label}</span>
                {badge && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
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
