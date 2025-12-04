import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover/popover-view";
import { TooltipView } from "@/ui/components/tooltip";
import { BREAKPOINT_SM } from "@/ui/utils/breakpoints";
import { cn } from "@/ui/utils/cn";
import { MessageSquare, Mic, MicOff, MonitorUp, MonitorX, MoreVertical, Phone, PictureInPicture, PictureInPicture2, Settings, Users, Video, VideoOff } from "lucide-react";
import { Observer, observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useMeetingStore } from "../context";
import { EndMeetingModal } from "./end-meeting-modal";
import { MeetingControl, MeetingControlButton, MeetingControlsGroup, MeetingMenuButton } from "./meeting-control";

function useIsSmallScreen() {
    const store = useMeetingStore();
    const pipWindow = store.mediaStore.pipState.pipWindow;
    const [isSmall, setIsSmall] = useState(false);

    useEffect(() => {
        const targetWindow = pipWindow || window;
        const query = `(max-width: ${BREAKPOINT_SM - 1}px)`;
        const mql = targetWindow.matchMedia(query);

        const onChange = () => setIsSmall(mql.matches);

        onChange();

        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
    }, [pipWindow]);

    return isSmall;
}

export const MeetingControls = observer(({ className }: { className?: string }) => {
    const store = useMeetingStore();
    const isSmallScreen = useIsSmallScreen();
    const [isEndMeetingModalOpen, setIsEndMeetingModalOpen] = useState(false);

    return (
        <div className={cn("flex flex-row justify-center items-center gap-2 px-4 py-3", className)}>
            <MeetingControlsGroup>
                {/* Mic Button */}
                <Observer>
                    {() => (
                        <MeetingControl
                            icon={store.mediaStore.isAudioMuted ? MicOff : Mic}
                            label={store.mediaStore.isAudioMuted ? "Unmute" : "Mute"}
                            onClick={() => store.mediaStore.toggleMic()}
                            variant={store.mediaStore.isAudioMuted ? "destructive-soft" : "default"}
                        />
                    )}
                </Observer>

                {/* Camera Button */}
                <Observer>
                    {() => (
                        <MeetingControl
                            icon={store.mediaStore.isVideoMuted ? VideoOff : Video}
                            label={store.mediaStore.isVideoMuted ? "Turn on camera" : "Turn off camera"}
                            onClick={() => store.mediaStore.toggleCamera()}
                            variant={store.mediaStore.isVideoMuted ? "destructive-soft" : "default"}
                        />
                    )}
                </Observer>

                {!isSmallScreen && (
                    <>
                        {/* Share Screen */}
                        <Observer>
                            {() => (
                                <MeetingControl
                                    icon={store.screenShareStore.isScreenSharing ? MonitorX : MonitorUp}
                                    label={store.screenShareStore.isScreenSharing ? "Stop sharing" : "Share screen"}
                                    onClick={() => store.screenShareStore.toggleScreenShare()}
                                    variant={store.screenShareStore.isScreenSharing ? "default-active" : "default"} />
                            )}
                        </Observer>

                        {/* Picture in Picture */}
                        <Observer>
                            {() => (
                                <MeetingControl
                                    icon={store.mediaStore.pipState.isPiPActive ? PictureInPicture2 : PictureInPicture}
                                    label={store.mediaStore.pipState.isPiPActive ? "Exit mini player" : "Mini player"}
                                    onClick={() => store.mediaStore.togglePiP()}
                                    variant={store.mediaStore.pipState.isPiPActive ? "default-active" : "default"}
                                />
                            )}
                        </Observer>
                    </>
                )}

                {/* Chat Button */}
                {/* <Observer>
                    {() => (
                        <ChatButton
                            isOpen={store.isChatPanelOpen}
                            unreadCount={store.chatUnreadCount}
                            onToggle={() => store.toggleChat()}
                        />
                    )}
                </Observer> */}

                {/* Participants Button */}
                <Observer>
                    {() => (
                        <MeetingControl
                            icon={Users}
                            label={store.isParticipantsPanelOpen ? "Hide participants" : "Show participants"}
                            onClick={() => store.toggleParticipants()}
                            variant={store.isParticipantsPanelOpen ? "default-active" : "default"}
                        />
                    )}
                </Observer>

                {/* Settings Button */}
                <Observer>
                    {() => (<MeetingControl
                        icon={Settings}
                        label="Settings"
                        onClick={() => store.toggleSettings()}
                        variant={store.isSettingsPanelOpen ? "default-active" : "default"}
                    />)}
                </Observer>

                {/* More Options for Small Screen */}
                {isSmallScreen && (<MoreOptionsButton />)}

                {/* Leave Button */}
                <MeetingControl
                    icon={Phone}
                    label="Leave meeting"
                    onClick={() => setIsEndMeetingModalOpen(true)}
                    variant="destructive"
                />
            </MeetingControlsGroup>

            <EndMeetingModal
                isOpen={isEndMeetingModalOpen}
                onOpenChange={setIsEndMeetingModalOpen}
                onLeave={() => {
                    setIsEndMeetingModalOpen(false);
                    store.sessionStore.leaveMeeting();
                }}
            />
        </div>
    );
});

function MoreOptionsButton() {
    const store = useMeetingStore();

    return (
        <Popover>
            <TooltipView
                trigger={
                    <PopoverTrigger asChild>
                        <MeetingControlButton
                            icon={MoreVertical}
                            label="More options"
                            variant="default"
                        />
                    </PopoverTrigger>
                }
                content="More options"
            />
            <PopoverContent
                align="end"
                side="top"
                sideOffset={16}
                className="w-[240px] p-1.5 bg-[var(--meeting-popover-bg)] border !border-[var(--meeting-popover-border)] backdrop-blur-2xl rounded-[var(--meeting-popover-radius)] shadow-2xl"
            >
                <div className="flex flex-col gap-0.5">
                    <Observer>
                        {() => (
                            <MeetingMenuButton
                                icon={store.screenShareStore.isScreenSharing ? MonitorX : MonitorUp}
                                label={store.screenShareStore.isScreenSharing ? "Stop sharing" : "Share screen"}
                                onClick={() => store.screenShareStore.toggleScreenShare()}
                                variant={store.screenShareStore.isScreenSharing ? "default-active" : "default"}
                            />
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <MeetingMenuButton
                                icon={store.mediaStore.pipState.isPiPActive ? PictureInPicture2 : PictureInPicture}
                                label={store.mediaStore.pipState.isPiPActive ? "Exit mini player" : "Mini player"}
                                onClick={() => store.mediaStore.togglePiP()}
                                variant={store.mediaStore.pipState.isPiPActive ? "default-active" : "default"}
                            />
                        )}
                    </Observer>
                </div>
            </PopoverContent>
        </Popover>
    );
}

function ChatButton({ isOpen, unreadCount, onToggle }: { isOpen: boolean; unreadCount: number; onToggle: () => void }) {
    return (
        <div className="relative">
            <MeetingControl
                icon={MessageSquare}
                label={isOpen ? "Hide chat" : "Show chat"}
                onClick={onToggle}
                variant={isOpen ? "default-active" : "default"}
            />
            {unreadCount > 0 && !isOpen && (
                <span className={cn(
                    "absolute -top-1 -right-1 flex size-6 items-center justify-center",
                    "rounded-full text-xs font-bold",
                    "bg-[var(--color-destructive-500)] text-white",
                )}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </div>
    );
}