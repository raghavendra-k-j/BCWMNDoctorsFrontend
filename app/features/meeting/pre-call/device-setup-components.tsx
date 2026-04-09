import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { SpeedTestPhase, NetworkAssessmentStatus, type SpeedTestProgress, type NetworkAssessment } from "./models";

// Environment flag to control showing test duration
const SHOW_SPEED_TEST_DURATION = import.meta.env.VITE_MEETING_SHOW_INTERNET_SPEED_TEST_DURATION === "true";
import {
    AlertTriangle,
    Camera,
    CameraOff,
    CheckCircle2,
    Download,
    ExternalLink,
    Loader2,
    Mic,
    MicOff,
    Play,
    RefreshCw,
    Square,
    Upload,
    Volume2,
    Wifi,
    XCircle,
    type LucideIcon
} from "lucide-react";
import type { ReactNode } from "react";
import { MeetingButton } from "../components/button";
import { AutoCheckStep } from "./models";
import { formatLastTestedTime } from "./utils";

// #region Helper Components
/**
 * A container component for individual device setup items.
 * Handles the responsive layout, switching from vertical stack to horizontal row on larger screens.
 */
export function DeviceTile({
    children,
    className
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn(
            "flex flex-col gap-3 px-3 py-3 rounded-xl",
            "bg-(--meeting-surface-secondary)",
            "@md:flex-row @md:items-center",
            className
        )}>
            {children}
        </div>
    );
}

/**
 * Displays a styled icon for a device within the setup tile.
 * Supports custom background and icon colors to distinguish between device types (camera, mic, etc.).
 */
export function DeviceTileIcon({
    icon: Icon,
    bgClassName,
    iconClassName
}: {
    icon: LucideIcon;
    bgClassName?: string;
    iconClassName?: string;
}) {
    return (
        <div className={cn(
            "flex items-center justify-center size-10 rounded-xl shrink-0",
            "bg-(--meeting-surface-tertiary)",
            bgClassName
        )}>
            <Icon className={cn("size-5 text-(--meeting-text-secondary)", iconClassName)} />
        </div>
    );
}

/**
 * Wrapper for the text content within a device tile.
 * Ensures proper spacing and truncation handling for inner elements.
 */
export function DeviceTileContent({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div className={cn("flex flex-col gap-0.5 min-w-0", className)}>
            {children}
        </div>
    );
}

/**
 * Renders the primary label for a device setting (e.g., "Camera", "Microphone").
 * Applied with semantic font weight and color for readability.
 */
export function DeviceTileLabel({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <span className={cn(
            "text-sm font-semibold text-(--meeting-text-default)",
            className
        )}>
            {children}
        </span>
    );
}

/**
 * Renders secondary descriptive text for a device setting.
 * Used for status messages like "Access granted" or error details.
 */
export function DeviceTileDescription({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <p className={cn(
            "text-sm text-(--meeting-text-secondary)",
            className
        )}>
            {children}
        </p>
    );
}

/**
 * Container for action buttons associated with a device tile.
 * Keeps actions aligned and separated from the main content.
 */
export function DeviceTileActions({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div className={cn("flex shrink-0", className)}>
            {children}
        </div>
    );
}
// #endregion

// #region Logic Components

interface PermissionContent {
    label: string;
    description: string;
    errorMessage?: string;
}

/**
 * Helper function to determine the appropriate UI labels and descriptions based on permission state.
 * Returns distinct text for 'granted', 'denied', and 'prompt' states.
 */
export function getPermissionContent(
    deviceType: "camera" | "microphone",
    permission: PermissionState,
    isDeviceOn: boolean,
    t: TFunction
): PermissionContent {
    const deviceLabel = t(`devices.${deviceType}.label`);

    switch (permission) {
        case 'granted':
            return {
                label: deviceLabel,
                description: isDeviceOn
                    ? t("devices.camera.onDesc", { device: deviceLabel })
                    : t("devices.camera.offDesc", { device: deviceLabel }),
            };
        case 'denied':
            return {
                label: deviceLabel,
                description: t("permissions.deniedDesc"),
                errorMessage: t("permissions.deniedHelp", { device: deviceLabel.toLowerCase() }),
            };
        case 'prompt':
        default:
            return {
                label: deviceLabel,
                description: t("permissions.promptDesc", { device: deviceLabel.toLowerCase() }),
            };
    }
}

