import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import {
    Camera,
    Check,
    Download,
    Mic,
    Play,
    Square,
    Upload,
    Volume2,
    Wifi,
    X,
    Clock,
    type LucideIcon
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingButton } from "../components/button";
import { CallRoomSelect } from "../components/call-room-select";
import { getSpeedTestCache } from "../core/local-prefs";
import { useMeetingZone } from "../zone-store";
import { TestStatus } from "./models";
import { usePreCallStore } from "./store";

/**
 * DeviceStatusPanel - Compact list tile layout for device status
 * Fully responsive design matching appointment details view
 */
export function DeviceStatusPanel({ className }: { className?: string }) {
    const preCallStore = usePreCallStore();
    const meetingZone = useMeetingZone();
    const { t } = preCallStore;

    return (
        <div className={cn(
            "flex flex-col rounded-2xl overflow-hidden",
            "bg-[var(--call-room-surface)] border border-[var(--call-room-surface-border)]",
            "shadow-[var(--call-room-shadow-md)]",
            className
        )}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--call-room-surface-border)]">
                <h2 className="text-base font-bold text-[var(--call-room-text-default)]">
                    {t("device_setup_title")}
                </h2>
            </div>

            {/* Device List */}
            <div className="p-3 flex flex-col gap-2 overflow-y-auto flex-1">

                {/* Camera Permission */}
                <Observer>
                    {() => (
                        <DeviceTile
                            icon={Camera}
                            label={t("camera")}
                            status={preCallStore.cameraPermission}
                            statusLabel={getPermissionLabel(preCallStore.cameraPermission, t)}
                            isChecking={preCallStore.permissionStatus === TestStatus.RUNNING}
                        />
                    )}
                </Observer>

                {/* Microphone Permission */}
                <Observer>
                    {() => (
                        <DeviceTile
                            icon={Mic}
                            label={t("microphone")}
                            status={preCallStore.micPermission}
                            statusLabel={getPermissionLabel(preCallStore.micPermission, t)}
                            isChecking={preCallStore.permissionStatus === TestStatus.RUNNING}
                        />
                    )}
                </Observer>

                {/* Speaker Test */}
                <Observer>
                    {() => {
                        const isSuccess = preCallStore.speakerTestStatus === TestStatus.SUCCESS;
                        return (
                            <div className={cn(
                                "rounded-xl transition-colors",
                                "bg-[var(--call-room-panel-surface-bg)]"
                            )}>
                                {/* Speaker Header Row */}
                                <div className="flex items-center gap-3 p-3">
                                    <div className={cn(
                                        "flex items-center justify-center size-9 rounded-lg shrink-0",
                                        isSuccess ? "bg-green-500/10" : "bg-[var(--call-room-panel-bg)]"
                                    )}>
                                        <Volume2 className={cn(
                                            "size-4",
                                            isSuccess ? "text-green-400" : "text-[var(--call-room-panel-text-secondary)]"
                                        )} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-sm font-medium text-[var(--call-room-panel-text-default)]">
                                            {t("settings_speaker_title")}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {isSuccess && <Check className="size-4 text-green-400" />}
                                        <MeetingButton
                                            size="sm"
                                            variant={preCallStore.isPlayingSound ? "destructive" : "panel-secondary"}
                                            onClick={() => preCallStore.playSpeakerTest()}
                                            className="h-7 text-xs px-2.5 gap-1"
                                        >
                                            {preCallStore.isPlayingSound ? (
                                                <>
                                                    <Square className="size-2.5 fill-current" />
                                                    {t("action_stop")}
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="size-2.5" />
                                                    {t("test_speaker_btn")}
                                                </>
                                            )}
                                        </MeetingButton>
                                    </div>
                                </div>
                                {/* Speaker Select */}
                                <div className="px-3 pb-3">
                                    <CallRoomSelect
                                        value={meetingZone._selectedSpeakerId}
                                        onValueChange={(deviceId) => meetingZone.setSelectedSpeaker(deviceId)}
                                        options={meetingZone.speakers.map(d => ({
                                            value: d.deviceId,
                                            label: d.label || `Device (${d.deviceId.slice(0, 8)}...)`
                                        }))}
                                        placeholder={t("settings_speaker_empty")}
                                    />
                                </div>
                            </div>
                        );
                    }}
                </Observer>

                {/* Internet Speed Test */}
                <Observer>
                    {() => {
                        const isRunning = preCallStore.speedTestStatus === TestStatus.RUNNING;
                        const isSuccess = preCallStore.speedTestStatus === TestStatus.SUCCESS;
                        const isWarning = preCallStore.speedTestStatus === TestStatus.WARNING;
                        const isFailed = preCallStore.speedTestStatus === TestStatus.FAILURE;
                        const hasResults = preCallStore.downloadSpeed > 0;

                        // Get last tested time from cache
                        const cache = getSpeedTestCache();
                        const lastTestedLabel = cache && !isRunning ? formatTimeAgo(cache.timestamp, t) : null;

                        return (
                            <div className="rounded-xl bg-[var(--call-room-panel-surface-bg)]">
                                {/* Speed Test Header Row */}
                                <div className="flex items-center gap-3 p-3">
                                    <div className={cn(
                                        "flex items-center justify-center size-9 rounded-lg shrink-0",
                                        isRunning ? "bg-[var(--color-primary-500)]/10"
                                            : isSuccess ? "bg-green-500/10"
                                                : isWarning ? "bg-yellow-500/10"
                                                    : isFailed ? "bg-red-500/10"
                                                        : "bg-[var(--call-room-panel-bg)]"
                                    )}>
                                        <Wifi className={cn(
                                            "size-4",
                                            isRunning ? "text-[var(--color-primary-400)] animate-pulse"
                                                : isSuccess ? "text-green-400"
                                                    : isWarning ? "text-yellow-400"
                                                        : isFailed ? "text-red-400"
                                                            : "text-[var(--call-room-panel-text-secondary)]"
                                        )} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-sm font-medium text-[var(--call-room-panel-text-default)]">
                                            {t("connection_speed_title")}
                                        </span>
                                        {isRunning && (
                                            <div className="text-xs text-[var(--call-room-panel-text-secondary)]">
                                                {preCallStore.speedTestType === 'download' ? t("testing_download") : t("testing_upload")}
                                            </div>
                                        )}
                                        {lastTestedLabel && !isRunning && (
                                            <div className="flex items-center gap-1 text-xs text-[var(--call-room-panel-text-secondary)]">
                                                <Clock className="size-3" />
                                                {lastTestedLabel}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {(isSuccess || isWarning) && !isRunning && (
                                            <Check className={cn(
                                                "size-4",
                                                isSuccess ? "text-green-400" : "text-yellow-400"
                                            )} />
                                        )}
                                        {isFailed && !isRunning && (
                                            <X className="size-4 text-red-400" />
                                        )}
                                        <MeetingButton
                                            size="sm"
                                            variant={isRunning ? "destructive" : "panel-secondary"}
                                            onClick={() => {
                                                if (isRunning) {
                                                    preCallStore.abortSpeedTest();
                                                } else {
                                                    preCallStore.runSpeedTest(true);
                                                }
                                            }}
                                            className="h-7 text-xs px-2.5"
                                        >
                                            {isRunning ? t("action_stop") : t("test_again")}
                                        </MeetingButton>
                                    </div>
                                </div>

                                {/* Speed Results */}
                                {(hasResults || isRunning) && (
                                    <div className="flex items-center gap-4 px-3 pb-3 pt-0">
                                        <SpeedItem
                                            icon={Download}
                                            label={t("download")}
                                            value={preCallStore.downloadSpeed}
                                            isActive={preCallStore.speedTestType === 'download'}
                                        />
                                        <SpeedItem
                                            icon={Upload}
                                            label={t("upload")}
                                            value={preCallStore.uploadSpeed}
                                            isActive={preCallStore.speedTestType === 'upload'}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    }}
                </Observer>
            </div>

            {/* Footer Actions */}
            <div className="p-3 border-t border-[var(--call-room-surface-border)]">
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-2">
                            {preCallStore.isAutoTestRunning && (
                                <MeetingButton
                                    variant="outline"
                                    size="default"
                                    onClick={() => preCallStore.stopAutoTest()}
                                    className="w-full"
                                >
                                    {t("skip_tests_btn")}
                                </MeetingButton>
                            )}
                            <MeetingButton
                                size="lg"
                                onClick={() => preCallStore.joinMeeting()}
                                loading={preCallStore.prepareJoinState.isLoading}
                                disabled={!preCallStore.canJoinMeeting && !preCallStore.isAutoTestAborted}
                                className="w-full"
                            >
                                {t("join_now_btn")}
                            </MeetingButton>
                        </div>
                    )}
                </Observer>
            </div>
        </div>
    );
}

//#region Helpers

function getPermissionLabel(permission: PermissionState, t: TFunction): string {
    switch (permission) {
        case 'granted':
            return t("allowed");
        case 'denied':
            return t("blocked");
        default:
            return t("checking");
    }
}

function formatTimeAgo(timestamp: number, t: TFunction): string {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) {
        return t("just_now");
    } else if (minutes < 60) {
        return t("minutes_ago", { count: minutes });
    } else if (hours < 24) {
        return t("hours_ago", { count: hours });
    } else {
        return t("days_ago", { count: days });
    }
}

