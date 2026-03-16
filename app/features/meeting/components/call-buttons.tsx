import type { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { Mic, MicOff, ScreenShare, ScreenShareOff, Settings, SwitchCamera, Users, Video, VideoOff } from "lucide-react";
import { MeetingAction } from "./action-button";

//#region Video Toggle Button
export function VideoToggleButton({
    actionState,
    onClick,
    isOn,
    permissionState,
    t,
    offVariant = "destructive-soft"
}: {
    actionState: DataState<void>;
    isOn: boolean;
    onClick: () => void;
    permissionState: PermissionState;
    t: TFunction;
    offVariant?: "destructive" | "destructive-soft";
}) {
    let Icon: React.ComponentType<{ className?: string }>;
    let iconTooltip: string;
    let variant: "default" | "destructive" | "destructive-soft";

    if (permissionState === "denied") {
        Icon = VideoOff;
        iconTooltip = t("controls.camera.blocked");
        variant = offVariant;
    } else if (permissionState === "prompt") {
        Icon = VideoOff;
        iconTooltip = t("controls.camera.turnOn");
        variant = offVariant;
    } else {
        Icon = isOn ? Video : VideoOff;
        iconTooltip = isOn
            ? t("controls.camera.turnOff")
            : t("controls.camera.turnOn");
        variant = isOn ? "default" : offVariant;
    }
    return (
        <MeetingAction
            icon={Icon}
            label={iconTooltip}
            onClick={onClick}
            variant={variant}
            isLoading={actionState.isLoading}
        />
    );
}
//#endregion


//#region Mic Toggle Button
export function MicToggleButton({
    actionState,
    onClick,
    isOn,
    permissionState,
    t,
    isSpeaking = false,
    offVariant = "destructive-soft"
}: {
    actionState: DataState<void>;
    isOn: boolean;
    onClick: () => void;
    permissionState: PermissionState;
    t: TFunction;
    isSpeaking?: boolean;
    offVariant?: "destructive" | "destructive-soft";
}) {
    let Icon: React.ComponentType<{ className?: string }>;
    let iconTooltip: string;
    let variant: "default" | "destructive" | "destructive-soft";

    if (permissionState === "denied") {
        Icon = MicOff;
        iconTooltip = t("controls.microphone.blocked");
        variant = offVariant;
    } else if (permissionState === "prompt") {
        Icon = MicOff;
        iconTooltip = t("controls.microphone.unmute");
        variant = offVariant;
    } else {
        Icon = isOn ? Mic : MicOff;
        iconTooltip = isOn
            ? t("controls.microphone.mute")
            : t("controls.microphone.unmute");
        variant = isOn ? "default" : offVariant;
    }

    const showPulse = isOn && isSpeaking && permissionState === "granted";

    return (
        <MeetingAction
            icon={Icon}
            label={iconTooltip}
            onClick={onClick}
            variant={variant}
            isLoading={actionState.isLoading}
            className={showPulse ? "mic-speaking-pulse" : undefined}
        />
    );
}
//#endregion


//#region Settings Toggle Button
export function SettingsToggleButton({
    isActive,
    t,
    onClick
}: {
    isActive: boolean;
    t: TFunction;
    onClick: () => void;
}) {
    return (
        <MeetingAction
            icon={Settings}
            label={t("controls.settings.tooltip")}
            onClick={onClick}
            variant={isActive ? "default-active" : "default"}
        />
    );
}
//#endregion


//#region Participants Toggle Button
export function ParticipantsToggleButton({
    isActive,
    t,
    onClick
}: {
    isActive: boolean;
    t: TFunction;
    onClick: () => void;
}) {
    return (
        <MeetingAction
            icon={Users}
            label={t("controls.participants.tooltip")}
            onClick={onClick}
            variant={isActive ? "default-active" : "default"}
        />
    );
}
//#endregion


//#region Screen Share Toggle Button
export function ScreenShareToggleButton({
    actionState,
    isSharing,
    onClick,
    t
}: {
    actionState: DataState<void>;
    isSharing: boolean;
    onClick: () => void;
    t: TFunction;
}) {
    const Icon = isSharing ? ScreenShareOff : ScreenShare;
    const tooltip = isSharing
        ? t("controls.screenShare.stop")
        : t("controls.screenShare.start");
    const variant = isSharing ? "default-active" : "default";

    return (
        <MeetingAction
            icon={Icon}
            label={tooltip}
            onClick={onClick}
            variant={variant}
            isLoading={actionState.isLoading}
        />
    );
}
//#endregion


//#region Switch Camera Button
export function SwitchCameraButton({
    onClick,
    isFrontCamera,
    disabled,
    t
}: {
    onClick: () => void;
    isFrontCamera: boolean;
    disabled?: boolean;
    t: TFunction;
}) {
    const tooltip = isFrontCamera
        ? t("controls.camera.switchToBack")
        : t("controls.camera.switchToFront");

    return (
        <MeetingAction
            icon={SwitchCamera}
            label={tooltip}
            onClick={disabled ? undefined : onClick}
            variant="default"
            className={disabled ? "opacity-40 cursor-not-allowed pointer-events-none" : undefined}
        />
    );
}
//#endregion