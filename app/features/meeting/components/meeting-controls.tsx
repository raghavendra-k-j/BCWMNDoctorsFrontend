import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { MessageSquare, Mic, MicOff, MonitorUp, PhoneOff, PictureInPicture, Settings, Users, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

const controlButtonVariants = cva(
    [
        "relative group",
        "flex items-center justify-center",
        "w-10 h-10 sm:w-12 sm:h-12",
        "rounded-xl sm:rounded-2xl",
        "transition-all duration-200",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50",
        "active:scale-95",
        "border",
        "shadow-lg"
    ],
    {
        variants: {
            variant: {
                secondary: [
                    "bg-meeting-active-glass hover:bg-meeting-hover-glass",
                    "text-stone-200 hover:text-white",
                    "border-white/10 hover:border-white/20",
                    "shadow-black/20 hover:shadow-xl hover:shadow-black/30"
                ],
                "destructive-soft": [
                    "bg-red-500/15 hover:bg-red-500/25",
                    "text-red-400 hover:text-red-300",
                    "border-red-500/20 hover:border-red-500/30",
                    "shadow-red-900/10 hover:shadow-xl hover:shadow-red-900/20"
                ],
                destructive: [
                    "bg-red-600 hover:bg-red-500",
                    "text-white",
                    "border-red-700 hover:border-red-600",
                    "shadow-red-900/30 hover:shadow-xl hover:shadow-red-900/40"
                ],
                active: [
                    "bg-stone-700 text-white",
                    "border-white/20",
                    "shadow-black/20"
                ],
                "picture-in-picture": [
                    "bg-orange-600/20 text-orange-400",
                    "border-orange-500/30",
                    "shadow-orange-900/10"
                ]
            }
        },
        defaultVariants: {
            variant: "secondary"
        }
    }
);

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
                "bg-meeting-surface-glass",
                "border border-white/10",
                "rounded-xl sm:rounded-2xl",
                "shadow-2xl shadow-black/40",
                "transition-all duration-300",
                className
            )}
        >
            <MeetingControlsGroup>
                <Observer>
                    {() => (
                        <MicrophoneButton
                            isMuted={store.isAudioMuted}
                            onToggle={() => store.toggleMic()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <CameraButton
                            isVideoOff={store.isVideoMuted}
                            onToggle={() => store.toggleCamera()}
                        />
                    )}
                </Observer>
            </MeetingControlsGroup>

            <MeetingControlsDivider />

            <MeetingControlsGroup>
                <Observer>
                    {() => (
                        <ScreenShareButton
                            isSharing={store.isSharingScreen}
                            onToggle={() => store.toggleScreenShare()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <PictureInPictureButton
                            isPiP={store.isPiPActive}
                            onToggle={() => store.togglePiP()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <ChatButton
                            isOpen={store.isChatOpen}
                            unreadCount={store.unreadChatCount}
                            onToggle={() => store.toggleChat()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <ParticipantsButton
                            isOpen={store.isParticipantsOpen}
                            onToggle={() => store.toggleParticipants()}
                        />
                    )}
                </Observer>

                <SettingsButton onToggle={() => { }} />
            </MeetingControlsGroup>

            <MeetingControlsDivider />

            <LeaveMeetingButton onToggle={() => store.leaveMeeting()} />
        </div>
    );
}

function MicrophoneButton({ isMuted, onToggle }: { isMuted: boolean; onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={isMuted ? MicOff : Mic}
            label={isMuted ? "Unmute" : "Mute"}
            onClick={onToggle}
            variant={isMuted ? "destructive-soft" : "secondary"}
        />
    );
}

function CameraButton({ isVideoOff, onToggle }: { isVideoOff: boolean; onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={isVideoOff ? VideoOff : Video}
            label={isVideoOff ? "Start Video" : "Stop Video"}
            onClick={onToggle}
            variant={isVideoOff ? "destructive-soft" : "secondary"}
        />
    );
}

function ScreenShareButton({ isSharing, onToggle }: { isSharing: boolean; onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={MonitorUp}
            label={isSharing ? "Stop Sharing" : "Share Screen"}
            onClick={onToggle}
            variant={isSharing ? "destructive-soft" : "secondary"}
        />
    );
}

function PictureInPictureButton({ isPiP, onToggle }: { isPiP: boolean; onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={PictureInPicture}
            label={isPiP ? "Exit PiP" : "Picture in Picture"}
            onClick={onToggle}
            variant={isPiP ? "picture-in-picture" : "secondary"}
        />
    );
}

function ChatButton({ isOpen, unreadCount, onToggle }: { isOpen: boolean; unreadCount: number; onToggle: () => void }) {
    return (
        <div className="relative">
            <MeetingControlButton
                icon={MessageSquare}
                label={isOpen ? "Close Chat" : "Chat"}
                onClick={onToggle}
                variant={isOpen ? "active" : "secondary"}
            />
            {unreadCount > 0 && !isOpen && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white ring-2 ring-[#1c1917]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </div>
    );
}

function ParticipantsButton({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={Users}
            label={isOpen ? "Close Participants" : "Participants"}
            onClick={onToggle}
            variant={isOpen ? "active" : "secondary"}
        />
    );
}

function SettingsButton({ onToggle }: { onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={Settings}
            label="Settings"
            onClick={onToggle}
        />
    );
}

function LeaveMeetingButton({ onToggle }: { onToggle: () => void }) {
    return (
        <MeetingControlButton
            icon={PhoneOff}
            label="Leave Meeting"
            onClick={onToggle}
            variant="destructive"
        />
    );
}

function MeetingControlsGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 sm:gap-3">
            {children}
        </div>
    );
}

function MeetingControlsDivider() {
    return <div className="w-px h-8 sm:h-9 bg-white/10" />;
}

type MeetingControlButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    className?: string;
} & VariantProps<typeof controlButtonVariants>;

function MeetingControlButton({
    icon: Icon,
    label,
    onClick,
    variant,
    className
}: MeetingControlButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            aria-label={label}
            className={cn(controlButtonVariants({ variant }), className)}
        >
            <Icon className="w-5 h-5" />
            <span
                className={cn(
                    "absolute -top-14 left-1/2 -translate-x-1/2",
                    "px-3 py-2",
                    "bg-meeting-main text-stone-100",
                    "text-xs sm:text-sm font-medium",
                    "rounded-xl",
                    "opacity-0 group-hover:opacity-100",
                    "transition-all duration-200",
                    "whitespace-nowrap pointer-events-none",
                    "border border-white/10",
                    "shadow-2xl shadow-black/40",
                    "after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2",
                    "after:border-4 after:border-transparent after:border-t-meeting-main"
                )}
            >
                {label}
            </span>
        </button>
    );
}