import { MessageCircle, Phone, PictureInPicture } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { MicToggleButton, ScreenShareToggleButton, SettingsToggleButton, VideoToggleButton, ParticipantsToggleButton } from "../components/call-buttons";
import { useMeetingStore } from "../context";
import { MediaDeviceState, MeetingViewMode } from "../models";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";
import { isDocumentPiPSupported } from "../../../ui/utils/document-pip";
import { isScreenSharingSupported } from "../../../ui/utils/screen-share";

export function CallRoomFooter({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const t = callRoomStore.t;
    const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;

    return (
        <div className="flex justify-center items-center gap-1.5 @sm:gap-2 p-2 @sm:p-3 @md:p-4 shrink-0 call-room-footer">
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
            {isScreenSharingSupported() && (<Observer>
                {() => (
                    <ScreenShareToggleButton
                        actionState={callRoomStore.spotlightStore.toggleScreenShareState}
                        isSharing={callRoomStore.spotlightStore.isLocalUserSharingScreen}
                        onClick={() => callRoomStore.spotlightStore.toggleScreenShare()}
                        t={t}
                    />
                )}
            </Observer>)}

            {/* Picture-in-Picture Button - hidden in IN_APP mode */}
            {!isInAppMode && isDocumentPiPSupported() && (<Observer>
                {() => (
                    <MeetingAction
                        icon={PictureInPicture}
                        label={callRoomStore.miniPlayerStore.isInPipMode ? t("meeting_control_mini_player_exit_tooltip") : t("meeting_control_mini_player_enter_tooltip")}
                        onClick={() => callRoomStore.miniPlayerStore.togglePip()}
                        isLoading={callRoomStore.miniPlayerStore.togglePipState.isLoading}
                    />
                )}
            </Observer>)}


            {/* Chat Button */}
            <MeetingAction
                icon={MessageCircle}
                label={t("meeting_control_chat_tooltip")}
                onClick={() => callRoomStore.togglePanel(OpenedCallPanel.CHAT)}
            />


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
        </div >
    );
}
