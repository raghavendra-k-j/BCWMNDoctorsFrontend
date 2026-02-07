import { cn } from "@/ui/utils/cn";
import { Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { MeetingTimeEndedModal } from "../components/meeting-time-ended-modal";
import { NoParticipantsWarningModal } from "../components/no-participants-warning-modal";
import { MeetingPageRoot } from "../components/page-components";
import { VideoQualityLevel } from "../core";
import { MediaDeviceState } from "../models";
import { CallRoomAppBar } from "./room-appbar";
import { CallRoomFooter } from "./room-footer";
import { CallRoomStreamArea } from "./room-stream-area";
import { useCallRoomStore, type CallRoomStore } from "./store";
import { ParticipantTile } from "./stream-area/participant-tile";

/*
 * Displays the main call room UI including the app bar, stream area, footer, and mobile mini-player.
 */
export function CallRoomMain() {
    const callRoomStore = useCallRoomStore();
    
    return (
        <MeetingPageRoot className="relative w-full h-full overflow-hidden">
            <div className="hidden @xs:flex flex-col flex-1 min-h-0">
                <CallRoomAppBar />
                <CallRoomStreamArea />
                <CallRoomFooter />
            </div>

            <div className="flex @xs:hidden flex-col flex-1 min-h-0">
                <div className="w-full flex-1 p-1 min-h-0">
                    <Observer>
                        {() => <MiniPlayerContent callRoomStore={callRoomStore} />}
                    </Observer>
                </div>

                {/* Overlay controls - positioned below the drag handle (h-7) */}
                <div className="absolute inset-x-0 bottom-0 top-7 pointer-events-none flex flex-col justify-between p-3 z-20">
                    <div className="flex justify-end pointer-events-auto">
                        <MiniTimer callRoomStore={callRoomStore} />
                    </div>
                    <div className="flex justify-center pointer-events-auto">
                        <MiniControls callRoomStore={callRoomStore} />
                    </div>
                </div>
            </div>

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

            <Observer>
                {() => (
                    <NoParticipantsWarningModal
                        isOpen={callRoomStore.isNoParticipantsWarningModalOpen}
                        onLeave={() => callRoomStore.leaveNoParticipants()}
                        onKeepWaiting={() => callRoomStore.dismissNoParticipantsWarning()}
                    />
                )}
            </Observer>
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
                const { spotlightStore, participants, currentParticipant } = callRoomStore;
                const spotlight = spotlightStore.spotlightContent;

                let displayParticipant = currentParticipant;

                if (spotlight.userId) {
                    const p = participants.find(p => p.id === spotlight.userId);
                    if (p) displayParticipant = p;
                } else {
                    const activeSpeakerId = Array.from(callRoomStore.activeSpeakerIds).find(id => id !== currentParticipant.id);
                    if (activeSpeakerId) {
                        const p = participants.find(p => p.id === activeSpeakerId);
                        if (p) displayParticipant = p;
                    } else if (participants.length > 0) {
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
/*
 * Displays the meeting countdown timer for the mini player.
 */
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

/*
 * Renders mic/video toggle and end-call controls for the mini player.
 */
function MiniControls({ callRoomStore }: { callRoomStore: CallRoomStore }) {
    const t = callRoomStore.t;

    return (
        <div className={cn(
            "flex items-center gap-2 p-1.5 rounded-full",
            "bg-black/60 backdrop-blur-md border border-white/10 shadow-lg"
        )}>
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

            <Observer>
                {() => (
                    <MeetingAction
                        icon={Phone}
                        label={t("footer.endCall")}
                        onClick={() => callRoomStore.leave()}
                        variant="destructive"
                        isLoading={callRoomStore.leaveState.isLoading}
                    />
                )}
            </Observer>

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