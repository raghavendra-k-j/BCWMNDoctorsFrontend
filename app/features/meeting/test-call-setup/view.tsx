import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import {
    Activity,
    Check,
    CheckCircle2,
    Download,
    Mic,
    Play,
    RefreshCw,
    Speaker,
    Upload,
    Video,
    Volume2,
    X,
    XCircle
} from "lucide-react";
import { TestCallSetupStore } from "./store";
import { TestStatus } from "./models";
import { MeetingButton } from "../components/button";
import { ActivePermissionModal } from "../models";
import {
    CameraAndMicPermissionModal,
    CameraPermissionDeniedModal,
    MicPermissionDeniedModal
} from "../components/permission-modals";

export function TestCallSetup({ onClose, onJoin }: { onClose?: () => void, onJoin?: () => void }) {
    // Initialize store once
    const [store] = useState(() => new TestCallSetupStore());

    useEffect(() => {
        store.startAutoTest();
    }, [store]);

    return (
        <div className="flex flex-col h-full bg-surface relative">
            {/* Context Modals */}
            <Observer>
                {() => {
                    const modal = store.activePermissionModal;
                    if (modal === null) return null;
                    const onCloseModal = () => store.closePermissionModal();

                    return (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div className="bg-surface rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                                {modal === ActivePermissionModal.MICROPHONE_DENIED && (
                                    <MicPermissionDeniedModal
                                        onClose={onCloseModal}
                                        buttonAction={() => store.redirectToBrowserSettingsHelp()}
                                    />
                                )}
                                {modal === ActivePermissionModal.CAMERA_DENIED && (
                                    <CameraPermissionDeniedModal
                                        onClose={onCloseModal}
                                        buttonAction={() => store.redirectToBrowserSettingsHelp()}
                                    />
                                )}
                                {modal === ActivePermissionModal.CAMERA_MICROPHONE && (
                                    <CameraAndMicPermissionModal
                                        onClose={onCloseModal}
                                        onClickAllow={() => store.checkPermissions()}
                                        isPermanentlyDenied={store.cameraPermission === 'denied' && store.micPermission === 'denied'}
                                        onClickOpenBrowserSettings={() => store.redirectToBrowserSettingsHelp()}
                                    />
                                )}
                            </div>
                        </div>
                    );
                }}
            </Observer>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-default shrink-0">
                <h3 className="text-base font-bold text-default">
                    System Check
                </h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer text-secondary hover:text-default"
                        aria-label="Close"
                    >
                        <X className="size-4" />
                    </button>
                )}
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
                {/* 1. Permissions Check */}
                <Observer>
                    {() => (
                        <CheckCard
                            title="Device Permissions"
                            description="Check access to your camera and microphone"
                            icon={Video}
                            status={store.permissionStatus}
                            action={
                                store.permissionStatus === TestStatus.IDLE ? (
                                    <MeetingButton
                                        size="sm"
                                        onClick={() => store.checkPermissions()}
                                    >
                                        Check Permissions
                                    </MeetingButton>
                                ) : store.permissionStatus === TestStatus.FAILURE ? (
                                    <MeetingButton
                                        size="sm"
                                        variant="outline"
                                        onClick={() => store.checkPermissions()}
                                    >
                                        Try Again
                                    </MeetingButton>
                                ) : null
                            }
                        >
                            {store.permissionStatus !== TestStatus.IDLE && (
                                <div className="grid grid-cols-2 gap-3 mt-4">
                                    <StatusItem
                                        icon={Video}
                                        label="Camera"
                                        isGranted={store.cameraPermission === 'granted'}
                                        isChecking={store.permissionStatus === TestStatus.RUNNING}
                                    />
                                    <StatusItem
                                        icon={Mic}
                                        label="Microphone"
                                        isGranted={store.micPermission === 'granted'}
                                        isChecking={store.permissionStatus === TestStatus.RUNNING}
                                    />
                                </div>
                            )}
                        </CheckCard>
                    )}
                </Observer>

                {/* 2. Internet Speed Test */}
                <Observer>
                    {() => (
                        <CheckCard
                            title="Connection Speed"
                            description="Test your internet download and upload speeds"
                            icon={Activity}
                            status={store.speedTestStatus}
                            action={
                                <MeetingButton
                                    size="sm"
                                    onClick={() => {
                                        if (store.speedTestStatus === TestStatus.RUNNING) {
                                            store.abortSpeedTest();
                                        } else {
                                            store.runSpeedTest();
                                        }
                                    }}
                                    variant={store.speedTestStatus === TestStatus.RUNNING ? "destructive" : "default"}
                                >
                                    {store.speedTestStatus === TestStatus.RUNNING ? (
                                        <>
                                            <X className="size-4 mr-2" />
                                            Stop
                                        </>
                                    ) : store.speedTestStatus !== TestStatus.IDLE ? "Test Again" : "Start Test"}
                                </MeetingButton>
                            }
                        >
                            {(store.speedTestStatus === TestStatus.RUNNING || store.downloadSpeed > 0 || store.uploadSpeed > 0) && (
                                <div className="space-y-4 mt-4">
                                    {/* Progress Bar */}
                                    {store.speedTestStatus === TestStatus.RUNNING && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-medium text-default">
                                                <span className="flex items-center gap-2 text-secondary">
                                                    {store.speedTestType === 'download' ? <Download className="size-3.5 text-primary-500" /> : <Upload className="size-3.5 text-primary-500" />}
                                                    {store.speedTestType === 'download' ? 'Testing Download...' : 'Testing Upload...'}
                                                </span>
                                                <span className="text-default">{store.progress.toFixed(0)}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden border border-default/50">
                                                <div
                                                    className="h-full bg-primary-500 transition-all duration-300 ease-out"
                                                    style={{ width: `${store.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Results */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <SpeedResultItem
                                            icon={Download}
                                            label="Download"
                                            value={store.downloadSpeed}
                                            isActive={store.speedTestType === 'download'}
                                        />
                                        <SpeedResultItem
                                            icon={Upload}
                                            label="Upload"
                                            value={store.uploadSpeed}
                                            isActive={store.speedTestType === 'upload'}
                                        />
                                    </div>
                                </div>
                            )}
                        </CheckCard>
                    )}
                </Observer>

                {/* 3. Speaker Test */}
                <Observer>
                    {() => (
                        <CheckCard
                            title="Speaker Output"
                            description="Play a test sound to verify output"
                            icon={Volume2}
                            status={store.speakerTestStatus}
                            action={
                                <MeetingButton
                                    size="sm"
                                    onClick={() => store.playSpeakerTest()}
                                    variant={store.isPlayingSound ? "destructive" : "default"}
                                >
                                    {store.isPlayingSound ? (
                                        <>
                                            <Speaker className="size-4 mr-2" />
                                            Stop Sound
                                        </>
                                    ) : (
                                        <>
                                            <Play className="size-4 mr-2" />
                                            Test Speaker
                                        </>
                                    )}
                                </MeetingButton>
                            }
                        />
                    )}
                </Observer>
            </div>

            {/* Footer Actions */}
            <div className="p-5 border-t border-default bg-surface flex items-center justify-between gap-4 shrink-0">
                {onClose && (
                    <MeetingButton
                        variant="outline"
                        onClick={onClose}
                        className="flex-1"
                    >
                        Back
                    </MeetingButton>
                )}
                {onJoin && (
                    <MeetingButton
                        variant="default"
                        onClick={onJoin}
                        className="flex-1"
                    >
                        Join Meeting
                    </MeetingButton>
                )}
            </div>
        </div>
    );
}

// #region Components

function CheckCard({
    title,
    description,
    icon: Icon,
    children,
    action,
    status
}: {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    children?: React.ReactNode;
    action?: React.ReactNode;
    status: TestStatus;
}) {
    return (
        <div className="p-4 rounded-xl border border-default bg-surface hover:bg-neutral-50/50 transition-colors">
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "p-2.5 rounded-lg shrink-0 border",
                        status === TestStatus.RUNNING ? "bg-primary-50 border-primary-100 text-primary-600" :
                            status === TestStatus.SUCCESS ? "bg-success-50 border-success-100 text-success-600" :
                                status === TestStatus.FAILURE ? "bg-destructive-50 border-destructive-100 text-destructive-600" :
                                    "bg-neutral-50 border-default text-secondary"
                    )}>
                        <Icon className="size-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-default text-base flex items-center gap-2">
                            {title}
                            {status === TestStatus.SUCCESS && <CheckCircle2 className="size-4 text-success-500" />}
                            {status === TestStatus.FAILURE && <XCircle className="size-4 text-destructive-500" />}
                        </h3>
                        <p className="text-secondary text-sm leading-snug">{description}</p>
                    </div>
                </div>
                <div className="shrink-0">
                    {action}
                </div>
            </div>
            {children && (
                <div className="mt-4 pl-[3.25rem]">
                    {children}
                </div>
            )}
        </div>
    );
}

function StatusItem({
    icon: Icon,
    label,
    isGranted,
    isChecking
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    isGranted: boolean;
    isChecking: boolean;
}) {
    return (
        <div className={cn(
            "flex items-center gap-2.5 p-2.5 rounded-lg border",
            isChecking ? "bg-neutral-50 border-default" :
                isGranted ? "bg-success-50 border-success-100" : "bg-destructive-50 border-destructive-100"
        )}>
            <Icon className={cn(
                "size-4",
                isChecking ? "text-tertiary" :
                    isGranted ? "text-success-600" : "text-destructive-600"
            )} />
            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-default leading-none mb-0.5">{label}</div>
                <div className={cn(
                    "text-xs truncate font-medium",
                    isChecking ? "text-tertiary" :
                        isGranted ? "text-success-700" : "text-destructive-700"
                )}>
                    {isChecking ? "Checking..." : isGranted ? "Allowed" : "Blocked"}
                </div>
            </div>
            {!isChecking && (
                isGranted ? <Check className="size-3.5 text-success-600" /> : <XCircle className="size-3.5 text-destructive-600" />
            )}
        </div>
    );
}

function SpeedResultItem({
    icon: Icon,
    label,
    value,
    isActive
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: number;
    isActive: boolean;
}) {
    return (
        <div className={cn(
            "p-3 rounded-xl border flex flex-col gap-1 transition-colors relative overflow-hidden",
            isActive
                ? "bg-primary-50 border-primary-200"
                : "bg-surface border-default"
        )}>
            <div className="flex items-center gap-2 mb-1">
                <div className={cn("p-1.5 rounded-md", isActive ? "bg-white/50" : "bg-neutral-100")}>
                    <Icon className={cn("size-3.5", isActive ? "text-primary-600" : "text-tertiary")} />
                </div>
                <span className={cn("text-xs font-semibold uppercase tracking-wider", isActive ? "text-primary-700" : "text-secondary")}>
                    {label}
                </span>
            </div>

            <div className="flex items-baseline gap-1 mt-1">
                <span className={cn(
                    "text-2xl font-bold font-mono leading-none tracking-tight",
                    isActive ? "text-primary-700" : value > 0 ? "text-default" : "text-tertiary"
                )}>
                    {value.toFixed(1)}
                </span>
                <span className={cn("text-xs font-medium", isActive ? "text-primary-500" : "text-tertiary")}>Mbps</span>
            </div>
        </div>
    );
}

// #endregion
