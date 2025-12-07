import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";


export function SurfaceContainerTile({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl",
            "bg-(--meeting-surface-secondary)",
            className
        )}>
            {children}
        </div>
    );
}


export function SufaceContainerTileIcon({
    icon: Icon,
    className,
    iconBgClassName,
    iconTextClassName
}: {
    icon: LucideIcon;
    className?: string;
    iconBgClassName?: string;
    iconTextClassName?: string;
}) {
    return (
        <div className={cn(
            `flex items-center justify-center size-10 rounded-xl shrink-0
            bg-(--meeting-surface-tertiary)`,
            iconBgClassName,
            className
        )}>
            <Icon className={cn(
                "size-5 text-(--meeting-text-secondary)",
                iconTextClassName
            )} />
        </div>
    );
}




export function SurfaceTileContent({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5 min-w-0", className)}>
            {children}
        </div>
    );
}



export function SurfaceTileLabel({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span className={cn(
            "text-xs text-[var(--meeting-text-secondary)] uppercase tracking-wider",
            className
        )}>
            {children}
        </span>
    );
}


export function SurfaceTileValue({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span className={cn(
            "font-bold text-[var(--meeting-text-default)] truncate",
            className
        )}>
            {children}
        </span>
    );
}


export function PreCallPanel({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            `rounded-2xl overflow-hidden
            bg-(--meeting-surface) border border-(--meeting-border-strong)
            ${className}`
        )}>
            {children}
        </div>
    );
}


export function PanelHeader({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            "flex items-center justify-between px-6 py-3 border-b border-(--meeting-border-strong)",
            className
        )}>
            {children}
        </div>
    );
}

export function PanelTitle({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <h2 className={cn(
            "text-lg font-bold text-[var(--meeting-text-strong)]",
            className
        )}>
            {children}
        </h2>
    );
}