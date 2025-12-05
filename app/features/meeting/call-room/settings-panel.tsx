import { cn } from "@/ui/utils/cn";
import { Camera, Mic, Speaker } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { meetingNamespace } from "@/i18n/namespaces";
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
    const { t } = useTranslation(meetingNamespace);
    const meetingZone = useMeetingZone();
    const callRoomStore = useCallRoomStore();

    return (
        <CallRoomPanel>
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("settings_panel_title")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)}
                />
            </CallRoomPanelHeader>

            <CallRoomScrollableContent className="space-y-3">
                {/* Camera - First */}
                <DeviceSection
                    icon={Camera}
                    title={t("settings_camera_title")}
                >
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                devices={meetingZone.cameras}
                                selectedDeviceId={meetingZone._selectedCameraId}
                                onDeviceChange={(deviceId) => meetingZone.setSelectedCamera(deviceId)}
                                emptyMessage={t("settings_camera_empty")}
                            />
                        )}
                    </Observer>
                </DeviceSection>

                {/* Microphone - Second */}
                <DeviceSection
                    icon={Mic}
                    title={t("settings_microphone_title")}
                >
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                devices={meetingZone.microphones}
                                selectedDeviceId={meetingZone._selectedMicrophoneId}
                                onDeviceChange={(deviceId) => meetingZone.setSelectedMicrophone(deviceId)}
                                emptyMessage={t("settings_microphone_empty")}
                            />
                        )}
                    </Observer>
                </DeviceSection>

                {/* Speaker - Third */}
                <DeviceSection
                    icon={Speaker}
                    title={t("settings_speaker_title")}
                >
                    <Observer>
                        {() => (
                            <MeetingRadioGroup
                                devices={meetingZone.speakers}
                                selectedDeviceId={meetingZone._selectedSpeakerId}
                                onDeviceChange={(deviceId) => meetingZone.setSelectedSpeaker(deviceId)}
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
    icon: Icon,
    title,
    children
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className={cn(
            "rounded-[var(--call-room-radius-md)]",
            "bg-[var(--call-room-elevated)]",
            "overflow-hidden"
        )}>
            {/* Title row */}
            <div className="flex items-center gap-2.5 px-3 py-2.5">
                <Icon className="size-4 text-[var(--call-room-text-secondary)]" />
                <span className="text-[13px] font-medium text-[var(--call-room-text-primary)]">
                    {title}
                </span>
            </div>
            {/* Options */}
            {children}
        </div>
    );
}