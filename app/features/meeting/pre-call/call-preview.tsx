import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { UserRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";
import { useMeetingZone } from "../zone-store";
import { usePreCallStore } from "./store";
import { CameraToggleButton, MicToggleButton, SettingsToggleButton } from "../components/call-buttons";

//#region Call Preview Component
export function CallPreview({ className }: { className?: string }) {
    const meetingZone = useMeetingZone();
    const preCallStore = usePreCallStore();
    return (
        <div className={cn("relative bg-linear-to-br from-primary-900 via-slate-950 to-zinc-950 rounded-2xl overflow-hidden aspect-video shadow-2xl", className)}>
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

                        // Camera permission granted
                        if (!preCallStore.isCameraOn) {
                            return <CallPreviewPlaceholder />;
                        }

                        return <CallPreviewPlayer />;
                    }}
                </Observer>
            </div>

            {/* Control Buttons - Bottom Center */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
                <MicButton />
                <CameraButton />
                <SettingsButton />
            </div>
        </div>
    );
}
//#endregion

//#region Video Player Component
function CallPreviewPlayer() {
    return (
        <video
            src="https://www.w3schools.com/html/mov_bbb.mp4"
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
        />
    );
}
//#endregion

//#region Placeholder Component
function CallPreviewPlaceholder() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();

    return (
        <div className="w-full h-full flex items-center justify-center bg-slate-900/50">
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
                                className="size-20"
                                textSizeClass="text-3xl"
                            />
                        );
                    }

                    // Guest user logic
                    const guestName = preCallStore.guestName;
                    if (!guestName || guestName.trim() === "") {
                        // Show incognito/anonymous icon for empty guest name
                        return (
                            <div className="flex items-center justify-center size-20 rounded-full bg-slate-700">
                                <UserRound className="size-10 text-slate-300" />
                            </div>
                        );
                    }

                    // Show avatar with guest name
                    return (
                        <Avatar
                            id={meetingStore._guestParticipantLocalId!}
                            name={guestName}
                            imageUrl={undefined}
                            className="size-20"
                            textSizeClass="text-3xl"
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
        <div className="w-full h-full flex items-center justify-center bg-slate-900/30">
            <div className="text-center px-8">
                <p className="text-white/90 text-base font-medium max-w-md mx-auto leading-relaxed">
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
    const { t } = preCallStore;

    return (
        <Observer>
            {() => (
                <MicToggleButton
                    actionState={preCallStore.micToggleState}
                    onClick={() => preCallStore.toggleMic()}
                    isOn={preCallStore.isMicOn}
                    permissionState={meetingZone.microphonePermissionState}
                    t={t}
                />
            )}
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
                <CameraToggleButton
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