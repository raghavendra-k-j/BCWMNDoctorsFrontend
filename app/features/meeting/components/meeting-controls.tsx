import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export type MeetingControlsProps = {
    className?: string;
};

/**
 * Modern floating meeting controls.
 * - Glassmorphism effect
 * - Rounded pill shape
 * - Clear active/inactive states
 */
export function MeetingControls({ className }: MeetingControlsProps) {
    const store = useMeetingStore();

    return (
        <div
            className={cn(
                "meeting-controls",
                "flex items-center gap-3 px-6 py-3",
                "bg-black/60 backdrop-blur-md border border-white/10",
                "rounded-full shadow-2xl",
                "transition-all duration-300 hover:bg-black/70",
                className
            )}
        >
            {/* Mic Button */}
            <Observer>
                {() => (
                    <ControlButton
                        icon={store.isAudioMuted ? MicOff : Mic}
                        label={store.isAudioMuted ? "Unmute" : "Mute"}
                        onClick={() => store.toggleMic()}
                        isActive={!store.isAudioMuted}
                        variant={store.isAudioMuted ? "danger" : "secondary"}
                    />
                )}
            </Observer>

            {/* Camera Button */}
            <Observer>
                {() => (
                    <ControlButton
                        icon={store.isVideoMuted ? VideoOff : Video}
                        label={store.isVideoMuted ? "Start Video" : "Stop Video"}
                        onClick={() => store.toggleCamera()}
                        isActive={!store.isVideoMuted}
                        variant={store.isVideoMuted ? "danger" : "secondary"}
                    />
                )}
            </Observer>

            <div className="w-px h-8 bg-white/20 mx-1" />

            {/* Leave Button */}
            <ControlButton
                icon={PhoneOff}
                label="Leave Meeting"
                onClick={() => store.leaveMeeting()}
                variant="danger-solid"
                className="w-12 h-12"
            />
        </div>
    );
}

type ControlButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    isActive?: boolean;
    variant?: "primary" | "secondary" | "danger" | "danger-solid";
    className?: string;
};

function ControlButton({
    icon: Icon,
    label,
    onClick,
    isActive,
    variant = "secondary",
    className
}: ControlButtonProps) {
    const baseStyles = "relative group flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500";

    const variants = {
        primary: "bg-primary-600 hover:bg-primary-500 text-white",
        secondary: "bg-white/10 hover:bg-white/20 text-white",
        danger: "bg-red-500/10 hover:bg-red-500/20 text-red-500",
        "danger-solid": "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20",
    };

    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            aria-label={label}
            className={cn(
                baseStyles,
                "w-10 h-10 sm:w-12 sm:h-12",
                variants[variant],
                className
            )}
        >
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />

            {/* Tooltip */}
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {label}
            </span>
        </button>
    );
}
