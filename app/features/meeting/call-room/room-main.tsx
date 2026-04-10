import { cn } from "@/ui/utils/cn";
import { Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { MeetingPageRoot } from "../components/page-components";
import { useOptionalInAppMeetingStore } from "../in-app";
import { VideoQualityLevel } from "../core";
import { MediaDeviceState } from "../models";
import { createUserExitRequest } from "./call-exit-request-factory";
import { MiniTimer } from "./meeting-timer";
import { CallExitSource, InAppClosePolicy } from "./models";
import { requestConfirmedInAppExit } from "./request-confirmed-in-app-exit";
import { CallRoomAppBar } from "./room-appbar";
import { CallRoomFooter } from "./room-footer";
import { CallRoomStreamArea } from "./room-stream-area";
import { CallRoomStore, useCallRoomStore } from "./store";
import { ParticipantTile } from "./stream-area/participant-tile";

/*
 * Displays the main call room UI including the app bar, stream area, footer, and mobile mini-player.
 *
 * The Zoom SDK can only deliver video frames to ONE <video-player> per participant.
 * Both desktop and mini layouts are visible via CSS container queries, but we must ensure
 * only ONE of them mounts ParticipantVideo components at a time.
 *
 * Solution: Use ResizeObserver to track container width. Only mount CallRoomStreamArea
 * (desktop) or MiniPlayerContent (mini) based on which layout is actually visible.
 * Start with null state to avoid mounting the wrong layout before measuring.
 */
export function CallRoomMain() {
    const callRoomStore = useCallRoomStore();
    const containerRef = useRef<HTMLDivElement>(null);
    // null = not yet measured, true = desktop visible, false = mini visible
    const [isDesktopVisible, setIsDesktopVisible] = useState<boolean | null>(null);

    // Callback ref: measures width synchronously on mount to avoid wrong-layout flash
    const setContainerRef = (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (node) {
            setIsDesktopVisible(node.clientWidth >= 320);
        }
    };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setIsDesktopVisible(entry.contentRect.width >= 320);
            }
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    return (
        <MeetingPageRoot className="relative w-full h-full overflow-hidden">
            <div ref={setContainerRef} className="flex flex-col flex-1 min-h-0 w-full h-full">
                <div className="hidden @xs:flex flex-col flex-1 min-h-0">
                    <CallRoomAppBar />
                    {/* Only mount when desktop layout is actually visible */}
                    {isDesktopVisible === true && <CallRoomStreamArea />}
                    <CallRoomFooter />
                </div>

                <div className="flex @xs:hidden flex-col flex-1 min-h-0">
                    <div className="w-full flex-1 p-1 min-h-0">
                        {/* Only mount when mini layout is actually visible */}
                        {isDesktopVisible === false && <MiniPlayerContent callRoomStore={callRoomStore} />}
                    </div>

                    {/* Overlay controls - positioned below the drag handle (h-7) */}
                    <div className="absolute inset-x-0 bottom-0 top-7 pointer-events-none flex flex-col justify-between p-3 z-20">
                        <div className="flex justify-end pointer-events-auto">
                            <MiniTimer />
                        </div>
                        <div className="flex justify-center pointer-events-auto">
                            <MiniControls callRoomStore={callRoomStore} />
                        </div>
                    </div>
                </div>
            </div>
        </MeetingPageRoot>
    );
}

/*
 * Shows the participant view used in the small mobile player, choosing who to display.
 */
function MiniPlayerContent({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    return (
        <Observer>
            {() => {
                const spotlightStore = callRoomStore.spotlightStore;
                const participants = callRoomStore.participantStore.participants;
                const currentParticipant = callRoomStore.participantStore.currentParticipant!;
                const currentParticipantId = currentParticipant.id;
                const spotlight = spotlightStore.spotlightContent;

                // Always resolve displayParticipant from the fresh `participants` array
                // (not from `currentParticipant` which is a stale ref set once during join).
                // This ensures `isVideoOn` and other properties reflect the latest state.
                let displayParticipant = 
                    participants.find(p => p.id === currentParticipantId) ?? currentParticipant;

                if (spotlight.userId && spotlight.userId !== currentParticipantId) {
                    const p = participants.find(p => p.id === spotlight.userId);
                    if (p) { displayParticipant = p; }
                } else {
                    const activeSpeakerId = Array.from(callRoomStore.participantStore.activeSpeakerIds).find(id => id !== currentParticipantId);
                    if (activeSpeakerId) {
                        const p = participants.find(p => p.id === activeSpeakerId);
                        if (p) { displayParticipant = p; }
                    } else if (participants.length > 0) {
                        const remote = participants.find(p => p.id !== currentParticipantId);
                        if (remote) { displayParticipant = remote; }
                    }
                }

                return (
                    <div className="w-full h-full">
                        <ParticipantTile
                            participant={displayParticipant}
                            callRoomStore={callRoomStore}
                            quality={VideoQualityLevel.MEDIUM}
                            showPinButton={false}
                            className="w-full h-full"
                        />
                    </div>
                );
            }}
        </Observer>
    );
}
/*
 * Renders mic/video toggle and end-call controls for the mini player.
 */
function MiniControls({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    const t = callRoomStore.t;
    const inAppStore = useOptionalInAppMeetingStore();

    return (
        <div className={cn(
            "flex items-center gap-2 p-1.5 rounded-full",
            "bg-black/60 backdrop-blur-md border border-white/10 shadow-lg"
        )}>
            <Observer>
                {() => (
                    <MicToggleButton
                        actionState={callRoomStore.mediaStore.micToggleState}
                        isOn={callRoomStore.mediaStore.micState === MediaDeviceState.ON}
                        onClick={() => callRoomStore.mediaStore.toggleMic()}
                        permissionState={callRoomStore.meetingZone.microphonePermissionState}
                        t={t}
                    />
                )}
            </Observer>

            <Observer>
                {() => (
                    <MeetingAction
                        icon={Phone}
                        label={t("footer.endCall")}
                        onClick={async () => {
                            if (inAppStore && callRoomStore.participantStore.isCurrentParticipantDoctor) {
                                requestConfirmedInAppExit({
                                    t,
                                    inAppStore,
                                    callRoomStore,
                                    source: CallExitSource.CALL_ROOM_MINI_CONTROLS,
                                });
                                return;
                            }

                            const shouldCloseInAppWindow = inAppStore?.isMinimized ?? false;

                            await callRoomStore.requestCallExit(
                                createUserExitRequest({
                                    source: CallExitSource.CALL_ROOM_MINI_CONTROLS,
                                    shouldEndMeeting: callRoomStore.participantStore.isCurrentParticipantDoctor,
                                    closePolicy: shouldCloseInAppWindow ? InAppClosePolicy.IF_MINIMIZED : InAppClosePolicy.NEVER,
                                })
                            );

                            if (shouldCloseInAppWindow) {
                                inAppStore?.close();
                            }
                        }}
                        variant="destructive"
                        isLoading={callRoomStore.leaveState.isLoading}
                    />
                )}
            </Observer>

            <Observer>
                {() => (
                    <VideoToggleButton
                        actionState={callRoomStore.mediaStore.videoToggleState}
                        isOn={callRoomStore.mediaStore.videoState === MediaDeviceState.ON}
                        onClick={() => callRoomStore.mediaStore.toggleVideo()}
                        permissionState={callRoomStore.meetingZone.cameraPermissionState}
                        t={t}
                    />
                )}
            </Observer>
        </div>
    );
}
