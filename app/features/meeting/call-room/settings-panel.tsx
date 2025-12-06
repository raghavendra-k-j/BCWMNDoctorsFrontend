import { cn } from "@/ui/utils/cn";
import { Volume2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingButton } from "../components/button";
import { MeetingRadioGroup } from "../components/meeting-radio-group";
import { useMeetingZone } from "../zone-store";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
    CallRoomScrollableContent
} from "./panel";
import { useCallRoomStore } from "./store";

export function SettingsPanel() {
    const meetingZone = useMeetingZone();
    const callRoomStore = useCallRoomStore();
    const t = callRoomStore.t;
    return (
        <CallRoomPanel>

            {/* Header */}
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("settings_panel_title")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)}
                />
            </CallRoomPanelHeader>

            {/* Settings Content */}
            <CallRoomScrollableContent className="space-y-3 p-6">

                {/* Camera Settings */}
                <DeviceSection title={t("settings_camera_title")}>
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                options={meetingZone.cameras}
                                selectedValue={meetingZone._selectedCameraId}
                                onChange={(deviceId) => meetingZone.setSelectedCamera(deviceId)}
                                labelGetter={(device) => device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
                                valueGetter={(device) => device.deviceId}
                                emptyMessage={t("settings_camera_empty")}
                            />
                        )}
                    </Observer>
                </DeviceSection>

                {/* Microphone */}
                <DeviceSection title={t("settings_microphone_title")}>
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                options={meetingZone.microphones}
                                selectedValue={meetingZone._selectedMicrophoneId}
                                onChange={(deviceId) => meetingZone.setSelectedMicrophone(deviceId)}
                                labelGetter={(device) => device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
                                valueGetter={(device) => device.deviceId}
                                emptyMessage={t("settings_microphone_empty")}
                            />
                        )}
                    </Observer>
                </DeviceSection>

                {/* Speaker */}
                <DeviceSection
                    title={t("settings_speaker_title")}
                    titleTrailing={<MeetingButton
                        size={"sm"}
                        onClick={() => meetingZone.testSpeaker()}>
                        < Volume2 />
                        {t("test_speaker_btn")}
                    </MeetingButton>}
                >
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                options={meetingZone.speakers}
                                selectedValue={meetingZone._selectedSpeakerId}
                                onChange={(deviceId) => meetingZone.setSelectedSpeaker(deviceId)}
                                labelGetter={(device) => device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
                                valueGetter={(device) => device.deviceId}
                                emptyMessage={t("settings_speaker_empty")}
                            />
                        )}
                    </Observer>
                </DeviceSection>
            </CallRoomScrollableContent>
        </CallRoomPanel>
    );
}

function DeviceSection({
    title,
    titleTrailing,
    children
}: {
    title: string;
    titleTrailing?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className={cn(
            "bg-(--call-room-panel-surface) border border-(--call-room-panel-border)",
            "rounded-(--call-room-panel-card-radius)",
            "overflow-hidden"
        )}>
            <div className="flex flex-row items-center justify-between px-4 py-3 text-sm font-semibold call-room-text-default border-b border-(--call-room-panel-border)">
                {title}
                {titleTrailing && (titleTrailing)}
            </div>
            {children}
        </div>
    );
}