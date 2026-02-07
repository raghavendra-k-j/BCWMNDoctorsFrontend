import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { UserRound, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MicToggleButton, VideoToggleButton } from "../components/call-buttons";
import { VideoTileBg } from "../components/video-tile-bg";
import { useMeetingStore } from "../context";
import { usePreCallStore } from "./store";


//#region Call Preview
/**
 * Renders the primary video preview region, handling multiple states like permission requests,
 * active video feed, or placeholders when the camera is off.
 */
export function CallPreview({ className }: { className?: string }) {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const meetingZone = preCallStore.meetingZone;
    const deviceSetupStore = preCallStore.deviceSetupStore;

    return (
        <div className={cn("flex flex-col", className)}>
            <Observer>
                {() => {
                    return (
                        <div
                            className={cn(
                                `relative w-full aspect-video overflow-hidden
                                    rounded-(--meeting-video-tile-radius-lg)
                                    spotlight-highlight`
                            )}
                        >
                            <VideoTileBg
                                participantId={meetingStore.localParticipant.id}
                                className="w-full h-full"
                            >
                                <Observer>
                                    {() => {
                                        const cameraPermission = meetingZone.cameraPermissionState;
                                        if (cameraPermission === "denied") {
                                            return <CameraPermissionMessage variant="denied" />;
                                        }
                                        else if (cameraPermission === "prompt") {
                                            return <CameraPermissionMessage variant="prompt" />;
                                        }
                                        else {
                                            if (deviceSetupStore.isVideoOn) {
                                                return <VideoPreview />;
                                            }
                                            else {
                                                return <VideoPlaceholder />;
                                            }
                                        }
                                    }}
                                </Observer>
                                <ControlBarOverlay />
                            </VideoTileBg>
                        </div>
                    );
                }}
            </Observer>
            <ControlBarBelow />
        </div>
    );
}
//#endregion


//#region Video Preview
/**
 * Helper component that attaches the actual local video track to a DOM element.
 * Manages the lifecycle of the video element insertion and cleanup.
 */
function VideoPreview() {
    const preCallStore = usePreCallStore();
    const deviceSetupStore = preCallStore.deviceSetupStore;
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        const videoElement = deviceSetupStore.videoElement;

        if (container && videoElement) {
            videoElement.style.width = "100%";
            videoElement.style.height = "100%";
            videoElement.style.objectFit = "cover";
            videoElement.style.transform = "scaleX(-1)";
            container.appendChild(videoElement);
        }

        return () => {
            if (container && videoElement && container.contains(videoElement)) {
                container.removeChild(videoElement);
            }
        };
    }, [deviceSetupStore.videoElement]);

    return (
        <div
            ref={containerRef}
            className="w-full h-full flex items-center justify-center"
        />
    );
}
//#endregion


//#region Video Placeholder
/**
 * Displays a fallback avatar or generic user icon when the camera is turned off.
 * Uses the local participant's profile picture if available.
 */
function VideoPlaceholder() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();
    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <Observer>
                {() => {
                    const localParticipant = meetingStore.localParticipant;
                    if (localParticipant) {
                        const profilePictureUrl = meetingStore.getProfilePictureUrl(localParticipant.id);
                        return (
                            <Avatar
                                id={localParticipant.id}
                                name={localParticipant.name}
                                imageUrl={serverFileUrlSafe(profilePictureUrl)}
                                className="size-20 @sm:size-24 @md:size-28"
                                textSizeClass="text-3xl @sm:text-4xl"
                            />
                        );
                    }

                    return (
                        <div className="flex items-center justify-center size-20 @sm:size-24 @md:size-28 rounded-full bg-white/10 border border-white/10">
                            <UserRound className="size-10 @sm:size-12 @md:size-14 text-(--meeting-text-tertiary)" />
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion

//#region Camera Permission
/**
 * Renders an informational message when camera access is denied or pending user approval.
 * Provides distinct visual feedback for both 'denied' and 'prompt' states.
 */
function CameraPermissionMessage({ variant }: { variant: "denied" | "prompt" }) {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const isDenied = variant === "denied";
    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-6">
            <div className={cn(
                "flex items-center justify-center size-16 rounded-full",
                isDenied ? "bg-red-500/20" : "bg-white/10"
            )}>
                <VideoOff className={cn(
                    "size-8",
                    isDenied ? "text-red-400" : "text-(--meeting-text-secondary)"
                )} />
            </div>
            <div className="text-center">
                <p className="text-(--meeting-text-strong) text-lg  font-bold mb-1">
                    {t(isDenied ? "preCall.cameraPermission.denied.title" : "preCall.cameraPermission.prompt.title")}
                </p>
                <p className="text-(--meeting-text-default) text-sm max-w-xs">
                    {t(isDenied ? "preCall.cameraPermission.denied.message" : "preCall.cameraPermission.prompt.message")}
                </p>
            </div>
        </div>
    );
}
//#endregion

//#region Control Buttons
/**
 * Renders the microphone and video toggle buttons used to control device state.
 * Connects directly to the device setup store to reflect current on/off status.
 */
function ControlButtons() {
    const preCallStore = usePreCallStore();
    const deviceSetupStore = preCallStore.deviceSetupStore;
    const meetingZone = preCallStore.meetingZone;
    const t = preCallStore.t;

    return (
        <div className="flex items-center justify-center gap-3">
            <Observer>
                {() => (
                    <MicToggleButton
                        actionState={deviceSetupStore.micToggleState}
                        isOn={deviceSetupStore.isMicOn}
                        onClick={() => deviceSetupStore.toggleMic()}
                        permissionState={meetingZone.microphonePermissionState}
                        t={t}
                        offVariant="destructive"
                    />
                )}
            </Observer>
            <Observer>
                {() => (
                    <VideoToggleButton
                        actionState={deviceSetupStore.videoToggleState}
                        isOn={deviceSetupStore.isVideoOn}
                        onClick={() => deviceSetupStore.toggleVideo()}
                        permissionState={meetingZone.cameraPermissionState}
                        t={t}
                        offVariant="destructive"
                    />
                )}
            </Observer>
        </div>
    );
}

/**
 * Displays the control buttons as an overlay on top of the video feed.
 * Visible only on larger screens where overlay layout is appropriate.
 */
function ControlBarOverlay() {
    return (
        <div className="absolute inset-x-0 bottom-0 z-20 hidden @lg:block p-4">
            <ControlButtons />
        </div>
    );
}

/**
 * Displays the control buttons below the video feed.
 * Visible only on smaller screens to ensure buttons remain accessible without obscuring video.
 */
function ControlBarBelow() {
    return (
        <div className="@lg:hidden py-4">
            <ControlButtons />
        </div>
    );
}
//#endregion