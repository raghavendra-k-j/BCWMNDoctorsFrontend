/// <reference path="../types.d.ts" />

import { Avatar } from "@/ui/components/avatar/avatar";
import { cn } from "@/ui/utils/cn";
import type { Participant } from "@zoom/videosdk";
import { Mic, MicOff, Pin, PinOff, WifiOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export type ParticipantTileProps = {
    participant: Participant;
    isSpotlight?: boolean;
    className?: string;
};

/**
 * Modern participant video tile.
 * - Clean overlay for name and status
 * - Subtle speaking indicator
 * - Premium hover effects
 */
export function ParticipantTile({ participant, isSpotlight = false, className }: ParticipantTileProps) {
    const store = useMeetingStore();
    const isCurrentUser = store.currentParticipantId === participant.userId;

    return (
        <Observer>
            {() => {
                const isVideoOn = participant.bVideoOn;
                const isMuted = participant.audio !== "computer"; // Simplified check
                const isConnectionLost = participant.isInFailover;
                const isPinned = store.pinnedParticipantId === participant.userId;
                const displayName = isCurrentUser ? "You" : participant.displayName;

                return (
                    <div
                        className={cn(
                            "group relative w-full h-full bg-neutral-800 overflow-hidden",
                            "transition-all duration-300",
                            isSpotlight ? "rounded-none" : "rounded-2xl",
                            className
                        )}
                    >
                        {/* Video Container */}
                        <video-player-container
                            id={store.participantVideoElementId(participant.userId)}
                            className="absolute inset-0 w-full h-full object-cover"
                            style={{ width: "100%", height: "100%" }}
                        />

                        {/* Avatar Fallback */}
                        {!isVideoOn && (
                            <div className="absolute inset-0 flex items-center justify-center bg-neutral-800">
                                <Avatar
                                    id={String(participant.userId)}
                                    name={participant.displayName}
                                    sizeClass={isSpotlight ? "w-32 h-32" : "w-20 h-20"}
                                    textSizeClass={isSpotlight ? "text-5xl" : "text-2xl"}
                                    className="ring-4 ring-neutral-700"
                                />
                            </div>
                        )}

                        {/* Gradient Overlay - Bottom */}
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

                        {/* Info Bar */}
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-sm text-white text-sm font-medium border border-white/10 shadow-sm">
                                    {displayName}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {isMuted && (
                                    <div className="p-1.5 rounded-full bg-red-500/90 text-white shadow-sm">
                                        <MicOff className="w-3.5 h-3.5" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Hover Controls */}
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
                            <button
                                type="button"
                                onClick={() => store.togglePinParticipant(participant.userId)}
                                className={cn(
                                    "p-2 rounded-full backdrop-blur-md transition-colors",
                                    isPinned
                                        ? "bg-primary-500 text-white"
                                        : "bg-black/40 text-white hover:bg-black/60"
                                )}
                                title={isPinned ? "Unpin" : "Pin"}
                            >
                                {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                            </button>
                        </div>

                        {/* Connection Status */}
                        {isConnectionLost && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20">
                                <WifiOff className="w-10 h-10 text-red-500 mb-2 animate-pulse" />
                                <span className="text-white font-medium">Reconnecting...</span>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
