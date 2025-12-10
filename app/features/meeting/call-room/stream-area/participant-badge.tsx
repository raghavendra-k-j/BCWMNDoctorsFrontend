import { cn } from "@/ui/utils/cn";
import { Mic, MicOff } from "lucide-react";

interface ParticipantBadgeProps {
    name: string;
    isMicOn: boolean;
    isCurrentUser?: boolean;
    youLabel?: string;
    size?: 'sm' | 'md';
    className?: string;
}

/**
 * Reusable badge component for displaying participant name and mic status.
 * Uses glassmorphism styling for optimal contrast on both dark and light video backgrounds.
 */
export function ParticipantBadge({ name, isMicOn, isCurrentUser = false, youLabel = "You", size = 'md', className }: ParticipantBadgeProps) {
    const isSmall = size === 'sm';
    const displayName = isCurrentUser ? `${name} (${youLabel})` : name;

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full",
                "bg-(--meeting-room-badge-bg) backdrop-blur-md",
                "border border-(--meeting-room-badge-border)",
                isSmall ? "px-2 py-1" : "px-2.5 py-1.5",
                className
            )}
        >
            {/* Mic Icon */}
            <span
                className={cn(
                    "shrink-0 rounded-full flex items-center justify-center",
                    isMicOn
                        ? "text-white/80"
                        : "bg-(--meeting-action-btn-destructive-bg) text-white",
                    isSmall ? "size-4 p-0.5" : "size-5 p-0.5"
                )}
            >
                {isMicOn ? (
                    <Mic className={cn(isSmall ? "size-3" : "size-3.5")} />
                ) : (
                    <MicOff className={cn(isSmall ? "size-3" : "size-3.5")} />
                )}
            </span>

            {/* Name - uses white for maximum contrast on video backgrounds */}
            <span
                className={cn(
                    "text-white font-medium truncate max-w-[150px]",
                    isSmall ? "text-xs" : "text-sm"
                )}
            >
                {displayName}
            </span>
        </div>
    );
}
