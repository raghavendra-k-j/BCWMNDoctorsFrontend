import { cn } from "@/ui/utils/cn";
import { Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { NoParticipantsWarningModal } from "../components/no-participants-warning-modal";
import { MeetingPageRoot } from "../components/page-components";
import { VideoQualityLevel } from "../core";
import { MediaDeviceState } from "../models";
import { formatApptTime } from "../ui-utils";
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
                    <MiniPlayerContent callRoomStore={callRoomStore} />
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

            <Observer>
                {() => (
                    <NoParticipantsWarningModal
                        isOpen={callRoomStore.healthStore.isNoParticipantsWarningModalOpen}
                        onLeave={() => callRoomStore.healthStore.leaveMeetingSinceNoParticipants()}
                        onKeepWaiting={() => callRoomStore.healthStore.dismissNoParticipantsWarning()}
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
                const spotlightStore = callRoomStore.spotlightStore;
                const participants = callRoomStore.participantStore.participants;
                const currentParticipant = callRoomStore.participantStore.currentParticipant!;
                const spotlight = spotlightStore.spotlightContent;

                let displayParticipant = currentParticipant;

                if (spotlight.userId) {
                    const p = participants.find(p => p.id === spotlight.userId);
                    if (p) displayParticipant = p;
                } else {
                    const activeSpeakerId = Array.from(callRoomStore.participantStore.activeSpeakerIds).find(id => id !== currentParticipant.id);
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
 * Displays the current time for the mini player.
 */
function MiniTimer() {
    const callRoomStore = useCallRoomStore();
    const { endsAt } = callRoomStore.meetingDetails;

    const [currentTime, setCurrentTime] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const isExpired = currentTime > endsAt;
    const formattedTime = formatApptTime(currentTime);

    return (
        <div className={cn(
            "px-2.5 py-1 rounded-full text-xs font-medium shadow-sm",
            isExpired
                ? "bg-rose-500/30 backdrop-blur-md border border-rose-500/40 text-rose-300"
                : "bg-black/40 backdrop-blur-md border border-white/10 text-white/90"
        )}>
            {formattedTime}
        </div>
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
                        onClick={() => callRoomStore.leave()}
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