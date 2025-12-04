import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { VideoPlayerContainer } from "../../components/video-player-container";
import type { MeetingParticipant } from "../../core/modals";
import { SpotlightMode } from "../models";
import type { CallRoomStore } from "../store";
import { ParticipantPlaceholder, ParticipantTile, ParticipantVideo, PinButton } from "./common";

//#region Spotlight Layout
/**
 * Layout with a main spotlight area and a sidebar for other participants
 */
export function SpotlightLayout({ callRoomStore, participants }: {
    callRoomStore: CallRoomStore;
    participants: MeetingParticipant[];
}) {
    return (
        <div className="flex flex-1 h-full gap-3 p-4">
            {/* Main Spotlight Area */}
            <div className="flex-1 min-w-0">
                <Observer>
                    {() => {
                        const spotlightStore = callRoomStore.spotlightStore;
                        const spotlight = spotlightStore.spotlightContent;

                        if (spotlight.mode === SpotlightMode.SCREEN_SHARE && spotlight.userId !== null) {
                            return (
                                <ScreenShareSpotlight
                                    callRoomStore={callRoomStore}
                                    sharerId={spotlight.userId}
                                />
                            );
                        }

                        if (spotlight.mode === SpotlightMode.PINNED_USER && spotlight.userId !== null) {
                            const pinnedParticipant = participants.find(p => p.id === spotlight.userId);
                            if (pinnedParticipant) {
                                return (
                                    <PinnedUserSpotlight
                                        callRoomStore={callRoomStore}
                                        participant={pinnedParticipant}
                                    />
                                );
                            }
                        }

                        return null;
                    }}
                </Observer>
            </div>

            {/* Sidebar with participant thumbnails */}
            <div className="w-52 flex flex-col gap-2 overflow-y-auto">
                {participants.map(participant => (
                    <div key={participant.id} className="group aspect-video shrink-0">
                        <ParticipantTile
                            participant={participant}
                            callRoomStore={callRoomStore}
                            size="sm"
                            quality="low"
                            className="w-full h-full"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
//#endregion

//#region Screen Share Spotlight
// Version counter to handle React StrictMode double-mounting
let screenShareAttachVersion = 0;

function ScreenShareSpotlight({ callRoomStore, sharerId }: {
    callRoomStore: CallRoomStore;
    sharerId: number;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const currentUserId = callRoomStore._currentParticipant?.id;
    const isLocalShare = sharerId === currentUserId;
    const spotlightStore = callRoomStore.spotlightStore;

    // Get sharer name from participants list
    const sharer = callRoomStore.participants.find(p => p.id === sharerId);
    const sharerName = sharer?.name ?? "Someone";

    useEffect(() => {
        const container = containerRef.current;
        
        if (!container || isLocalShare) {
            return;
        }

        // Capture current version for this effect instance
        const currentVersion = ++screenShareAttachVersion;
        let attachedElement: HTMLElement | null = null;

        const attachShare = async () => {
            // Clear any existing video-player elements in the container
            const existingPlayers = container.querySelectorAll('video-player');
            existingPlayers.forEach(el => el.remove());

            const shareElement = await spotlightStore.attachRemoteShareView(sharerId, container);
            
            // Check if this effect is still the current one (not superseded by a newer mount)
            if (currentVersion !== screenShareAttachVersion) {
                // A newer effect has started, clean up this element silently
                // but DON'T call detachRemoteShareView as the newer effect will handle it
                if (shareElement) {
                    shareElement.remove();
                }
                return;
            }
            
            if (shareElement) {
                attachedElement = shareElement;
            }
        };

        attachShare();

        return () => {
            // Only clean up if this is still the current version
            // This prevents StrictMode's first cleanup from interfering with the second mount
            if (currentVersion === screenShareAttachVersion && attachedElement) {
                attachedElement.remove();
                spotlightStore.detachRemoteShareView(sharerId);
            }
        };
    }, [sharerId, isLocalShare, spotlightStore]);

    return (
        <div className="relative w-full h-full bg-slate-900 rounded-xl overflow-hidden">
            {isLocalShare ? (
                <LocalScreenSharePreview callRoomStore={callRoomStore} />
            ) : (
                // Remote screen share must use video-player-container as per Zoom SDK docs
                <VideoPlayerContainer ref={containerRef} className="w-full h-full" />
            )}
            <div className="absolute bottom-3 left-3">
                <span className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm font-medium">
                    {isLocalShare ? "You are sharing your screen" : `${sharerName} is sharing their screen`}
                </span>
            </div>
        </div>
    );
}

function LocalScreenSharePreview({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const spotlightStore = callRoomStore.spotlightStore;

    useEffect(() => {
        const container = containerRef.current;
        const element = spotlightStore.getLocalShareElement();

        if (container && element) {
            element.style.width = "100%";
            element.style.height = "100%";
            element.style.objectFit = "contain";
            container.appendChild(element);
        }

        return () => {
            if (container && element && container.contains(element)) {
                container.removeChild(element);
            }
        };
    }, [spotlightStore]);

    return <div ref={containerRef} className="w-full h-full" />;
}
//#endregion

//#region Pinned User Spotlight
function PinnedUserSpotlight({ callRoomStore, participant }: {
    callRoomStore: CallRoomStore;
    participant: MeetingParticipant;
}) {
    const spotlightStore = callRoomStore.spotlightStore;

    return (
        <div className="relative w-full h-full bg-slate-900 rounded-xl overflow-hidden">
            {/* Video or Placeholder */}
            {participant.isVideoOn ? (
                <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality="high" />
            ) : (
                <ParticipantPlaceholder participant={participant} size="xl" />
            )}

            {/* Name Badge */}
            <div className="absolute bottom-3 left-3">
                <span className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm font-medium">
                    {participant.name}
                </span>
            </div>

            {/* Unpin Button - Top Right */}
            <div className="absolute top-3 right-3">
                <PinButton
                    isPinned={true}
                    onClick={() => spotlightStore.unpinUser()}
                />
            </div>
        </div>
    );
}
//#endregion
