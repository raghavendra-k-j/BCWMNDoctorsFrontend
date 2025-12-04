import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { VideoQuality } from "@zoom/videosdk";
import { Loader2, Mic, MicOff, Pin, PinOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MeetingAction } from "../../components/action-button";
import { VideoPlayerContainer } from "../../components/video-player-container";
import type { MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";

//#region Pin Button Component
export function PinButton({ isPinned, onClick }: { isPinned: boolean; onClick: () => void }) {
    return (
        <MeetingAction
            size="sm"
            variant={isPinned ? "default-active" : "default"}
            label={isPinned ? "Unpin" : "Pin"}
            icon={isPinned ? PinOff : Pin}
            onClick={onClick}
        />
    );
}
//#endregion

//#region Types
export type ParticipantSize = "sm" | "md" | "lg" | "xl";
export type VideoQualityLevel = "low" | "medium" | "high";

const AVATAR_SIZE_MAP: Record<ParticipantSize, { className: string; textClass: string }> = {
    sm: { className: "size-10", textClass: "text-sm" },
    md: { className: "size-16", textClass: "text-2xl" },
    lg: { className: "size-24", textClass: "text-4xl" },
    xl: { className: "size-32", textClass: "text-5xl" },
};

const VIDEO_QUALITY_MAP: Record<VideoQualityLevel, VideoQuality> = {
    low: VideoQuality.Video_90P,
    medium: VideoQuality.Video_360P,
    high: VideoQuality.Video_720P,
};
//#endregion

//#region Reconnecting Overlay (for failover state)
function ReconnectingOverlay({ participant, size }: { participant: MeetingParticipant; size: ParticipantSize }) {
    const { className, textClass } = AVATAR_SIZE_MAP[size];
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 gap-3">
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                imageUrl={undefined}
                className={cn(className, "opacity-50")}
                textSizeClass={textClass}
            />
            <div className="flex items-center gap-2 text-yellow-400">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm font-medium">Reconnecting...</span>
            </div>
        </div>
    );
}
//#endregion

//#region Participant Placeholder
export function ParticipantPlaceholder({ participant, size = "md" }: {
    participant: MeetingParticipant;
    size?: ParticipantSize;
}) {
    const { className, textClass } = AVATAR_SIZE_MAP[size];
    return (
        <div className="w-full h-full flex items-center justify-center bg-slate-900">
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                imageUrl={undefined}
                className={className}
                textSizeClass={textClass}
            />
        </div>
    );
}
//#endregion

//#region Participant Video Player
export function ParticipantVideo({ participant, callRoomStore, quality = "medium" }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
    quality?: VideoQualityLevel;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoQuality = VIDEO_QUALITY_MAP[quality];

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let videoElement: HTMLElement | null = null;

        const attachVideo = async () => {
            const result = await callRoomStore.meetingClient.attachVideo(
                participant.id,
                videoQuality
            );
            if (result instanceof HTMLElement) {
                videoElement = result;
                container.appendChild(result);
            }
        };

        attachVideo();

        return () => {
            if (videoElement && container.contains(videoElement)) {
                container.removeChild(videoElement);
            }
            callRoomStore.meetingClient.detachVideo(participant.id);
        };
    }, [participant.id, callRoomStore, videoQuality]);

    return <VideoPlayerContainer ref={containerRef} />;
}
//#endregion

//#region Participant Tile (Reusable tile with video/placeholder, name badge, mic status, pin button)
export function ParticipantTile({ participant, callRoomStore, size = "md", quality = "medium", showPinButton = true, className }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
    size?: ParticipantSize;
    quality?: VideoQualityLevel;
    showPinButton?: boolean;
    className?: string;
}) {
    return (
        <Observer>
            {() => {
                const spotlightStore = callRoomStore.spotlightStore;
                const isPinned = spotlightStore.isUserPinned(participant.id);
                const isActiveSpeaker = callRoomStore.isActiveSpeaker(participant.id);
                const isInFailover = participant.isInFailover;

                return (
                    <div className={cn(
                        "relative bg-slate-900 rounded-xl overflow-hidden transition-all duration-200",
                        isActiveSpeaker && !isInFailover && "ring-2 ring-(--meeting-active-speaker-ring-color)",
                        className
                    )}>
                        {/* Video, Placeholder, or Reconnecting state */}
                        {isInFailover ? (
                            <ReconnectingOverlay participant={participant} size={size} />
                        ) : participant.isVideoOn ? (
                            <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality={quality} />
                        ) : (
                            <ParticipantPlaceholder participant={participant} size={size} />
                        )}

                        {/* Bottom bar with name and mic status */}
                        <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                            {/* Mic Status Icon */}
                            <span className={cn(
                                "p-1 rounded-md",
                                participant.isMicOn
                                    ? "bg-black/60 backdrop-blur-sm text-white"
                                    : "bg-red-500/90 text-white"
                            )}>
                                {participant.isMicOn ? (
                                    <Mic className="size-3" />
                                ) : (
                                    <MicOff className="size-3" />
                                )}
                            </span>
                            {/* Name Badge */}
                            <span className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md text-white text-xs font-medium truncate max-w-[120px]">
                                {participant.name}
                            </span>
                        </div>

                        {/* Pin Button - Top Right (Always visible) */}
                        {showPinButton && !isInFailover && (
                            <div className="absolute top-2 right-2">
                                <PinButton
                                    isPinned={isPinned}
                                    onClick={() => spotlightStore.togglePinUser(participant.id)}
                                />
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion
