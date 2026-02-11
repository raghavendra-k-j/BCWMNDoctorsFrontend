import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { AlertCircle, Square, Volume2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { MeetingButton } from "../components/button";
import { MeetingSelect } from "../components/select";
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
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("settings.title")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)}
                />
            </CallRoomPanelHeader>

            <CallRoomPanelBody className="flex flex-col gap-5 p-4">

                {/* Camera Settings */}
                <Observer>
                    {() => (
                        <DeviceSection
                            title={t("settings.camera.label")}
                            permissionState={meetingZone.cameraPermissionState}
                            onPermissionBadgeClick={() => meetingZone.setShowPermissionModel("camera_denied")}
                            t={t}
                        >
                            <MeetingSelect
                                value={meetingZone.selectedCameraId}
                                onValueChange={(deviceId: string) => meetingZone.setSelectedCamera(deviceId)}
                                options={meetingZone.cameras.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || t("settings.deviceLabel", { id: d.deviceId.slice(0, 8) })
                                }))}
                                placeholder={t("settings.camera.empty")}
                                disabled={!meetingZone.isCameraPermissionGranted}
                                disabledMessage={t("settings.permissionRequired")}
                            />
                        </DeviceSection>
                    )}
                </Observer>

                {/* Microphone Settings */}
                <Observer>
                    {() => (
                        <DeviceSection
                            title={t("settings.microphone.label")}
                            permissionState={meetingZone.microphonePermissionState}
                            onPermissionBadgeClick={() => meetingZone.setShowPermissionModel("microphone_denied")}
                            t={t}
                        >
                            <MeetingSelect
                                value={meetingZone.selectedMicrophoneId}
                                onValueChange={(deviceId: string) => meetingZone.setSelectedMicrophone(deviceId)}
                                options={meetingZone.microphones.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || t("settings.deviceLabel", { id: d.deviceId.slice(0, 8) })
                                }))}
                                placeholder={t("settings.microphone.empty")}
                                disabled={!meetingZone.isMicrophonePermissionGranted}
                                disabledMessage={t("settings.permissionRequired")}
                            />
                        </DeviceSection>
                    )}
                </Observer>

                {/* Speaker Settings */}
                <Observer>
                    {() => (
                        <DeviceSection
                            title={t("settings.speaker.label")}
                            titleTrailing={
                                <Observer>
                                    {() => (
                                        <MeetingButton
                                            variant={meetingZone.isTestingSpeaker ? "destructive" : "ghost"}
                                            size="sm"
                                            className="h-7 text-xs px-2.5 gap-1.5"
                                            onClick={() => meetingZone.testSpeaker()}
                                        >
                                            {meetingZone.isTestingSpeaker ? (
                                                <Square className="size-3 fill-current" />
                                            ) : (
                                                <Volume2 className="size-3.5" />
                                            )}
                                            {meetingZone.isTestingSpeaker 
                                                ? t("settings.speaker.stop") 
                                                : t("settings.speaker.test")}
                                        </MeetingButton>
                                    )}
                                </Observer>
                            }
                            t={t}
                        >
                            <MeetingSelect
                                value={meetingZone.selectedSpeakerId}
                                onValueChange={(deviceId: string) => meetingZone.setSelectedSpeaker(deviceId)}
                                options={meetingZone.speakers.map(d => ({
                                    value: d.deviceId,
                                    label: d.label || t("settings.deviceLabel", { id: d.deviceId.slice(0, 8) })
                                }))}
                                placeholder={t("settings.speaker.empty")}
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
        return null;
    }

    if (state === "denied") {
        return (
            <button
                type="button"
                onClick={onClick}
                className={cn(
                    `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium
                    bg-(--meeting-action-btn-destructive-soft-bg) text-(--meeting-action-btn-destructive-soft-text)
                    hover:bg-(--meeting-action-btn-destructive-soft-bg-hover) transition-colors cursor-pointer outline-none`
                )}
            >
                <AlertCircle className="size-3" />
                {t("settings.permissionDenied")}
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
                        <span className="text-(--meeting-panel-text-secondary)">
                            {icon}
                        </span>
                    )}
                    <span className="text-sm font-medium text-(--meeting-panel-text-default)">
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