import { Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { MediaDeviceState } from "../models";
import { CallRoomRoot } from "./page-components";
import { CallRoomFooter } from "./room-footer";
import { CallRoomHeader } from "./room-header";
import { CallRoomStreamArea } from "./room-stream-area";
import { useCallRoomStore } from "./store";

export function CallRoomMain() {
    return (<CallRoomRoot className="flex flex-col">
        <CallRoomHeader />
        <CallRoomStreamArea />
        <CallRoomFooter />
    </CallRoomRoot>);
}


/**
 * CallRoomMini - A minimal call room view for small screen sizes.
 * 
 * Purpose: When the mini player window is less than 360px width and 740px height,
 * this component displays a simplified view with only essential controls:
 * - End Call button
 * - Mute/Unmute Microphone button
 * - Mute/Unmute Video button
 * 
 * No other options like screen share, chat, participants, settings, etc. are shown.
 */
export function CallRoomMini() {
    const callRoomStore = useCallRoomStore();
    const t = callRoomStore.t;

    return (
        <CallRoomRoot className="flex flex-col">
            {/* Main content area - fills available space */}
            <div className="flex-1 flex items-center justify-center p-3">
                {/* Optional: Show call duration or minimal info */}
                <Observer>
                    {() => (
                        <div className="text-center">
                            <span className="text-sm text-[var(--call-room-text-secondary)] font-medium">
                                {callRoomStore.formattedRemainingTime}
                            </span>
                        </div>
                    )}
                </Observer>
            </div>

            {/* Mini Controls Footer - Only essential buttons */}
            <div className="flex justify-center items-center gap-3 p-3 shrink-0 call-room-footer">
                {/* Mic Button */}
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

                {/* End Call Button - Center, prominent */}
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

                {/* Video Button */}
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
        </CallRoomRoot>
    );
}