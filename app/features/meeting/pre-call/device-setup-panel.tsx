import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import {
    AlertTriangle,
    Camera,
    CameraOff,
    CheckCircle2,
    ExternalLink,
    Mic,
    MicOff,
    Play,
    Square,
    Volume2,
    type LucideIcon
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingButton } from "../components/button";
import { useMeetingZone } from "../zone-store";
import {
    JoinMeetingButton,
    SufaceContainerTileIcon,
    SurfaceContainerTile,
    SurfacePanel,
    SurfacePanelHeader,
    SurfacePanelTile,
    SurfaceTileContent,
    SurfaceTileLabel
} from "./shared-components";
import { usePreCallStore } from "./store";

export function DeviceSetupPanel({ className }: { className?: string }) {
    const preCallStore = usePreCallStore();
    const meetingZone = useMeetingZone();
    const { t } = preCallStore;

    return (
        <SurfacePanel className={cn("flex flex-col", className)}>
            <SurfacePanelHeader>
                <SurfacePanelTile>
                    {t("device_setup_panel_title")}
                </SurfacePanelTile>
            </SurfacePanelHeader>

            <div className="p-4 flex flex-col gap-3 overflow-y-auto flex-1">
                <Observer>
                    {() => (
                        <PermissionTile
                            icon={Camera}
                            permissionState={meetingZone.cameraPermissionState}
                            t={t}
                            deviceType="camera"
                            isDeviceOn={preCallStore.deviceSetupStore.isVideoOn}
                            isToggling={preCallStore.deviceSetupStore.videoToggleState.isLoading}
                            onAllowClick={() => meetingZone.requestCameraPermission()}
                            onFixClick={() => meetingZone.redirectToBrowserSettingsHelp()}
                            onToggleClick={() => preCallStore.deviceSetupStore.toggleVideo()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <PermissionTile
                            icon={Mic}
                            permissionState={meetingZone.microphonePermissionState}
                            t={t}
                            deviceType="microphone"
                            isDeviceOn={preCallStore.deviceSetupStore.isMicOn}
                            isToggling={preCallStore.deviceSetupStore.micToggleState.isLoading}
                            onAllowClick={() => meetingZone.requestMicrophonePermission()}
                            onFixClick={() => meetingZone.redirectToBrowserSettingsHelp()}
                            onToggleClick={() => preCallStore.deviceSetupStore.toggleMic()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <SpeakerTestTile
                            t={t}
                            isTesting={meetingZone.isTestingSpeaker}
                            onTestClick={() => meetingZone.testSpeaker()}
                        />
                    )}
                </Observer>
            </div>

            <div className="p-4 border-t border-(--meeting-border-default) hidden lg:block">
                <Observer>
                    {() => (
                        <JoinMeetingButton
                            label={t("join_now_btn")}
                            onClick={() => preCallStore.joinMeeting()}
                            loading={preCallStore.prepareJoinState.isLoading}
                            className="w-full"
                        />
                    )}
                </Observer>
            </div>
        </SurfacePanel>
    );
}

//#region Helpers

interface PermissionContent {
    label: string;
    description: string;
    errorMessage?: string;
}

function getPermissionContent(
    deviceType: "camera" | "microphone",
    permission: PermissionState,
    isDeviceOn: boolean,
    t: TFunction
): PermissionContent {
    const deviceLabel = t(`${deviceType}_label`);

    switch (permission) {
        case 'granted':
            return {
                label: deviceLabel,
                description: isDeviceOn 
                    ? t("device_on_desc", { device: deviceLabel })
                    : t("device_off_desc", { device: deviceLabel }),
            };
        case 'denied':
            return {
                label: deviceLabel,
                description: t("permission_denied_desc"),
                errorMessage: t("permission_denied_help", { device: deviceLabel.toLowerCase() }),
            };
        case 'prompt':
        default:
            return {
                label: deviceLabel,
                description: t("permission_prompt_desc", { device: deviceLabel.toLowerCase() }),
            };
    }
}

//#endregion

//#region Sub-Components

function PermissionTile({
    icon,
    permissionState,
    deviceType,
    t,
    isDeviceOn,
    isToggling,
    onAllowClick,
    onFixClick,
    onToggleClick
}: {
    icon: LucideIcon;
    permissionState: PermissionState;
    deviceType: "camera" | "microphone";
    t: TFunction;
    isDeviceOn: boolean;
    isToggling: boolean;
    onAllowClick: () => void;
    onFixClick: () => void;
    onToggleClick: () => void;
}) {
    const isGranted = permissionState === 'granted';
    const isDenied = permissionState === 'denied';
    const isPrompt = permissionState === 'prompt';
    const content = getPermissionContent(deviceType, permissionState, isDeviceOn, t);

    const renderButton = () => {
        if (isGranted) {
            return (
                <MeetingButton
                    size="sm"
                    variant="secondary"
                    onClick={onToggleClick}
                    loading={isToggling}
                    className="w-full sm:w-auto"
                >
                    {deviceType === "camera" ? (
                        isDeviceOn ? (
                            <>
                                <CameraOff className="size-4" />
                                {t("turn_off_btn")}
                            </>
                        ) : (
                            <>
                                <Camera className="size-4" />
                                {t("turn_on_btn")}
                            </>
                        )
                    ) : (
                        isDeviceOn ? (
                            <>
                                <MicOff className="size-4" />
                                {t("turn_off_btn")}
                            </>
                        ) : (
                            <>
                                <Mic className="size-4" />
                                {t("turn_on_btn")}
                            </>
                        )
                    )}
                </MeetingButton>
            );
        }
        if (isPrompt) {
            return (
                <MeetingButton
                    size="sm"
                    variant="secondary"
                    onClick={onAllowClick}
                    className="w-full sm:w-auto"
                >
                    {t("allow_access_btn")}
                </MeetingButton>
            );
        }
        if (isDenied) {
            return (
                <MeetingButton
                    size="sm"
                    variant="panel-secondary"
                    onClick={onFixClick}
                    className="w-full sm:w-auto"
                >
                    <ExternalLink className="size-3" />
                    {t("fix_in_settings_btn")}
                </MeetingButton>
            );
        }
        return null;
    };

    return (
        <SurfaceContainerTile>
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <SufaceContainerTileIcon
                    icon={icon}
                    iconBgClassName={deviceType === "camera" ? "bg-violet-500/20" : "bg-pink-500/20"}
                    iconTextClassName={deviceType === "camera" ? "text-violet-400" : "text-pink-400"}
                />

                <SurfaceTileContent className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <SurfaceTileLabel>{content.label}</SurfaceTileLabel>
                        {isGranted && <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />}
                        {isDenied && <AlertTriangle className="size-4 text-red-400 shrink-0" />}
                    </div>

                    <p className={cn(
                        "text-sm text-(--meeting-text-secondary)",
                        isDenied && "text-red-400/80"
                    )}>
                        {content.description}
                    </p>

                    {content.errorMessage && (
                        <p className="text-xs text-(--meeting-text-tertiary) mt-1">
                            {content.errorMessage}
                        </p>
                    )}
                </SurfaceTileContent>
            </div>

            {renderButton()}
        </SurfaceContainerTile>
    );
}

function SpeakerTestTile({
    t,
    isTesting,
    onTestClick
}: {
    t: TFunction;
    isTesting: boolean;
    onTestClick: () => void;
}) {
    return (
        <SurfaceContainerTile>
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <SufaceContainerTileIcon
                    icon={Volume2}
                    iconBgClassName="bg-blue-500/20"
                    iconTextClassName="text-blue-400"
                />

                <SurfaceTileContent className="flex-1 min-w-0">
                    <SurfaceTileLabel>{t("speaker_label")}</SurfaceTileLabel>
                    <p className="text-sm text-(--meeting-text-secondary)">
                        {t("speaker_idle_desc")}
                    </p>
                </SurfaceTileContent>
            </div>

            <MeetingButton
                size="sm"
                variant={isTesting ? "destructive" : "secondary"}
                onClick={onTestClick}
                className="w-full sm:w-auto"
            >
                {isTesting ? (
                    <>
                        <Square className="size-3" />
                        {t("stop_btn")}
                    </>
                ) : (
                    <>
                        <Play className="size-3" />
                        {t("test_speaker_btn")}
                    </>
                )}
            </MeetingButton>
        </SurfaceContainerTile>
    );
}

//#endregion
