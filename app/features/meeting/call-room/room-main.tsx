import { cn } from "@/ui/utils/cn";
import { Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { MeetingTimeEndedModal } from "../components/meeting-time-ended-modal";
import { MediaDeviceState } from "../models";
import { CallRoomRoot } from "./page-components";
import { CallRoomAppBar } from "./room-appbar";
import { CallRoomFooter } from "./room-footer";
import { CallRoomStreamArea } from "./room-stream-area";
import { useCallRoomStore, type CallRoomStore } from "./store";
import { ParticipantTile } from "./stream-area/participant-tile";
import { VideoQualityLevel } from "../core";

/* Default Call Room Layout - Standard View */
export function CallRoomMain() {
    const callRoomStore = useCallRoomStore();
    return (
        <CallRoomRoot className="flex flex-col">
            <CallRoomAppBar />
            <CallRoomStreamArea />
            <CallRoomFooter />

            <Observer>
                {() => (
                    <MeetingTimeEndedModal
                        isOpen={callRoomStore.isMeetingTimeEndedModalOpen}
                        startsAt={callRoomStore.meetingDetails.startsAt}
                        endsAt={callRoomStore.meetingDetails.endsAt}
                        onContinue={() => callRoomStore.continueMeeting()}
                        onEndCall={() => callRoomStore.leave()}
                    />
                )}
            </Observer>
        </CallRoomRoot>
    );
}

/* 
 * Mini Call Room Layout - Picture-in-Picture / Mini Player Mode
 * Optimized for small floating windows
 */
export function CallRoomMini() {
    const callRoomStore = useCallRoomStore();

    return (
        <CallRoomRoot className="relative w-full h-full overflow-hidden bg-black group">
            {/* Main Content (Featured User) */}
            <div className="w-full h-full p-1">
                <Observer>
                    {() => <MiniPlayerContent callRoomStore={callRoomStore} />}
                </Observer>
            </div>

            {/* Overlays Container */}
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 z-20">
                {/* Top: Timer */}
                <div className="flex justify-end pointer-events-auto">
                    <MiniTimer callRoomStore={callRoomStore} />
                </div>

                {/* Bottom: Controls */}
                <div className="flex justify-center pointer-events-auto">
                    <MiniControls callRoomStore={callRoomStore} />
                </div>
            </div>

            {/* Modals Support in Mini Player */}
            <Observer>
                {() => (
                    <MeetingTimeEndedModal
                        isOpen={callRoomStore.isMeetingTimeEndedModalOpen}
                        startsAt={callRoomStore.meetingDetails.startsAt}
                        endsAt={callRoomStore.meetingDetails.endsAt}
                        onContinue={() => callRoomStore.continueMeeting()}
                        onEndCall={() => callRoomStore.leave()}
                    />
                )}
            </Observer>
        </CallRoomRoot>
    );
}

// ----------------------------------------------------------------------
// Mini Player Sub-components
// ----------------------------------------------------------------------

function MiniPlayerContent({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    return (
        <Observer>
            {() => {
                const { spotlightStore, participants, currentParticipant } = callRoomStore;
                const spotlight = spotlightStore.spotlightContent;

                // Logic to determine which participant to show in the mini player
                // Priority: Spotlight -> Active Speaker -> Remote Participant -> Self
                let displayParticipant = currentParticipant;

                if (spotlight.userId) {
                    const p = participants.find(p => p.id === spotlight.userId);
                    if (p) displayParticipant = p;
                }
                else {
                    // Find active speaker who is not me
                    const activeSpeakerId = Array.from(callRoomStore.activeSpeakerIds).find(id => id !== currentParticipant.id);
                    if (activeSpeakerId) {
                        const p = participants.find(p => p.id === activeSpeakerId);
                        if (p) displayParticipant = p;
                    } else if (participants.length > 0) {
                        // Show first remote participant
                        const remote = participants.find(p => p.id !== currentParticipant.id);
                        if (remote) displayParticipant = remote;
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

function MiniTimer({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    return (
        <Observer>
            {() => (
                <div className={cn(
                    "px-2.5 py-1 rounded-full",
                    "bg-black/40 backdrop-blur-md border border-white/10",
                    "text-xs font-medium text-white/90 shadow-sm"
                )}>
                    {callRoomStore.formattedRemainingTime}
                </div>
            )}
        </Observer>
    );
}

function MiniControls({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    const t = callRoomStore.t;

    return (
        <div className={cn(
            "flex items-center gap-2 p-1.5 rounded-full",
            "bg-black/60 backdrop-blur-md border border-white/10 shadow-lg"
        )}>
            {/* Mic */}
            <Observer>
                {() => (
                    <MicToggleButton
                        actionState={callRoomStore.micToggleState}
                        isOn={callRoomStore.micState === MediaDeviceState.ON}
                        onClick={() => callRoomStore.toggleMic()}
                        permissionState={callRoomStore.meetingZone.microphonePermissionState}
                        t={t}
                    />
                )}
            </Observer>

            {/* End Call */}
            <Observer>
                {() => (
                    <MeetingAction
                        icon={Phone}
                        label={t("meeting_control_end_call_tooltip")}
                        onClick={() => callRoomStore.leave()}
                        variant="destructive"
                        isLoading={callRoomStore.leaveState.isLoading}
                    />
                )}
            </Observer>

            {/* Video */}
            <Observer>
                {() => (
                    <VideoToggleButton
                        actionState={callRoomStore.videoToggleState}
                        isOn={callRoomStore.videoState === MediaDeviceState.ON}
                        onClick={() => callRoomStore.toggleVideo()}
                        permissionState={callRoomStore.meetingZone.cameraPermissionState}
                        t={t}
                    />
                )}
            </Observer>
        </div>
    );
}