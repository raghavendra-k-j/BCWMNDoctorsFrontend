import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover/popover-view";
import { BREAKPOINT_SM } from "@/ui/utils/breakpoints";
import { cn } from "@/ui/utils/cn";
import { MessageSquare, Mic, MicOff, MonitorUp, MonitorX, MoreVertical, Phone, PictureInPicture, PictureInPicture2, Settings, Users, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMediaQuery } from "react-responsive";
import { useMeetingStore } from "../context";
import { MeetingButton, meetingButtonVariants, MeetingControlsDivider, MeetingControlsGroup, MeetingMenuButton } from "./meeting-control-button";

export function MeetingControls({ className }: { className?: string }) {
    const store = useMeetingStore();
    const isSmallScreen = useMediaQuery({ maxWidth: BREAKPOINT_SM - 1 });

    return (
        <div
            className={cn(
                "flex items-center justify-center gap-2 sm:gap-3",
                "px-3 sm:px-4 py-2 sm:py-3",
                "bg-(--meeting-controls-bg)",
                className
            )}
        >

            {/* Mic and Camera Group */}
            <MeetingControlsGroup>
                {/* Mic Button */}
                <Observer>
                    {() => (
                        <MeetingButton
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
                        <MeetingButton
                            icon={store.mediaStore.isVideoMuted ? VideoOff : Video}
                            label={store.mediaStore.isVideoMuted ? "Turn on camera" : "Turn off camera"}
                            onClick={() => store.mediaStore.toggleCamera()}
                            variant={store.mediaStore.isVideoMuted ? "destructive-soft" : "default"}
                        />
                    )}
                </Observer>
            </MeetingControlsGroup>

            <MeetingControlsDivider />

            {/* Share and PIP */}
            <MeetingControlsGroup>
                {!isSmallScreen && (
                    <>
                        {/* Share Screen */}
                        <Observer>
                            {() => (
                                <MeetingButton
                                    icon={store.screenShareStore.isScreenSharing ? MonitorX : MonitorUp}
                                    label={store.screenShareStore.isScreenSharing ? "Stop sharing" : "Share screen"}
                                    onClick={() => store.screenShareStore.toggleScreenShare()}
                                    variant={store.screenShareStore.isScreenSharing ? "default-active" : "default"} />
                            )}
                        </Observer>

                        {/* Picture in Picture */}
                        <Observer>
                            {() => (
                                <MeetingButton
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
                <Observer>
                    {() => (
                        <ChatButton
                            isOpen={store.isChatPanelOpen}
                            unreadCount={store.chatUnreadCount}
                            onToggle={() => store.toggleChat()}
                        />
                    )}
                </Observer>

                {/* Participants Button */}
                <Observer>
                    {() => (
                        <MeetingButton
                            icon={Users}
                            label={store.isParticipantsPanelOpen ? "Hide participants" : "Show participants"}
                            onClick={() => store.toggleParticipants()}
                            variant={store.isParticipantsPanelOpen ? "default-active" : "default"}
                        />
                    )}
                </Observer>

                {/* Settings Button */}
                <Observer>
                    {() => (<MeetingButton
                        icon={Settings}
                        label="Settings"
                        onClick={() => store.toggleSettings()}
                        variant={store.isSettingsPanelOpen ? "default-active" : "default"}
                    />)}
                </Observer>

                {/* More Options for Small Screen */}
                {isSmallScreen && (<MoreOptionsButton />)}
            </MeetingControlsGroup>

            <MeetingControlsDivider />

            {/* Leave Button */}
            <MeetingButton
                icon={Phone}
                label="Leave meeting"
                onClick={() => store.sessionStore.leaveMeeting()}
                variant="destructive"
            />
        </div>
    );
}

function MoreOptionsButton() {
    const store = useMeetingStore();

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="More options"
                    className={cn(meetingButtonVariants({ variant: "default" }))}
                >
                    <MoreVertical className="w-5 h-5" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                side="top"
                sideOffset={12}
                className={cn(
                    "w-auto min-w-[220px] p-2",
                    "bg-(--meeting-popover-bg)",
                    "backdrop-blur-(--meeting-popover-backdrop)",
                    "border-(--meeting-popover-border)"
                )}
            >
                <div className="flex flex-col gap-1">
                    <Observer>
                        {() => (
                            <MeetingMenuButton
                                icon={store.screenShareStore.isScreenSharing ? MonitorX : MonitorUp}
                                label={store.screenShareStore.isScreenSharing ? "Stop sharing" : "Share screen"}
                                onClick={() => store.screenShareStore.toggleScreenShare()}
                                isActive={store.screenShareStore.isScreenSharing}
                                variant={store.screenShareStore.isScreenSharing ? "destructive-soft" : "default"}
                            />
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <MeetingMenuButton
                                icon={store.mediaStore.pipState.isPiPActive ? PictureInPicture2 : PictureInPicture}
                                label={store.mediaStore.pipState.isPiPActive ? "Exit mini player" : "Mini player"}
                                onClick={() => store.mediaStore.togglePiP()}
                                isActive={store.mediaStore.pipState.isPiPActive}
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
            <MeetingButton
                icon={MessageSquare}
                label={isOpen ? "Hide chat" : "Show chat"}
                onClick={onToggle}
                variant={isOpen ? "default-active" : "default"}
            />
            {unreadCount > 0 && !isOpen && (
                <span className={cn(
                    "absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center",
                    "rounded-full text-[10px] font-bold",
                    "bg-(--meeting-chat-badge-bg)",
                    "text-(--meeting-chat-badge-text)",
                    "ring-2 ring-(--meeting-chat-badge-ring)"
                )}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </div>
    );
}