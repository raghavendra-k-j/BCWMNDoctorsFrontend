import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";
import { VideoTileBg } from "../../components/video-tile-bg";

export interface SpotlightContainerProps {
    children: ReactNode;
    className?: string;
    isActiveSpeaker?: boolean;
    participantId?: string;
}

/**
 * Common container for spotlight views (pinned user, screen share).
 * Provides consistent styling with rounded corners, overflow handling, and background.
 * If participantId is provided, uses VideoTileBg for dynamic background color.
 */
export function SpotlightContainer({ children, className, isActiveSpeaker, participantId }: SpotlightContainerProps) {
    const containerClasses = cn(
        "relative w-full h-full",
        "rounded-(--meeting-room-tile-radius) @md:rounded-(--meeting-room-tile-radius-lg)",
        isActiveSpeaker ? "meeting-room-active-speaker-highlight" : "meeting-room-spotlight-highlight",
        className
    );

    if (participantId) {
        return (
            <div className={containerClasses}>
                <VideoTileBg
                    participantId={participantId}
                    className="w-full h-full rounded-[inherit] overflow-hidden transition-all duration-300"
                >
                    {children}
                </VideoTileBg>
            </div>
        );
    }

    return (
        <div className={containerClasses}>
            <div className="w-full h-full meeting-room-tile rounded-[inherit] overflow-hidden transition-all duration-300">
                {children}
            </div>
        </div>
    );
}

export interface SpotlightBottomOverlayProps {
    children: ReactNode;
    className?: string;
}

/**
 * Bottom overlay for spotlight views with gradient background.
 * Used for displaying name badges and status information.
 */
export function SpotlightBottomOverlay({ children, className }: SpotlightBottomOverlayProps) {
    return (
        <div className={cn(
            "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2 pt-6 @md:p-3 @md:pt-8",
            className
        )}>
            {children}
        </div>
    );
}

export interface SpotlightTopRightActionProps {
    children: ReactNode;
    className?: string;
}

/**
 * Top-right action area for spotlight views.
 * Used for pin/unpin buttons and other actions.
 */
export function SpotlightTopRightAction({ children, className }: SpotlightTopRightActionProps) {
    return (
        <div className={cn("absolute top-2 right-2 @md:top-3 @md:right-3", className)}>
            {children}
        </div>
    );
}

export interface SpotlightNameBadgeProps {
    name: string;
    className?: string;
}

/**
 * Name badge for spotlight views.
 */
export function SpotlightNameBadge({ name, className }: SpotlightNameBadgeProps) {
    return (
        <span className={cn("text-white text-xs @md:text-sm font-medium truncate", className)}>
            {name}
        </span>
    );
}

export interface SpotlightStatusBadgeProps {
    children: ReactNode;
    className?: string;
}

/**
 * Status badge for spotlight views (e.g., "You are sharing your screen").
 * Uses semi-transparent black background for contrast on video backgrounds.
 */
export function SpotlightStatusBadge({ children, className }: SpotlightStatusBadgeProps) {
    return (
        <span className={cn(
            "bg-(--meeting-room-badge-bg) backdrop-blur-sm px-2 py-1 @md:px-3 @md:py-1.5",
            "rounded-(--meeting-radius-sm) text-white text-xs @md:text-sm font-medium",
            className
        )}>
            {children}
        </span>
    );
}