//#endregion

//#region Sub-Components

function DeviceTile({
    icon: Icon,
    label,
    status,
    statusLabel,
    isChecking
}: {
    icon: LucideIcon;
    label: string;
    status: PermissionState;
    statusLabel: string;
    isChecking: boolean;
}) {
    const isGranted = status === 'granted';
    const isDenied = status === 'denied';

    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--call-room-panel-surface-bg)]">
            <div className={cn(
                "flex items-center justify-center size-9 rounded-lg shrink-0",
                isChecking
                    ? "bg-[var(--call-room-panel-bg)]"
                    : isGranted
                        ? "bg-green-500/10"
                        : isDenied
                            ? "bg-red-500/10"
                            : "bg-[var(--call-room-panel-bg)]"
            )}>
                <Icon className={cn(
                    "size-4",
                    isChecking
                        ? "text-[var(--call-room-panel-text-secondary)]"
                        : isGranted
                            ? "text-green-400"
                            : isDenied
                                ? "text-red-400"
                                : "text-[var(--call-room-panel-text-secondary)]"
                )} />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span className="text-sm font-medium text-[var(--call-room-panel-text-default)]">
                    {label}
                </span>
                <span className={cn(
                    "text-xs",
                    isChecking
                        ? "text-[var(--call-room-panel-text-secondary)]"
                        : isGranted
                            ? "text-green-400"
                            : isDenied
                                ? "text-red-400"
                                : "text-[var(--call-room-panel-text-secondary)]"
                )}>
                    {statusLabel}
                </span>
            </div>
            {!isChecking && (
                isGranted
                    ? <Check className="size-4 text-green-400 shrink-0" />
                    : isDenied
                        ? <X className="size-4 text-red-400 shrink-0" />
                        : null
            )}
        </div>
    );
}

function SpeedItem({
    icon: Icon,
    label,
    value,
    isActive
}: {
    icon: LucideIcon;
    label: string;
    value: number;
    isActive: boolean;
}) {
    return (
        <div className="flex items-center gap-1.5">
            <Icon className={cn(
                "size-3.5",
                isActive ? "text-[var(--color-primary-400)]" : "text-[var(--call-room-panel-text-secondary)]"
            )} />
            <span className={cn(
                "text-xs font-mono font-medium",
                isActive
                    ? "text-[var(--color-primary-400)]"
                    : value > 0
                        ? "text-[var(--call-room-panel-text-default)]"
                        : "text-[var(--call-room-panel-text-secondary)]"
            )}>
                {value.toFixed(1)}
            </span>
            <span className="text-[10px] text-[var(--call-room-panel-text-secondary)]">
                Mbps
            </span>
        </div>
    );
}

//#endregion
