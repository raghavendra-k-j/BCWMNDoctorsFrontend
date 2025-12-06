import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { UserRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallback, useEffect, useRef } from "react";
import { VideoToggleButton, MicToggleButton, SettingsToggleButton } from "../components/call-buttons";
import { VideoPlayerContainer } from "../components/video-player-container";
import { useMeetingStore } from "../context";
import { getLocalPreviewManager } from "../core/local-preview-manager";
import { useMeetingZone } from "../zone-store";
import { usePreCallStore } from "./store";

//#region Call Preview Component
export function CallPreview({ className }: { className?: string }) {
    const meetingZone = useMeetingZone();
    const preCallStore = usePreCallStore();
    const videoContainerRef = useRef<HTMLDivElement>(null);
    const videoElementRef = useRef<HTMLVideoElement | null>(null);
    const previewManager = getLocalPreviewManager();

    // Handle camera preview start/stop based on isCameraOn state
    const startCameraPreview = useCallback(async () => {
        if (!videoContainerRef.current) return;

        // Create video element if it doesn't exist
        if (!videoElementRef.current) {
            const video = document.createElement("video");
            video.autoplay = true;
            video.playsInline = true;
            video.muted = true;
            video.style.width = "100%";
            video.style.height = "100%";
            video.style.objectFit = "cover";
            video.style.transform = "scaleX(-1)"; // Mirror self view
            videoContainerRef.current.appendChild(video);
            videoElementRef.current = video;
        }

        const selectedCameraId = meetingZone._selectedCameraId;
        if (selectedCameraId) {
            try {
                await previewManager.startVideoPreview(videoElementRef.current, selectedCameraId);
            } catch (error) {
                console.error("Failed to start camera preview:", error);
            }
        }
    }, [meetingZone._selectedCameraId, previewManager]);

    const stopCameraPreview = useCallback(async () => {
        await previewManager.stopVideoPreview();
        // Remove video element
        if (videoElementRef.current && videoContainerRef.current) {
            videoContainerRef.current.removeChild(videoElementRef.current);
            videoElementRef.current = null;
        }
    }, [previewManager]);

    // Sync camera preview with isCameraOn state
    useEffect(() => {
        if (preCallStore.isCameraOn && meetingZone.isCameraPermissionGranted) {
            startCameraPreview();
        } else {
            stopCameraPreview();
        }
    }, [preCallStore.isCameraOn, meetingZone.isCameraPermissionGranted, startCameraPreview, stopCameraPreview]);

    // Switch camera when selection changes
    useEffect(() => {
        const selectedCameraId = meetingZone._selectedCameraId;
        if (preCallStore.isCameraOn && selectedCameraId && previewManager.isVideoPreviewActive) {
            previewManager.switchCamera(selectedCameraId);
        }
    }, [meetingZone._selectedCameraId, preCallStore.isCameraOn, previewManager]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            previewManager.dispose();
        };
    }, [previewManager]);

    return (
        <div className={cn(
            "relative overflow-hidden rounded-2xl",
            "bg-[var(--call-room-tile-bg)] border border-[var(--call-room-tile-border)]",
            "shadow-[var(--call-room-shadow-lg)]",
            className
        )}>
            {/* Video Preview Container */}
            <VideoPlayerContainer
                ref={videoContainerRef}
                className="absolute inset-0 w-full h-full"
            />

            {/* Overlay content when camera is off or permission issue */}
            <div className="absolute inset-0">
                <Observer>
                    {() => {
                        const cameraPermissionState = meetingZone.cameraPermissionState;

                        if (cameraPermissionState === "denied") {
                            return (
                                <CallPreviewMessage
                                    messageKey="call_preview_camera_permission_denied_msg"
                                />
                            );
                        }

                        if (cameraPermissionState === "prompt") {
                            return (
                                <CallPreviewMessage
                                    messageKey="call_preview_camera_permission_prompt_msg"
                                />
                            );
                        }

                        // Camera permission granted but camera is off
                        if (!preCallStore.isCameraOn) {
                            return <CallPreviewPlaceholder />;
                        }

                        // Camera is on - video element is rendered in the container
                        return null;
                    }}
                </Observer>
            </div>

            {/* Control Buttons - Bottom Center */}
            <div className={cn(
                "absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2",
                "flex items-center gap-2 sm:gap-3 p-2 rounded-full",
                "bg-black/60 backdrop-blur-md border border-white/10",
                "shadow-[var(--call-room-shadow-md)]",
                "z-10"
            )}>
                <MicButton />
                <CameraButton />
                <SettingsButton />
            </div>
        </div>
    );
}
//#endregion

