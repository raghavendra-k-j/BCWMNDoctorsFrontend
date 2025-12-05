import { Phone, PictureInPicture } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, ScreenShareToggleButton, SettingsToggleButton, VideoToggleButton, ParticipantsToggleButton } from "../components/call-buttons";
import { MediaDeviceState } from "../models";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";

export function CallRoomFooter({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const t = callRoomStore.t;

    return (
        <div className="flex justify-center items-center gap-1.5 sm:gap-2 p-2 sm:p-3 md:p-4 shrink-0 call-room-footer">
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

            {/* Screen Share Button */}
            <Observer>
                {() => (
                    <ScreenShareToggleButton
                        actionState={callRoomStore.spotlightStore.toggleScreenShareState}
                        isSharing={callRoomStore.spotlightStore.isLocalUserSharingScreen}
                        onClick={() => callRoomStore.spotlightStore.toggleScreenShare()}
                        t={t}
                    />
                )}
            </Observer>

            {/* PIP Button */}
            <Observer>
                {() => (
                    <MeetingAction
                        icon={PictureInPicture}
                        label={callRoomStore.miniPlayerStore.isInPipMode ? t("meeting_control_mini_player_exit_tooltip") : t("meeting_control_mini_player_enter_tooltip")}
                        onClick={() => callRoomStore.miniPlayerStore.togglePip()}
                        isLoading={callRoomStore.miniPlayerStore.togglePipState.isLoading}
                    />
                )}
            </Observer>

            {/* Settings Button */}
            <Observer>
                {() => (
                    <SettingsToggleButton
                        isActive={callRoomStore.openedPanel === OpenedCallPanel.SETTINGS}
                        t={t}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)}
                    />
                )}
            </Observer>

            {/* Participants Button */}
            <Observer>
                {() => (
                    <ParticipantsToggleButton
                        isActive={callRoomStore.openedPanel === OpenedCallPanel.PARTICIPANTS}
                        t={t}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.PARTICIPANTS)}
                    />
                )}
            </Observer>

            {/* Leave Button */}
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
        </div>
    );
}
