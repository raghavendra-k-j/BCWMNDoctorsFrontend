import { cn } from "@/ui/utils/cn";
import { Video, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { MeetingButton } from "../components/button";


/**
 * Renders a styled container for grouping related content within a surface panel.
 * Provides consistent background color, rounding, and padding.
 */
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


/**
 * Displays an icon within a styled tile container with support for custom sizing and colors.
 * Typically used alongside text in a generic surface tile.
 */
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




/**
 * Wraps the text content (label and value) within a surface tile.
 * Ensures proper spacing and layout for the inner elements.
 */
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



/**
 * Renders a small, uppercase label for a property within a surface tile.
 * Used for describing data points like "Date", "Time", or "Duration".
 */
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


/**
 * Renders the primary value text within a surface tile with bold styling.
 * Used for displaying emphasis text such as participant names or appointment IDs.
 */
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


/**
 * The main card-like container for pre-call phases.
 * Provides the standard meeting surface background and border styling.
 */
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


/**
 * Renders the header section of a SurfacePanel with a bottom border.
 * Contains the title and optional actions/indicators.
 */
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

/**
 * Displays the primary title text within a SurfacePanelHeader.
 * Styled with bold font and specific color for hierarchy.
 */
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

/**
 * A primary action button with a video icon, used for joining the meeting.
 * Supports loading and disabled states.
 */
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