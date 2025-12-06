import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { AlertCircle, Camera, Mic, Square, Volume2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { MeetingButton } from "../components/button";
import { CallRoomSelect } from "../components/call-room-select";
import { useMeetingZone } from "../zone-store";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelBody,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
} from "./panel";
import { useCallRoomStore } from "./store";

/**
 * SettingsPanel allows users to configure their media devices (Camera, Microphone, Speaker).
 *
 * Features:
 * - Device selection dropdowns with permission status indicators
 * - Permission request triggers for denied devices
 * - Speaker test functionality
 * - Visual feedback for current device selection
 */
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
            <CallRoomPanelBody className="flex flex-col gap-5 p-4">

                {/* Camera Settings */}
                <Observer>
                    {() => (
                        <DeviceSection
                            icon={<Camera className="size-4" />}
                            title={t("settings_camera_title")}
                            permissionState={meetingZone.cameraPermissionState}
                            onPermissionBadgeClick={() => meetingZone.showPermissionModal("camera_denied")}
                            t={t}
                        >
                            <CallRoomSelect
                                value={meetingZone._selectedCameraId}
                                onValueChange={(deviceId) => meetingZone.setSelectedCamera(deviceId)}
                                options={meetingZone.cameras.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || `Device (${d.deviceId.slice(0, 8)}...)`
                                }))}
                                placeholder={t("settings_camera_empty")}
                                disabled={!meetingZone.isCameraPermissionGranted}
                                disabledMessage={t("permission_required")}
                            />
                        </DeviceSection>
                    )}
                </Observer>

                {/* Microphone */}
                <Observer>
                    {() => (
                        <DeviceSection
                            icon={<Mic className="size-4" />}
                            title={t("settings_microphone_title")}
                            permissionState={meetingZone.microphonePermissionState}
                            onPermissionBadgeClick={() => meetingZone.showPermissionModal("microphone_denied")}
                            t={t}
                        >
                            <CallRoomSelect
                                value={meetingZone._selectedMicrophoneId}
                                onValueChange={(deviceId) => meetingZone.setSelectedMicrophone(deviceId)}
                                options={meetingZone.microphones.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || `Device (${d.deviceId.slice(0, 8)}...)`
                                }))}
                                placeholder={t("settings_microphone_empty")}
                                disabled={!meetingZone.isMicrophonePermissionGranted}
                                disabledMessage={t("permission_required")}
                            />
                        </DeviceSection>
                    )}
                </Observer>

                {/* Speaker */}
                <Observer>
                    {() => (
                        <DeviceSection
                            icon={<Volume2 className="size-4" />}
                            title={t("settings_speaker_title")}
                            titleTrailing={
                                <Observer>
                                    {() => (
                                        <MeetingButton
                                            variant={meetingZone.isTestingSpeaker ? "destructive" : "panel-secondary"}
                                            size="sm"
                                            className="h-7 text-xs px-2.5 gap-1.5"
                                            onClick={() => meetingZone.testSpeaker()}
                                        >
                                            {meetingZone.isTestingSpeaker ? (
                                                <Square className="size-3 fill-current" />
                                            ) : (
                                                <Volume2 className="size-3.5" />
                                            )}
                                            {meetingZone.isTestingSpeaker ? t("action_stop") : t("test_speaker_btn")}
                                        </MeetingButton>
                                    )}
                                </Observer>
                            }
                            t={t}
                        >
                            <CallRoomSelect
                                value={meetingZone._selectedSpeakerId}
                                onValueChange={(deviceId) => meetingZone.setSelectedSpeaker(deviceId)}
                                options={meetingZone.speakers.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || `Device (${d.deviceId.slice(0, 8)}...)`
                                }))}
                                placeholder={t("settings_speaker_empty")}
                            />
                        </DeviceSection>
                    )}
                </Observer>
            </CallRoomPanelBody>
        </CallRoomPanel>
    );
}

function PermissionBadge({
    state,
    t,
    onClick
}: {
    state: PermissionState | null;
    t: TFunction;
    onClick?: () => void;
}) {
    if (!state) return null;

    if (state === "granted") {
        return null; // Don't show badge if granted
    }

    if (state === "denied") {
        return (
            <button
                type="button"
                onClick={onClick}
                className={cn(
                    `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium
                    bg-red-500/15 text-red-400
                    hover:bg-red-500/25 transition-colors cursor-pointer outline-none`
                )}
            >
                <AlertCircle className="size-3" />
                {t("permission_denied")}
            </button>
        );
    }

    return null;
}

function DeviceSection({
    icon,
    title,
    titleTrailing,
    permissionState,
    onPermissionBadgeClick,
    children,
    t
}: {
    icon?: ReactNode;
    title: string;
    titleTrailing?: ReactNode;
    permissionState?: PermissionState | null;
    onPermissionBadgeClick?: () => void;
    children: ReactNode;
    t: TFunction;
}) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {icon && (
                        <span className="text-(--call-room-panel-text-secondary)">
                            {icon}
                        </span>
                    )}
                    <span className="text-sm font-medium text-(--call-room-panel-text-default)">
                        {title}
                    </span>
                    {permissionState && (
                        <PermissionBadge
                            state={permissionState}
                            t={t}
                            onClick={onPermissionBadgeClick}
                        />
                    )}
                </div>
                {titleTrailing}
            </div>
            {children}
        </div>
    );
}