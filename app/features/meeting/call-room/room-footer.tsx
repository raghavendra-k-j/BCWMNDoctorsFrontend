import {
    MessageSquare,
    MoreHorizontal,
    Phone,
    PictureInPicture,
    ScreenShare,
    Settings,
    Users
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { isDocumentPiPSupported } from "../../../ui/utils/document-pip";
import { isScreenSharingSupported } from "../../../ui/utils/screen-share";
import { MeetingAction } from "../components/action-button";
import {
    MicToggleButton,
    ParticipantsToggleButton,
    ScreenShareToggleButton,
    SettingsToggleButton,
    SwitchCameraButton,
    VideoToggleButton
} from "../components/call-buttons";
import { PopoverMenu } from "../components/popover-menu";
import { showEndCallConfirmationToast } from "../components/toast";
import { useMeetingStore } from "../context";
import { useOptionalInAppMeetingStore } from "../in-app";
import { isMobileDevice, MobileCameraFacingMode } from "../core/device-specs";
import { MediaDeviceState, MeetingViewMode } from "../models";
import { createUserExitRequest } from "./call-exit-request-factory";
import { CallExitSource, InAppClosePolicy, OpenedCallPanel } from "./models";
import { requestConfirmedInAppExit } from "./request-confirmed-in-app-exit";
import { useCallRoomStore } from "./store";

const BUTTON_SIZE_CLASS = "size-10 @sm:size-11 @md:size-12";

/**
 * Wrapper for control buttons to handle consistent sizing and responsiveness.
 */
function FooterControl({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <div className={`${BUTTON_SIZE_CLASS} ${className}`}>
            {children}
        </div>
    );
}

export function CallRoomFooter({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const inAppStore = useOptionalInAppMeetingStore();
    const t = callRoomStore.t;
    const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;
    const isDoctor = callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;

    const handleEndCall = async () => {
        if (isInAppMode && isDoctor && inAppStore) {
            requestConfirmedInAppExit({
                t,
                inAppStore,
                callRoomStore,
                source: CallExitSource.CALL_ROOM_FOOTER,
            });
            return;
        }

        if (!isDoctor) {
            // Patient - show confirmation toast
            showEndCallConfirmationToast(t, () => {
                void callRoomStore.requestCallExit(
                    createUserExitRequest({
                        source: CallExitSource.CALL_ROOM_FOOTER,
                        shouldEndMeeting: false,
                        closePolicy: InAppClosePolicy.NEVER,
                    })
                );
            });
            return;
        }

        await callRoomStore.requestCallExit(
            createUserExitRequest({
                source: CallExitSource.CALL_ROOM_FOOTER,
                shouldEndMeeting: true,
                closePolicy: InAppClosePolicy.NEVER,
            })
        );
    };

    return (
        <div className="flex justify-center items-center gap-1.5 @sm:gap-2 p-2 @sm:p-3 @md:p-4 shrink-0 meeting-room-footer">
            <Observer>
                {() => (
                    <FooterControl>
                        <MicToggleButton
                            actionState={callRoomStore.mediaStore.micToggleState}
                            isOn={callRoomStore.mediaStore.micState === MediaDeviceState.ON}
                            onClick={() => callRoomStore.mediaStore.toggleMic()}
                            permissionState={callRoomStore.meetingZone.microphonePermissionState}
                            t={t}
                        />
                    </FooterControl>
                )}
            </Observer>

            <Observer>
                {() => (
                    <FooterControl>
                        <VideoToggleButton
                            actionState={callRoomStore.mediaStore.videoToggleState}
                            isOn={callRoomStore.mediaStore.videoState === MediaDeviceState.ON}
                            onClick={() => callRoomStore.mediaStore.toggleVideo()}
                            permissionState={callRoomStore.meetingZone.cameraPermissionState}
                            t={t}
                        />
                    </FooterControl>
                )}
            </Observer>

            {isMobileDevice() && (
                <Observer>
                    {() => (
                        <FooterControl>
                            <SwitchCameraButton
                                onClick={() => callRoomStore.mediaStore.toggleMobileCamera()}
                                isFrontCamera={callRoomStore.mediaStore.currentFacingMode === MobileCameraFacingMode.USER}
                                disabled={callRoomStore.mediaStore.videoState !== MediaDeviceState.ON}
                                t={t}
                            />
                        </FooterControl>
                    )}
                </Observer>
            )}

            {isScreenSharingSupported() && (
                <Observer>
                    {() => (
                        <FooterControl className="hidden @md:block">
                            <ScreenShareToggleButton
                                actionState={callRoomStore.spotlightStore.toggleScreenShareState}
                                isSharing={callRoomStore.spotlightStore.isLocalUserSharingScreen}
                                onClick={() => callRoomStore.spotlightStore.toggleScreenShare()}
                                t={t}
                            />
                        </FooterControl>
                    )}
                </Observer>
            )}

            {!isInAppMode && isDocumentPiPSupported() && (
                <Observer>
                    {() => (
                        <FooterControl className="hidden @md:block">
                            <MeetingAction
                                icon={PictureInPicture}
                                label={
                                    callRoomStore.miniPlayerStore.isInPipMode
                                        ? t("footer.miniPlayer.exit")
                                        : t("footer.miniPlayer.enter")
                                }
                                onClick={() => callRoomStore.miniPlayerStore.togglePip()}
                                isLoading={callRoomStore.miniPlayerStore.togglePipState.isLoading}
                            />
                        </FooterControl>
                    )}
                </Observer>
            )}

            <Observer>
                {() => (
                    <FooterControl>
                        <MeetingAction
                            icon={MessageSquare}
                            label={t("chat.title")}
                            onClick={() => callRoomStore.togglePanel(OpenedCallPanel.CHAT)}
                            variant={callRoomStore.openedPanel === OpenedCallPanel.CHAT ? "default-active" : "default"}
                        />
                    </FooterControl>
                )}
            </Observer>

            <Observer>
                {() => (
                    <FooterControl className="hidden @sm:block">
                        <SettingsToggleButton
                            isActive={callRoomStore.openedPanel === OpenedCallPanel.SETTINGS}
                            t={t}
                            onClick={() => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)}
                        />
                    </FooterControl>
                )}
            </Observer>

            <Observer>
                {() => (
                    <FooterControl className="hidden @sm:block">
                        <ParticipantsToggleButton
                            isActive={callRoomStore.openedPanel === OpenedCallPanel.PARTICIPANTS}
                            t={t}
                            onClick={() => callRoomStore.togglePanel(OpenedCallPanel.PARTICIPANTS)}
                        />
                    </FooterControl>
                )}
            </Observer>

            <Observer>
                {() => {
                    // Define menu items once
                    const settingsItem = {
                        icon: () => <Settings className="size-4" />,
                        label: t("settings.title"),
                        onClick: () => callRoomStore.togglePanel(OpenedCallPanel.SETTINGS)
                    };

                    const participantsItem = {
                        icon: () => <Users className="size-4" />,
                        label: t("participants.title"),
                        onClick: () => callRoomStore.togglePanel(OpenedCallPanel.PARTICIPANTS)
                    };

                    const screenShareItem = isScreenSharingSupported() ? {
                        icon: () => <ScreenShare className="size-4" />,
                        label: callRoomStore.spotlightStore.isLocalUserSharingScreen
                            ? t("controls.screenShare.stop")
                            : t("controls.screenShare.start"),
                        onClick: () => callRoomStore.spotlightStore.toggleScreenShare(),
                        disabled: callRoomStore.spotlightStore.toggleScreenShareState.isLoading
                    } : null;

                    const pipItem = (!isInAppMode && isDocumentPiPSupported()) ? {
                        icon: () => <PictureInPicture className="size-4" />,
                        label: callRoomStore.miniPlayerStore.isInPipMode
                            ? t("footer.miniPlayer.exit")
                            : t("footer.miniPlayer.enter"),
                        onClick: () => callRoomStore.miniPlayerStore.togglePip(),
                        disabled: callRoomStore.miniPlayerStore.togglePipState.isLoading
                    } : null;

                    const advancedItems = [screenShareItem, pipItem].filter((item): item is NonNullable<typeof item> => item !== null);

                    const OverflowTrigger = (
                        <MeetingAction
                            icon={MoreHorizontal}
                            label={t("footer.more")}
                            variant="default"
                        />
                    );

                    return (
                        <>
                            {/* XS Menu: Shows Settings, Participants, plus Advanced Items */}
                            <div className={`@sm:hidden ${BUTTON_SIZE_CLASS}`}>
                                <PopoverMenu
                                    trigger={OverflowTrigger}
                                    items={[settingsItem, participantsItem, ...advancedItems]}
                                />
                            </div>

                            {/* SM Menu: Shows only Advanced Items (Settings/Participants are visible on bar) */}
                            {advancedItems.length > 0 && (
                                <div className={`hidden @sm:block @md:hidden ${BUTTON_SIZE_CLASS}`}>
                                    <PopoverMenu
                                        trigger={OverflowTrigger}
                                        items={advancedItems}
                                    />
                                </div>
                            )}
                        </>
                    );
                }}
            </Observer>

            <Observer>
                {() => (
                    <FooterControl>
                        <MeetingAction
                            icon={Phone}
                            label={t("footer.endCall")}
                            onClick={handleEndCall}
                            variant="destructive"
                            isLoading={callRoomStore.leaveState.isLoading}
                        />
                    </FooterControl>
                )}
            </Observer>
        </div>
    );
}