/**
 * A comprehensive tile component for managing camera and microphone permissions and state.
 * Handles user interactions for requesting permission, fixing issues, and toggling the device.
 */
export function PermissionTile({
    icon,
    permissionState,
    deviceType,
    t,
    isDeviceOn,
    isToggling,
    isAutoChecking,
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
    isAutoChecking: boolean;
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
                    disabled={isAutoChecking}
                    className="w-full @md:w-auto"
                >
                    {deviceType === "camera" ? (
                        isDeviceOn ? (
                            <>
                                <CameraOff className="size-4" />
                                {t("deviceActions.turnOff")}
                            </>
                        ) : (
                            <>
                                <Camera className="size-4" />
                                {t("deviceActions.turnOn")}
                            </>
                        )
                    ) : (
                        isDeviceOn ? (
                            <>
                                <MicOff className="size-4" />
                                {t("deviceActions.turnOff")}
                            </>
                        ) : (
                            <>
                                <Mic className="size-4" />
                                {t("deviceActions.turnOn")}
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
                    disabled={isAutoChecking}
                    className="w-full @md:w-auto"
                >
                    {t("deviceActions.allowAccess")}
                </MeetingButton>
            );
        }
        if (isDenied) {
            return (
                <MeetingButton
                    size="sm"
                    variant="secondary"
                    onClick={onFixClick}
                    className="w-full @md:w-auto"
                >
                    <ExternalLink className="size-3" />
                    {t("deviceActions.fixInSettings")}
                </MeetingButton>
            );
        }
        return null;
    };

    return (
        <DeviceTile>
            {/* Content row: icon + text */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <DeviceTileIcon
                    icon={icon}
                    bgClassName={deviceType === "camera" ? "bg-violet-500/20" : "bg-pink-500/20"}
                    iconClassName={deviceType === "camera" ? "text-violet-400" : "text-pink-400"}
                />

                <DeviceTileContent className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <DeviceTileLabel>{content.label}</DeviceTileLabel>
                        {isGranted && <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />}
                        {isDenied && <AlertTriangle className="size-4 text-red-400 shrink-0" />}
                    </div>

                    <DeviceTileDescription className={isDenied ? "text-red-400/80" : undefined}>
                        {content.description}
                    </DeviceTileDescription>

                    {content.errorMessage && (
                        <p className="text-xs text-(--meeting-text-tertiary) mt-1">
                            {content.errorMessage}
                        </p>
                    )}
                </DeviceTileContent>
            </div>

            {/* Action button */}
            <DeviceTileActions>
                {renderButton()}
            </DeviceTileActions>
        </DeviceTile>
    );
}

/**
 * A dedicated tile for testing the audio output (speakers).
 * Provides controls to play a test sound and visualize the testing state.
 */
export function SpeakerTestTile({
    t,
    isTesting,
    isCompleted,
    isAutoChecking,
    autoCheckStep,
    onTestClick
}: {
    t: TFunction;
    isTesting: boolean;
    isCompleted: boolean;
    isAutoChecking: boolean;
    autoCheckStep: AutoCheckStep;
    onTestClick: () => void;
}) {
    const isCurrentStep = autoCheckStep === AutoCheckStep.TESTING_SPEAKER;

    return (
        <DeviceTile>
            {/* Content row: icon + text */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <DeviceTileIcon
                    icon={Volume2}
                    bgClassName="bg-blue-500/20"
                    iconClassName="text-blue-400"
                />

                <DeviceTileContent className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <DeviceTileLabel>{t("devices.speaker.label")}</DeviceTileLabel>
                        {isCompleted && !isTesting && <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />}
                        {isTesting && isCurrentStep && <Loader2 className="size-4 text-blue-400 shrink-0 animate-spin" />}
                    </div>
                    <DeviceTileDescription>
                        {isCompleted && !isTesting
                            ? t("devices.speaker.completedDesc")
                            : t("devices.speaker.idleDesc")
                        }
                    </DeviceTileDescription>
                </DeviceTileContent>
            </div>

            {/* Action button */}
            <DeviceTileActions>
                <MeetingButton
                    size="sm"
                    variant={isTesting ? "destructive" : "secondary"}
                    onClick={onTestClick}
                    disabled={isAutoChecking && !isCurrentStep}
                    className="w-full @md:w-auto"
                >
                    {isTesting ? (
                        <>
                            <Square className="size-3" />
                            {t("deviceActions.stop")}
                        </>
                    ) : (
                        <>
                            <Play className="size-3" />
                            {t("deviceActions.testSpeaker")}
                        </>
                    )}
                </MeetingButton>
            </DeviceTileActions>
        </DeviceTile>
    );
}

/**
 * A dedicated tile for running and displaying internet speed tests.
 * Shows progress, results (download/upload), and previous test timestamps.
 */
export function InternetSpeedTile({
    t,
    isTesting,
    assessment,
    lastResult,
    lastTestedTime,
    progress,
    hasError,
    isAutoChecking,
    autoCheckStep,
    onTestClick,
    onStopClick
}: {
    t: TFunction;
    isTesting: boolean;
    assessment: NetworkAssessment;
    lastResult: { downloadSpeedMbps: number; uploadSpeedMbps: number } | null;
    lastTestedTime: string | null;
    progress: SpeedTestProgress | null;
    hasError: boolean;
    isAutoChecking: boolean;
    autoCheckStep: AutoCheckStep;
    onTestClick: () => void;
    onStopClick: () => void;
}) {
    const isCurrentStep = autoCheckStep === AutoCheckStep.TESTING_INTERNET;
    const hasResult = lastResult !== null;

    const getDescription = () => {
        switch (assessment.status) {
            case NetworkAssessmentStatus.TESTING:
                // Show just the phase label, no percentages
                if (progress) {
                    return progress.phaseLabel;
                }
                return t("devices.internet.testingDesc");

            case NetworkAssessmentStatus.PASS:
                // For fresh tests with progress data showing completed phase
                if (progress && progress.phase === SpeedTestPhase.COMPLETED && progress.phaseLabel) {
                    // Store provides the appropriate label based on SHOW_SPEED_TEST_DURATION flag
                    return progress.phaseLabel;
                }
                // For cached results (no progress), combine with lastTestedTime
                if (lastTestedTime && !progress) {
                    return t("devices.internet.completedTimeAgoDesc", {
                        timeAgo: formatLastTestedTime(lastTestedTime)
                    });
                }
                // Fallback to idle description
                return t("devices.internet.idleDesc");

            case NetworkAssessmentStatus.WARN:
                return t("devices.internet.warnDesc");

            case NetworkAssessmentStatus.BLOCK:
                return t("devices.internet.blockDesc");

            case NetworkAssessmentStatus.ERROR:
                // Show specific error message if available, otherwise generic
                if (progress && progress.phaseLabel) {
                    return progress.phaseLabel;
                }
                return t("devices.internet.errorDesc");

            case NetworkAssessmentStatus.IDLE:
            default:
                return t("devices.internet.idleDesc");
        }
    };

    const getStatusIcon = (): { icon: LucideIcon; className: string } => {
        // Always use Wifi icon for left side
        return { icon: Wifi, className: 'text-cyan-400' };
    };

    const statusIcon = getStatusIcon();
    const StatusIcon = statusIcon.icon;

    return (
        <DeviceTile>
            {/* Content row: icon + text */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative">
                    <DeviceTileIcon
                        icon={StatusIcon}
                        bgClassName={assessment.status === NetworkAssessmentStatus.IDLE ? "bg-cyan-500/20" : undefined}
                        iconClassName={statusIcon.className}
                    />
                    {/* Pulse animation background for left icon during testing */}
                    {assessment.status === NetworkAssessmentStatus.TESTING && (
                        <div className="absolute inset-0 rounded-xl bg-cyan-400/30 animate-pulse pointer-events-none -z-10" />
                    )}
                </div>

                <DeviceTileContent className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <DeviceTileLabel>{t("devices.internet.label")}</DeviceTileLabel>
                        {assessment.status === NetworkAssessmentStatus.PASS && <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />}
                        {assessment.status === NetworkAssessmentStatus.WARN && <AlertTriangle className="size-4 text-amber-400 shrink-0" />}
                        {assessment.status === NetworkAssessmentStatus.BLOCK && <XCircle className="size-4 text-red-400 shrink-0" />}
                        {assessment.status === NetworkAssessmentStatus.ERROR && <AlertTriangle className="size-4 text-red-400 shrink-0" />}
                        {assessment.status === NetworkAssessmentStatus.TESTING && <Loader2 className="size-4 text-cyan-400 shrink-0 animate-spin" />}
                    </div>
                    <DeviceTileDescription className={assessment.status === NetworkAssessmentStatus.ERROR ? "text-red-400/80" : undefined}>
                        {getDescription()}
                    </DeviceTileDescription>
                    {/* Live progress values during testing - with Upload/Download icons */}
                    {assessment.status === NetworkAssessmentStatus.TESTING && progress && (
                        <div className="flex items-center gap-3 mt-1 text-xs text-(--meeting-text-tertiary)">
                            {/* Download */}
                            <span className={cn(
                                "flex items-center gap-1",
                                progress.phase === SpeedTestPhase.DOWNLOAD && "text-(--meeting-text-default) font-medium"
                            )}>
                                <Download className={cn(
                                    "size-3",
                                    progress.phase === SpeedTestPhase.DOWNLOAD ? "text-cyan-400 animate-bounce" : "text-cyan-400/50"
                                )} />
                                {progress.downloadSpeedMbps > 0 ? progress.downloadSpeedMbps.toFixed(1) : <span className="animate-pulse">--</span>} Mbps
                            </span>
                            {/* Upload */}
                            <span className={cn(
                                "flex items-center gap-1",
                                progress.phase === SpeedTestPhase.UPLOAD && "text-(--meeting-text-default) font-medium"
                            )}>
                                <Upload className={cn(
                                    "size-3",
                                    progress.phase === SpeedTestPhase.UPLOAD ? "text-emerald-400 animate-bounce" : "text-emerald-400/50"
                                )} />
                                {progress.uploadSpeedMbps > 0 ? progress.uploadSpeedMbps.toFixed(1) : <span className="animate-pulse">--</span>} Mbps
                            </span>
                        </div>
                    )}
                    {/* Completed state - show metrics with proper colors and icons */}
                    {(assessment.status === NetworkAssessmentStatus.PASS ||
                      assessment.status === NetworkAssessmentStatus.WARN ||
                      assessment.status === NetworkAssessmentStatus.BLOCK) && lastResult && (
                        <div className="flex items-center gap-3 mt-1 text-xs">
                            {/* Download */}
                            <span className={cn(
                                "flex items-center gap-1",
                                assessment.status === NetworkAssessmentStatus.PASS ? "text-cyan-400" : "text-red-400"
                            )}>
                                <Download className="size-3" />
                                {lastResult.downloadSpeedMbps.toFixed(1)} Mbps
                            </span>
                            {/* Upload */}
                            <span className={cn(
                                "flex items-center gap-1",
                                assessment.status === NetworkAssessmentStatus.PASS ? "text-emerald-400" : "text-red-400"
                            )}>
                                <Upload className="size-3" />
                                {lastResult.uploadSpeedMbps.toFixed(1)} Mbps
                            </span>
                            {/* Status message for WARN/BLOCK */}
                            {assessment.status !== NetworkAssessmentStatus.PASS && (
                                <span className="text-red-400">
                                    — Below {assessment.status === NetworkAssessmentStatus.WARN ? 'recommended' : 'minimum'}
                                </span>
                            )}
                        </div>
                    )}
                </DeviceTileContent>
            </div>

            {/* Action button */}
            <DeviceTileActions>
                <MeetingButton
                    size="sm"
                    variant={isTesting ? "destructive" : "secondary"}
                    onClick={isTesting ? onStopClick : onTestClick}
                    disabled={isAutoChecking && !isCurrentStep}
                    className="w-full @md:w-auto"
                >
                    {isTesting ? (
                        <>
                            <Square className="size-3" />
                            {t("deviceActions.stop")}
                        </>
                    ) : hasResult ? (
                        <>
                            <RefreshCw className="size-3" />
                            {t("deviceActions.retest")}
                        </>
                    ) : (
                        <>
                            <Play className="size-3" />
                            {t("deviceActions.testInternet")}
                        </>
                    )}
                </MeetingButton>
            </DeviceTileActions>
        </DeviceTile>
    );
}

// #endregion
