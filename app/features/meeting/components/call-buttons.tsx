import type { TFunction } from "i18next";
import { Observer } from "mobx-react-lite";
import { Video, VideoOff, Mic, MicOff, Settings } from "lucide-react";
import { MeetingAction } from "./action-button";
import type { DataState } from "@/ui/utils/data-state";

//#region Camera Toggle Button
export function CameraToggleButton({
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
    return (
        <Observer>
            {() => {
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
            }}
        </Observer>
    );
}



//#region Mic Toggle Button
export function MicToggleButton({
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
    return (
        <Observer>
            {() => {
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

                return (
                    <MeetingAction
                        icon={Icon}
                        label={iconTooltip}
                        onClick={onClick}
                        variant={variant}
                        isLoading={actionState.isLoading}
                    />
                );
            }}
        </Observer>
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
        <Observer>
            {() => (
                <MeetingAction
                    icon={Settings}
                    label={t("meeting_control_settings_tooltip")}
                    onClick={onClick}
                    variant={isActive ? "default-active" : "default"}
                />
            )}
        </Observer>
    );
}
//#endregion