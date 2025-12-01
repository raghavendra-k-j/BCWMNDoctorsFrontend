import { Avatar } from "@/ui/components/avatar/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover/popover-view";
import { Separator } from "@/ui/components/separator/separator";
import { Mic, MicOff, MoreVertical, UserMinus, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React from "react";
import { useMeetingStore } from "../context";
import { MeetingMenuButton } from "./meeting-control";
import { PanelCloseButton, PanelContainer, PanelContent, PanelHeader, PanelTitle } from "./panel-container";

export function ParticipantsPanel() {
    const store = useMeetingStore();

    return (
        <PanelContainer>
            <PanelHeader>
                <PanelTitle>Participants</PanelTitle>
                <PanelCloseButton onClick={() => store.toggleParticipants()} />
            </PanelHeader>
            <PanelContent className="p-0">
                <div className="flex flex-col">
                    <Observer>
                        {() => (
                            <>
                                {store.meetingUsers.map((user, index) => {
                                    const isCurrentUser = user.id === store._currentMeetingUser?.id;
                                    return (
                                        <React.Fragment key={user.id}>
                                            <div className="group flex items-center justify-between p-3 hover:bg-white/5 transition-colors">
                                                <div className="flex items-center gap-3 overflow-hidden">
                                                    <Avatar
                                                        id={String(user.id)}
                                                        name={user.name}
                                                        sizeClass="size-10"
                                                        className="shrink-0"
                                                    />
                                                    <div className="flex flex-col overflow-hidden">
                                                        <span className="text-sm font-medium text-white truncate">
                                                            {user.name}
                                                            {isCurrentUser && " (You)"}
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            {!user.isMicOn && <MicOff className="size-3 text-red-400" />}
                                                            {!user.isVideoOn && <VideoOff className="size-3 text-red-400" />}
                                                        </div>
                                                    </div>
                                                </div>

                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <button className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
                                                            <MoreVertical className="size-4" />
                                                        </button>
                                                    </PopoverTrigger>
                                                    <PopoverContent
                                                        align="end"
                                                        side="left"
                                                        sideOffset={8}
                                                        className="w-[240px] p-1.5 bg-[var(--meeting-popover-bg)] border !border-[var(--meeting-popover-border)] backdrop-blur-2xl rounded-[var(--meeting-popover-radius)] shadow-2xl"
                                                    >
                                                        <div className="flex flex-col gap-0.5">
                                                            {(isCurrentUser || user.isMicOn) && (
                                                                <MeetingMenuButton
                                                                    icon={user.isMicOn ? MicOff : Mic}
                                                                    label={user.isMicOn ? "Mute participant" : "Unmute"}
                                                                    onClick={() => {
                                                                        if (isCurrentUser) {
                                                                            store.mediaStore.toggleMic();
                                                                        }
                                                                    }}
                                                                />
                                                            )}
                                                            {(isCurrentUser || user.isVideoOn) && (
                                                                <MeetingMenuButton
                                                                    icon={user.isVideoOn ? VideoOff : Video}
                                                                    label={user.isVideoOn ? "Stop video" : "Start video"}
                                                                    onClick={() => {
                                                                    }}
                                                                />
                                                            )}
                                                            {!isCurrentUser && (
                                                                <MeetingMenuButton
                                                                    icon={UserMinus}
                                                                    label="Remove participant"
                                                                    onClick={() => store.meetingClient.removeUser(user.id)}
                                                                />
                                                            )}
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                            {index < store.meetingUsers.length - 1 && (
                                                <Separator className="bg-white/5" />
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </>
                        )}
                    </Observer>
                </div>
            </PanelContent>
        </PanelContainer>
    );
}