//#region Placeholder Component
function CallPreviewPlaceholder() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();

    return (
        <div className="w-full h-full flex items-center justify-center bg-[var(--call-room-tile-bg)]">
            <Observer>
                {() => {
                    // Check if local participant exists
                    if (meetingStore.optLocalParticipant) {
                        const localParticipant = meetingStore.localParticipant;
                        return (
                            <Avatar
                                id={localParticipant.id}
                                name={localParticipant.name}
                                imageUrl={localParticipant.profilePictureUrl}
                                className="size-24 sm:size-28"
                                textSizeClass="text-4xl"
                            />
                        );
                    }

                    // Guest user logic
                    const guestName = preCallStore.guestName;
                    if (!guestName || guestName.trim() === "") {
                        // Show incognito/anonymous icon for empty guest name
                        return (
                            <div className="flex items-center justify-center size-24 sm:size-28 rounded-full bg-white/10 border border-white/10">
                                <UserRound className="size-12 sm:size-14 text-[var(--call-room-text-tertiary)]" />
                            </div>
                        );
                    }

                    // Show avatar with guest name
                    return (
                        <Avatar
                            id={meetingStore._guestParticipantLocalId!}
                            name={guestName}
                            imageUrl={undefined}
                            className="size-24 sm:size-28"
                            textSizeClass="text-4xl"
                        />
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion

//#region Call Preview Message
function CallPreviewMessage({ messageKey }: { messageKey: string }) {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    return (
        <div className="w-full h-full flex items-center justify-center bg-[var(--call-room-tile-bg)]">
            <div className="text-center px-8">
                <p className="text-[var(--call-room-text-secondary)] text-base font-medium max-w-md mx-auto leading-relaxed">
                    {t(messageKey)}
                </p>
            </div>
        </div>
    );
}
//#endregion

//#region Control Buttons
function MicButton() {
    const meetingZone = useMeetingZone();
    const preCallStore = usePreCallStore();
    const previewManager = getLocalPreviewManager();
    const { t } = preCallStore;

    const handleToggle = async () => {
        await preCallStore.toggleMic();

        // Start/stop audio preview for volume visualization
        if (preCallStore.isMicOn && meetingZone._selectedMicrophoneId) {
            await previewManager.startAudioPreview(meetingZone._selectedMicrophoneId);
        } else {
            await previewManager.stopAudioPreview();
        }
    };

    return (
        <Observer>
            {() => {
                // Consider speaking if volume is above threshold
                const isSpeaking = previewManager.microphoneVolume > 5;

                return (
                    <MicToggleButton
                        actionState={preCallStore.micToggleState}
                        onClick={handleToggle}
                        isOn={preCallStore.isMicOn}
                        permissionState={meetingZone.microphonePermissionState}
                        t={t}
                        isSpeaking={isSpeaking}
                    />
                );
            }}
        </Observer>
    );
}

function CameraButton() {
    const meetingZone = useMeetingZone();
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    return (
        <Observer>
            {() => (
                <VideoToggleButton
                    actionState={preCallStore.cameraToggleState}
                    onClick={() => preCallStore.toggleCamera()}
                    isOn={preCallStore.isCameraOn}
                    permissionState={meetingZone.cameraPermissionState}
                    t={t}
                />
            )}
        </Observer>
    );
}

function SettingsButton() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    return (
        <Observer>
            {() => (
                <SettingsToggleButton
                    isActive={preCallStore.isSettingsOpen}
                    onClick={() => preCallStore.toggleSettings()}
                    t={t}
                />
            )}
        </Observer>
    );
}
//#endregion