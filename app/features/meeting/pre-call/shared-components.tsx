import { cn } from "@/ui/utils/cn";
import { Video, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { MeetingButton } from "../components/button";


export function SurfaceContainerTile({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            "flex flex-col flex-row items-center gap-3 px-3 py-2.5 rounded-xl",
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
            "text-xs text-(--meeting-text-secondary) uppercase tracking-wider",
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
            "font-bold text-(--meeting-text-default) truncate",
            className
        )}>
            {children}
        </span>
    );
}


export function SurfacePanel({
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


export function SurfacePanelHeader({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            "flex items-center justify-between gap-2 px-6 py-3 border-b border-(--meeting-border-strong)",
            className
        )}>
            {children}
        </div>
    );
}

export function SurfacePanelTile({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <h2 className={cn(
            "text-lg font-bold text-(--meeting-text-strong) whitespace-nowrap shrink-0",
            className
        )}>
            {children}
        </h2>
    );
}

export function JoinMeetingButton({label, className, onClick, loading, disabled}: {label: string; className?: string; onClick?: () => void; loading?: boolean; disabled?: boolean}) {
    return (
        <MeetingButton
            size="lg"
            onClick={onClick}
            className={cn("font-bold", className)}
            loading={loading}
            disabled={disabled}
        >
            <Video className="size-5" />
            {label}
        </MeetingButton>
    );
}