import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export interface SpotlightContainerProps {
    children: ReactNode;
    className?: string;
}

/**
 * Common container for spotlight views (pinned user, screen share).
 * Provides consistent styling with rounded corners, overflow handling, and background.
 */
export function SpotlightContainer({ children, className }: SpotlightContainerProps) {
    return (
        <div className={cn(
            "relative w-full h-full call-room-surface rounded-xl overflow-hidden",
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
            "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-3 pt-8",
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
        <div className={cn("absolute top-3 right-3", className)}>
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
        <span className={cn("text-white text-sm font-medium", className)}>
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
            "bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm font-medium",
            className
        )}>
            {children}
        </span>
    );
}
