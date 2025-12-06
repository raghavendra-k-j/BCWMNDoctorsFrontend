import { cn } from "@/ui/utils/cn";
import { getColorForId } from "@/features/shared/const/avatar-colors";

interface VideoTileBgProps {
    participantId: string;
    className?: string;
    children?: React.ReactNode;
}

export function VideoTileBg({ participantId, className, children }: VideoTileBgProps) {
    // Get the color for the participant
    const { bg } = getColorForId(participantId);

    return (
        <div
            className={cn("relative w-full h-full overflow-hidden bg-[var(--call-room-tile-bg)]", className)}
        >
            {/* Ambient Gradient Effect */}
            <div
                className="absolute inset-0 opacity-30"
                style={{
                    background: `radial-gradient(circle at center, ${bg} 0%, transparent 80%)`,
                }}
            />

            {/* Subtle Overlay to ensure it's not too dark */}
            <div
                className="absolute inset-0 opacity-[0.08]"
                style={{ backgroundColor: bg }}
            />

            {/* Content (Avatar, etc) */}
            <div className="relative z-10 w-full h-full">
                {children}
            </div>
        </div>
    );
}
