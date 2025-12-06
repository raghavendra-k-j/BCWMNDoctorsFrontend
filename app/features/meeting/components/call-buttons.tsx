import type { TFunction } from "i18next";
import { Video, VideoOff, Mic, MicOff, Settings, ScreenShare, ScreenShareOff } from "lucide-react";
import { MeetingAction } from "./action-button";
import type { DataState } from "@/ui/utils/data-state";
import { Users } from "lucide-react";

//#region Camera Toggle Button
export function VideoToggleButton({
    actionState,
    onClick,
    isOn,
    permissionState,
    t
}: {
    actionState: DataState<void>;
    isOn: boolean;
    onClick: () => void;
    permissionState: PermissionState;
    t: TFunction;
}) {
    let Icon: React.ComponentType<{ className?: string }>;
    let iconTooltip: string;
    let variant: "default" | "destructive";

    if (permissionState === "denied") {
        Icon = VideoOff;
        iconTooltip = t("meeting_control_camera_permission_denied_tooltip");
        variant = "destructive";
    } else if (permissionState === "prompt") {
        Icon = VideoOff;
        iconTooltip = t("meeting_control_camera_start_tooltip");
        variant = "destructive";
    } else {
        Icon = isOn ? Video : VideoOff;
        iconTooltip = isOn
            ? t("meeting_control_camera_stop_tooltip")
            : t("meeting_control_camera_start_tooltip");
        variant = isOn ? "default" : "destructive";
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



//#region Mic Toggle Button
export function MicToggleButton({
    actionState,
    onClick,
    isOn,
    permissionState,
    t,
    isSpeaking = false
}: {
    actionState: DataState<void>;
    isOn: boolean;
    onClick: () => void;
    permissionState: PermissionState;
    t: TFunction;
    isSpeaking?: boolean;
}) {
    let Icon: React.ComponentType<{ className?: string }>;
    let iconTooltip: string;
    let variant: "default" | "destructive";

    if (permissionState === "denied") {
        Icon = MicOff;
        iconTooltip = t("meeting_control_mic_permission_denied_tooltip");
        variant = "destructive";
    } else if (permissionState === "prompt") {
        Icon = MicOff;
        iconTooltip = t("meeting_control_mic_unmute_tooltip");
        variant = "destructive";
    } else {
        Icon = isOn ? Mic : MicOff;
        iconTooltip = isOn
            ? t("meeting_control_mic_mute_tooltip")
            : t("meeting_control_mic_unmute_tooltip");
        variant = isOn ? "default" : "destructive";
    }

    // Show pulse animation when mic is on and user is speaking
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
            label={t("meeting_control_settings_tooltip")}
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
            label={t("meeting_control_participants_tooltip")}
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
        ? t("meeting_control_screen_share_stop_tooltip")
        : t("meeting_control_screen_share_start_tooltip");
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