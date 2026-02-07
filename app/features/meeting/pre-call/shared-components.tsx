import type { HeartbeatParticipant } from "@/domain/appt/models/meeting-details";
import { PresenceLocation } from "@/domain/appt/models/meeting-details";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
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
 * Supports loading, disabled, and glowing states.
 */
export function JoinMeetingButton({
    label,
    className,
    onClick,
    loading,
    disabled,
    glowing
}: {
    label: string;
    className?: string;
    onClick?: () => void;
    loading?: boolean;
    disabled?: boolean;
    glowing?: boolean;
}) {
    return (
        <MeetingButton
            size="lg"
            onClick={onClick}
            className={cn(
                "font-bold",
                glowing && "animate-pulse-glow",
                className
            )}
            loading={loading}
            disabled={disabled}
        >
            <Video className="size-5" />
            {label}
        </MeetingButton>
    );
}

/**
 * Displays an error message when meeting join fails.
 */
export function JoinErrorDisplay({ error } : { error?: { message: string, description?: string | null } | null }) {
    if (!error) return null;
    return (
        <div className={cn(
            "mb-3 p-3 rounded-r-(--meeting-panel-radius) rounded-l-sm border border-l-[3px]",
            "bg-(--meeting-error-bg) border-(--meeting-error-border) border-l-(--meeting-text-error)"
        )}>
            <p className="font-bold text-white text-base leading-tight">{error.message}</p>
            {error.description && (
                <p className="font-medium text-sm text-white/90 leading-relaxed mt-1">
                    {error.description}
                </p>
            )}
        </div>
    );
}

/**
 * Pulsing presence dot indicator for participant presence status.
 * Shows different colors based on presence location: green for IN_CALL, yellow for IN_LOBBY.
 */
export function PresenceDot({ 
    presence, 
    className 
}: { 
    presence: PresenceLocation; 
    className?: string;
}) {
    if (presence === PresenceLocation.OFFLINE) {
        return null;
    }
    
    const dotClass = presence === PresenceLocation.IN_CALL 
        ? "presence-dot-live" 
        : "presence-dot-lobby";
    
    return (
        <span 
            className={cn("presence-dot", dotClass, className)} 
            aria-label={presence === PresenceLocation.IN_CALL ? "Live" : "In Lobby"}
        />
    );
}

/**
 * Banner shown when meeting has started and participants are online.
 * Displays avatars of live participants and a message to join.
 */
export function MeetingStartedBanner({
    participants,
    message,
    profilePictureMap,
    className,
}: {
    participants: HeartbeatParticipant[];
    message: string;
    profilePictureMap?: Map<string, string | null>;
    className?: string;
}) {
    if (participants.length === 0) return null;
    
    return (
        <div className={cn(
            "mb-3 p-3 rounded-(--meeting-panel-radius) border animate-slide-down",
            "bg-emerald-500/15 border-emerald-500/30",
            className
        )}>
            <div className="flex items-center gap-3">
                {/* Stacked Avatars */}
                <div className="flex -space-x-2">
                    {participants.slice(0, 3).map((p) => {
                        const imageUrl = profilePictureMap?.get(p.participantId);
                        return (
                            <Avatar
                                key={p.participantId}
                                id={p.participantId}
                                name={p.role ?? "Guest"}
                                imageUrl={serverFileUrlSafe(imageUrl)}
                                sizeClass="size-8"
                                className="ring-2 ring-(--meeting-surface) rounded-full"
                                textSizeClass="text-xs" />
                        );
                    })}
                </div>
                
                {/* Message */}
                <p className="text-sm font-semibold text-emerald-400 flex-1">
                    {message}
                </p>
                
                {/* Pulsing dot */}
                <span className="presence-dot presence-dot-live" />
            </div>
        </div>
    );
}

/**
 * Renders a badge indicating the participant's current status (Joined or In Lobby).
 */
export function ParticipantStatusBadge({ presence }: { presence: PresenceLocation }) {
    if (presence === PresenceLocation.OFFLINE) return null;

    const isLive = presence === PresenceLocation.IN_CALL;
    const label = isLive ? "JOINED" : "IN MEETING PAGE";
    
    // Green for Joined, Yellow (Warning) for In Lobby
    const badgeClass = isLive 
        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
        : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";

    return (
        <Badge className={cn("text-[10px] px-1.5 py-0.5 h-auto font-bold border", badgeClass)}>
            {label}
        </Badge>
    );
}