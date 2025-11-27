import { cn } from "@/ui/utils/cn";
import { MessageSquare, Mic, MicOff, MonitorUp, PhoneOff, PictureInPicture, Settings, Users, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export type MeetingControlsProps = {
    className?: string;
};

export function MeetingControls({ className }: MeetingControlsProps) {
    const store = useMeetingStore();

    return (
        <div
            className={cn(
                "flex items-center justify-center gap-2 sm:gap-3",
                "px-3 sm:px-4 py-2 sm:py-3",
                "bg-[#1c1917]/95 backdrop-blur-xl",
                "border border-white/10",
                "rounded-xl sm:rounded-2xl",
                "shadow-2xl shadow-black/40",
                "transition-all duration-300",
                className
            )}
        >
            <ControlsGroup>
                <MicButton />
                <CameraButton />
            </ControlsGroup>

            <Divider />

            <ControlsGroup>
                <ScreenShareButton />
                <PipButton />
                <ChatButton />
                <ParticipantsButton />
                <SettingsButton />
            </ControlsGroup>

            <Divider />

            <LeaveButton />
        </div>
    );
}

function MicButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isMuted = store.isAudioMuted;
                return (
                    <ControlButton
                        icon={isMuted ? MicOff : Mic}
                        label={isMuted ? "Unmute" : "Mute"}
                        onClick={() => store.toggleMic()}
                        variant={isMuted ? "danger" : "active"}
                    />
                );
            }}
        </Observer>
    );
}

function CameraButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isVideoOff = store.isVideoMuted;
                return (
                    <ControlButton
                        icon={isVideoOff ? VideoOff : Video}
                        label={isVideoOff ? "Start Video" : "Stop Video"}
                        onClick={() => store.toggleCamera()}
                        variant={isVideoOff ? "danger" : "active"}
                    />
                );
            }}
        </Observer>
    );
}

function ScreenShareButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isSharing = store.isSharingScreen;
                return (
                    <ControlButton
                        icon={MonitorUp}
                        label={isSharing ? "Stop Sharing" : "Share Screen"}
                        onClick={() => store.toggleScreenShare()}
                        variant={isSharing ? "danger" : "active"}
                    />
                );
            }}
        </Observer>
    );
}

function PipButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isPiP = store.isPiPActive;
                return (
                    <ControlButton
                        icon={PictureInPicture}
                        label={isPiP ? "Exit PiP" : "Picture in Picture"}
                        onClick={() => store.togglePiP()}
                        className={isPiP ? "bg-orange-600/20 text-orange-400 border-orange-500/30" : ""}
                    />
                );
            }}
        </Observer>
    );
}

function ChatButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isOpen = store.isChatOpen;
                const unreadCount = store.unreadChatCount;
                return (
                    <div className="relative">
                        <ControlButton
                            icon={MessageSquare}
                            label={isOpen ? "Close Chat" : "Chat"}
                            onClick={() => store.toggleChat()}
                            className={isOpen ? "bg-stone-700 text-white border-white/20" : ""}
                        />
                        {unreadCount > 0 && !isOpen && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white ring-2 ring-[#1c1917]">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

function ParticipantsButton() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isOpen = store.isParticipantsOpen;
                return (
                    <ControlButton
                        icon={Users}
                        label={isOpen ? "Close Participants" : "Participants"}
                        onClick={() => store.toggleParticipants()}
                        className={isOpen ? "bg-stone-700 text-white border-white/20" : ""}
                    />
                );
            }}
        </Observer>
    );
}

function SettingsButton() {
    return (
        <ControlButton
            icon={Settings}
            label="Settings"
            onClick={() => { }}
        />
    );
}

function LeaveButton() {
    const store = useMeetingStore();

    return (
        <ControlButton
            icon={PhoneOff}
            label="Leave Meeting"
            onClick={() => store.leaveMeeting()}
            variant="leave"
        />
    );
}

function ControlsGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 sm:gap-3">
            {children}
        </div>
    );
}

function Divider() {
    return (
        <div className="w-px h-8 sm:h-9 bg-white/10" />
    );
}

type ControlButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    variant?: "active" | "danger" | "leave";
    className?: string;
};

function ControlButton({
    icon: Icon,
    label,
    onClick,
    variant = "active",
    className
}: ControlButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            aria-label={label}
            className={cn(
                "relative group",
                "flex items-center justify-center",
                "w-10 h-10 sm:w-12 sm:h-12",
                "transition-all duration-200",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50",
                "active:scale-95",
                getVariantStyles(variant),
                className
            )}
        >
            <Icon className="w-5 h-5" />
            <Tooltip label={label} />
        </button>
    );
}

function Tooltip({ label }: { label: string }) {
    return (
        <span
            className={cn(
                "absolute -top-14 left-1/2 -translate-x-1/2",
                "px-3 py-2",
                "bg-[#0c0a09] text-stone-100",
                "text-xs sm:text-sm font-medium",
                "rounded-xl",
                "opacity-0 group-hover:opacity-100",
                "transition-all duration-200",
                "whitespace-nowrap pointer-events-none",
                "border border-white/10",
                "shadow-2xl shadow-black/40",
                "after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2",
                "after:border-4 after:border-transparent after:border-t-[#0c0a09]"
            )}
        >
            {label}
        </span>
    );
}

function getVariantStyles(variant: ControlButtonProps["variant"]): string {
    const variants = {
        active: cn(
            "rounded-xl sm:rounded-2xl",
            "bg-[#44403c]/60 hover:bg-[#57534e]/80",
            "text-stone-200 hover:text-white",
            "border border-white/10",
            "shadow-lg shadow-black/20",
            "hover:shadow-xl hover:shadow-black/30",
            "hover:border-white/20"
        ),
        danger: cn(
            "rounded-xl sm:rounded-2xl",
            "bg-red-500/15 hover:bg-red-500/25",
            "text-red-400 hover:text-red-300",
            "border border-red-500/20",
            "shadow-lg shadow-red-900/10",
            "hover:shadow-xl hover:shadow-red-900/20",
            "hover:border-red-500/30"
        ),
        leave: cn(
            "rounded-xl sm:rounded-2xl",
            "bg-red-600 hover:bg-red-500",
            "text-white",
            "border border-red-700",
            "shadow-lg shadow-red-900/30",
            "hover:shadow-xl hover:shadow-red-900/40",
            "hover:border-red-600"
        ),
    };

    return variants[variant!];
}