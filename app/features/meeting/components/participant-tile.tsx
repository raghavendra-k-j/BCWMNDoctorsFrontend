/// <reference path="../types.d.ts" />

import { Avatar } from "@/ui/components/avatar/avatar";
import { cn } from "@/ui/utils/cn";
import type { Participant } from "@zoom/videosdk";
import { MicOff, Pin, PinOff, WifiOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export type ParticipantTileProps = {
    participant: Participant;
    isSpotlight?: boolean;
    className?: string;
};

export function ParticipantTile(props: ParticipantTileProps) {
    const store = useMeetingStore();
    const isCurrentUser = store.currentParticipantId === props.participant.userId;

    return (
        <Observer>
            {() => {
                const isVideoOn = props.participant.bVideoOn;
                const isMuted = props.participant.audio !== "computer";
                const isConnectionLost = props.participant.isInFailover;
                const isPinned = store.pinnedParticipantId === props.participant.userId;
                const displayName = isCurrentUser ? "You" : props.participant.displayName;
                const isSpotlight = props.isSpotlight;

                return (
                    <div
                        className={cn(
                            "group relative w-full h-full bg-meeting-tile overflow-hidden",
                            "transition-all duration-300 border border-white/5",
                            isSpotlight ? "rounded-[2rem]" : "rounded-3xl",
                            props.className
                        )}
                    >
                        <VideoPlayerContainer participant={props.participant} />

                        {!isVideoOn && (
                            <AvatarFallback
                                participant={props.participant}
                                isSpotlight={isSpotlight}
                            />
                        )}

                        <GradientOverlay />

                        <InfoBar
                            displayName={displayName}
                            isMuted={isMuted}
                        />

                        <HoverControls
                            participant={props.participant}
                            isPinned={isPinned}
                        />

                        {isConnectionLost && <ConnectionLostBadge />}
                    </div>
                );
            }}
        </Observer>
    );
}

// ========================================
// Sub-Components
// ========================================

function VideoPlayerContainer({ participant }: { participant: Participant }) {
    const store = useMeetingStore();
    return (
        <video-player-container
            id={store.participantVideoElementId(participant.userId)}
            className="absolute inset-0 w-full h-full object-contain"
            style={{ width: "100%", height: "100%" }}
        />
    );
}

function AvatarFallback({
    participant,
    isSpotlight,
}: {
    participant: Participant;
    isSpotlight?: boolean;
}) {
    return (
        <div className="absolute inset-0 flex items-center justify-center bg-meeting-tile">
            <Avatar
                id={String(participant.userId)}
                name={participant.displayName}
                sizeClass={isSpotlight ? "w-32 h-32" : "w-20 h-20"}
                textSizeClass={isSpotlight ? "text-5xl" : "text-2xl"}
                className="ring-4 ring-[#44403c]"
            />
        </div>
    );
}

function GradientOverlay() {
    return (
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />
    );
}

function InfoBar({
    displayName,
    isMuted,
}: {
    displayName: string;
    isMuted: boolean;
}) {
    return (
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-meeting-surface-glass-light backdrop-blur-md text-stone-200 text-sm font-medium border border-white/10 shadow-lg flex items-center gap-2">
                    {displayName}
                    <MicOff className={cn(
                        "w-3.5 h-3.5 transition-colors",
                        isMuted ? "text-red-400" : "text-green-400"
                    )} />
                </span>
            </div>
        </div>
    );
}

function HoverControls({
    participant,
    isPinned,
}: {
    participant: Participant;
    isPinned: boolean;
}) {
    return (
        <div className="absolute top-4 right-4 flex gap-2">
            <PinButton participant={participant} isPinned={isPinned} />
        </div>
    );
}

function PinButton({
    participant,
    isPinned,
}: {
    participant: Participant;
    isPinned: boolean;
}) {
    const store = useMeetingStore();

    return (
        <button
            type="button"
            onClick={() => store.togglePinParticipant(participant.userId)}
            className={cn(
                "p-2.5 rounded-xl backdrop-blur-md transition-all border border-white/10 shadow-lg",
                isPinned
                    ? "bg-orange-600 text-white"
                    : "bg-meeting-surface-glass-light text-stone-200 hover-bg-meeting-surface-glass-medium"
            )}
            title={isPinned ? "Unpin" : "Pin"}
        >
            {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
        </button>
    );
}

function ConnectionLostBadge() {
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20">
            <WifiOff className="w-10 h-10 text-red-500 mb-2 animate-pulse" />
            <span className="text-white font-medium">Reconnecting...</span>
        </div>
    );
}