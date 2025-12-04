import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export interface SpotlightContainerProps {
    children: ReactNode;
    className?: string;
    isActiveSpeaker?: boolean;
}

/**
 * Common container for spotlight views (pinned user, screen share).
 * Provides consistent styling with rounded corners, overflow handling, and background.
 */
export function SpotlightContainer({ children, className, isActiveSpeaker }: SpotlightContainerProps) {
    return (
        <div className={cn(
            "relative w-full h-full call-room-surface rounded-lg md:rounded-xl overflow-hidden transition-all duration-300",
            isActiveSpeaker && "active-speaker-highlight",
            className
        )}>
            {children}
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
            "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2 pt-6 md:p-3 md:pt-8",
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
        <div className={cn("absolute top-2 right-2 md:top-3 md:right-3", className)}>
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
        <span className={cn("text-white text-xs md:text-sm font-medium truncate", className)}>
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
 */
export function SpotlightStatusBadge({ children, className }: SpotlightStatusBadgeProps) {
    return (
        <span className={cn(
            "bg-black/60 backdrop-blur-sm px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-white text-xs md:text-sm font-medium",
            className
        )}>
            {children}
        </span>
    );
}
