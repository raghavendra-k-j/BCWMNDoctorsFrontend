import { cn } from "@/ui/utils/cn";
import { Mic, MicOff } from "lucide-react";

interface ParticipantBadgeProps {
    name: string;
    isMicOn: boolean;
    size?: 'sm' | 'md';
    className?: string;
}

/**
 * Reusable badge component for displaying participant name and mic status.
 * Uses glassmorphism styling for optimal contrast on both dark and light video backgrounds.
 */
export function ParticipantBadge({ name, isMicOn, size = 'md', className }: ParticipantBadgeProps) {
    const isSmall = size === 'sm';

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full",
                "bg-[var(--meeting-room-badge-bg)] backdrop-blur-md",
                "border border-[var(--meeting-room-badge-border)]",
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
                        : "bg-red-500/90 text-white",
                    isSmall ? "size-4 p-0.5" : "size-5 p-0.5"
                )}
            >
                {isMicOn ? (
                    <Mic className={cn(isSmall ? "size-3" : "size-3.5")} />
                ) : (
                    <MicOff className={cn(isSmall ? "size-3" : "size-3.5")} />
                )}
            </span>

            {/* Name */}
            <span
                className={cn(
                    "text-white font-medium truncate max-w-[150px]",
                    isSmall ? "text-xs" : "text-sm"
                )}
            >
                {name}
            </span>
        </div>
    );
}

