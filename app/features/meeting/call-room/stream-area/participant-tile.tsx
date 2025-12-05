import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Loader2, Mic, MicOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { VideoQualityLevel, type MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { ParticipantVideo } from "./participant-video";
import { PinButton } from "./pin-button";

//#region Participant Placeholder
export function ParticipantPlaceholder({ participant }: {
    participant: MeetingParticipant;
}) {
    return (
        <div className="w-full h-full flex items-center justify-center bg-[var(--call-room-tile-bg)]">
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                imageUrl={undefined}
                className="size-10 sm:size-14 md:size-16 lg:size-20 xl:size-24"
                textSizeClass="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"
            />
        </div>
    );
}
//#endregion

//#region Reconnecting Overlay
function ReconnectingOverlay({ participant }: { participant: MeetingParticipant }) {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--call-room-tile-bg)]">
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                imageUrl={undefined}
                className="size-10 sm:size-14 md:size-16 lg:size-20 xl:size-24 opacity-50"
                textSizeClass="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"
            />
        </div>
    );
}
//#endregion

//#region Participant Tile
/**
 * Reusable participant tile with video/placeholder, name badge, mic status, and pin button.
 * Automatically adapts styling based on container size using responsive classes.
 */
export function ParticipantTile({ participant, callRoomStore, quality = VideoQualityLevel.MEDIUM, showPinButton = true, className }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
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
                        "relative call-room-tile rounded-lg md:rounded-xl overflow-hidden transition-all duration-300",
                        isActiveSpeaker && !isInFailover && "active-speaker-highlight",
                        className
                    )}>
                        {/* Video, Placeholder, or Reconnecting state */}
                        {isInFailover ? (
                            <ReconnectingOverlay participant={participant} />
                        ) : participant.isVideoOn ? (
                            <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality={quality} />
                        ) : (
                            <ParticipantPlaceholder participant={participant} />
                        )}

                        {/* Bottom overlay with name and mic status */}
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-1.5 pt-4 md:p-2 md:pt-6">
                            <div className="flex items-center gap-1 md:gap-1.5">
                                {/* Mic Status Icon */}
                                <span className={cn(
                                    "p-0.5 md:p-1 rounded-md shrink-0",
                                    participant.isMicOn
                                        ? "bg-white/20 text-white"
                                        : "bg-red-500 text-white"
                                )}>
                                    {participant.isMicOn ? (
                                        <Mic className="size-2.5 md:size-3" />
                                    ) : (
                                        <MicOff className="size-2.5 md:size-3" />
                                    )}
                                </span>
                                {/* Name Badge */}
                                <span className="text-white text-[10px] md:text-xs font-medium truncate">
                                    {participant.name}
                                </span>
                            </div>
                        </div>

                        {/* Pin Button - Top Right */}
                        {showPinButton && (
                            <div className="absolute top-1.5 right-1.5 md:top-2 md:right-2">
                                <PinButton
                                    isPinned={isPinned}
                                    onClick={() => spotlightStore.togglePinUser(participant.id)}
                                />
                            </div>
                        )}

                        {/* Reconnecting indicator - top left */}
                        {isInFailover && (
                            <div className="absolute top-1.5 left-1.5 md:top-2 md:left-2">
                                <span className="bg-yellow-500 text-black text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 rounded-md font-medium flex items-center gap-1">
                                    <Loader2 className="size-2.5 md:size-3 animate-spin" />
                                    <span className="hidden sm:inline">Reconnecting</span>
                                </span>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion