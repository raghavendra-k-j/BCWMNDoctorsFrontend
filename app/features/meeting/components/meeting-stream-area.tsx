/// <reference path="../types.d.ts" />

import { logger } from "@/core/utils/logger";
import { Avatar } from "@/ui/components/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, Pin, PinOff, WifiOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { forwardRef, useEffect, useRef } from "react";
import type { MeetingUser } from "../client/meeting-client";
import { useMeetingStore } from "../context";


export function MeetingStreamArea() {
    const store = useMeetingStore();
    const { screenShareStore, sessionStore } = store;
    return (
        <Observer>
            {() => {
                const pinnedUserId = sessionStore.pinnedUserId;
                const isScreenSharing = screenShareStore.isScreenSharing;
                const activeShareUserId = screenShareStore.activeShareUserId;
                const meetingUsers = store.meetingUsers;

                const isSpotlightMode = isScreenSharing || activeShareUserId !== null || pinnedUserId !== null;

                if (isSpotlightMode) {
                    return (
                        <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
                            <SpotlightLayout
                                pinnedUserId={pinnedUserId}
                                isScreenSharing={isScreenSharing}
                                activeShareUserId={activeShareUserId}
                                meetingUsers={meetingUsers}
                            />
                        </div>
                    );
                }
                return (
                    <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
                        <GridLayout meetingUsers={meetingUsers} />
                    </div>
                );
            }}
        </Observer>
    );
}

function GridLayout({ meetingUsers }: { meetingUsers: MeetingUser[] }) {
    const count = meetingUsers.length;

    // Determine grid columns and rows based on participant count
    let gridClass = "grid-cols-1 grid-rows-1";
    if (count === 2) gridClass = "grid-cols-1 md:grid-cols-2 grid-rows-2 md:grid-rows-1";
    else if (count >= 3 && count <= 4) gridClass = "grid-cols-2 grid-rows-2";
    else if (count >= 5 && count <= 6) gridClass = "grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2";
    else if (count >= 7 && count <= 9) gridClass = "grid-cols-3 grid-rows-3";
    else if (count >= 10 && count <= 12) gridClass = "grid-cols-3 md:grid-cols-4 grid-rows-4 md:grid-rows-3";
    else if (count >= 13 && count <= 16) gridClass = "grid-cols-4 grid-rows-4";
    else if (count > 16) gridClass = "grid-cols-4 md:grid-cols-5 grid-rows-4 md:grid-rows-5"; // Fallback for larger meetings

    return (
        <div className={cn("grid gap-4 w-full h-full", gridClass)}>
            {meetingUsers.map(user => (
                <div key={user.id} className="w-full h-full min-h-0 min-w-0">
                    <MeetingUserVideo user={user} className="w-full h-full" />
                </div>
            ))}
        </div>
    );
}

function SpotlightLayout({
    pinnedUserId,
    isScreenSharing,
    activeShareUserId,
    meetingUsers
}: {
    pinnedUserId: number | null;
    isScreenSharing: boolean;
    activeShareUserId: number | null;
    meetingUsers: MeetingUser[];
}) {
    const store = useMeetingStore();

    let spotlightContent: React.ReactNode = null;
    let spotlightUserId: number | null = null;

    const pinnedUser = pinnedUserId ? meetingUsers.find(u => u.id === pinnedUserId) : null;

    if (pinnedUser) {
        spotlightContent = <MeetingUserVideo user={pinnedUser} className="w-full h-full" isSpotlight />;
        spotlightUserId = pinnedUserId;
    } else if (isScreenSharing) {
        const useVideo = store.meetingClient.isScreenSharingWithVideoElement();
        spotlightContent = (
            <DomElementRenderer
                element={useVideo ? store.screenShareStore.localVideoElement : store.screenShareStore.localCanvasElement}
                className="w-full h-full object-contain bg-black rounded-xl overflow-hidden"
            />
        );
    } else if (activeShareUserId) {
        spotlightContent = (
            <DomElementRenderer
                element={store.screenShareStore.remoteContainerElement}
                className="w-full h-full object-contain bg-black rounded-xl overflow-hidden"
            />
        );
        spotlightUserId = activeShareUserId;
    }

    const stripUsers = meetingUsers.filter(u => {
        if (spotlightUserId) {
            return u.id !== spotlightUserId;
        }
        return true;
    });

    return (
        <div className="flex flex-col lg:flex-row gap-4 p-4 w-full h-full overflow-hidden">
            <div className="flex-1 min-h-0 min-w-0 p-[6px] rounded-[18px] border border-white/10 bg-white/5 backdrop-blur-sm shadow-[0_0_50px_rgba(var(--primary-rgb),0.3)]">
                <div className="w-full h-full rounded-xl overflow-hidden bg-black ring-1 ring-white/10">
                    {spotlightContent}
                </div>
            </div>
            {stripUsers.length > 0 && (
                <div className="meeting-scrollbar flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:overflow-x-hidden p-1 max-h-[150px] lg:max-h-full lg:w-[250px] shrink-0">
                    {stripUsers.map(user => (
                        <div key={user.id} className="flex-shrink-0 w-[200px] h-[120px] lg:w-full lg:h-[150px]">
                            <MeetingUserVideo user={user} className="w-full h-full" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export const MeetingUserVideoTileAvatar = ({
    meetingUserId,
    meetingUserName,
    meetingUserProfilePictureURL,
    className
}: {
    meetingUserId: number;
    meetingUserName: string;
    meetingUserProfilePictureURL?: string;
    className?: string;
}) => {
    return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-900">
            <Avatar
                id={String(meetingUserId)}
                name={meetingUserName}
                imageUrl={meetingUserProfilePictureURL}
                className={className}
            />
        </div>
    );
};

export const VideoTileButton = ({
    icon: Icon,
    label,
    onClick,
    isActive = false,
    className
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: (e: React.MouseEvent) => void;
    isActive?: boolean;
    className?: string;
}) => {
    return (
        <div className={cn(
            "transition-all duration-200 z-10",
            className
        )}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        type="button"
                        onClick={onClick}
                        className={cn(
                            "flex items-center justify-center size-8 rounded-full backdrop-blur-md transition-all duration-200 border cursor-pointer",
                            isActive
                                ? "bg-white text-black border-transparent shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                                : "bg-black/40 text-white border-white/10 hover:bg-white hover:text-black hover:border-transparent hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]"
                        )}
                    >
                        <Icon className="size-4" />
                    </button>
                </TooltipTrigger>
                <TooltipContent>
                    {label}
                </TooltipContent>
            </Tooltip>
        </div>
    );
};

export const FailOverBadge = () => {
    return (
        <div className="absolute top-3 left-3 z-20">
            <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-red-500/90 text-white backdrop-blur-md shadow-lg animate-pulse">
                <WifiOff className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Reconnecting</span>
            </div>
        </div>
    );
};

export const MeetingUserVideoTileVideo = forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
    return (
        <video-player-container
            ref={ref}
            style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
            {...props}
        />
    );
});
MeetingUserVideoTileVideo.displayName = "MeetingUserVideoTileVideo";

export const MeetingUserNameOverlay = ({
    name,
    isMicOn,
    isSelf
}: {
    name: string;
    isMicOn: boolean;
    isSelf: boolean;
}) => {
    return (
        <div className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] z-10 flex items-center rounded-full overflow-hidden border border-white/10 shadow-sm backdrop-blur-md bg-black/40">
            <div className="flex items-center justify-center size-8 text-white transition-colors duration-200">
                {isMicOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
            </div>

            <div className="flex items-center h-8 pr-3 min-w-0">
                <span className="text-sm font-medium text-white truncate shadow-black/50 drop-shadow-sm">
                    {name} {isSelf && "(You)"}
                </span>
            </div>
        </div>
    );
};

function MeetingUserVideo({ user, className, isSpotlight = false }: { user: MeetingUser; className?: string; isSpotlight?: boolean }) {
    const store = useMeetingStore();
    const containerRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!user.isVideoOn || !containerRef.current) {
            return;
        }
        const meetingClient = store.meetingClient;
        let attachedVideoElement: HTMLElement | null = null;
        const renderVideo = async () => {
            try {
                const quality = isSpotlight ? 3 : 1;
                attachedVideoElement = await meetingClient.attachVideo(user.id, quality);
                if (containerRef.current) {
                    containerRef.current.innerHTML = '';
                    containerRef.current.appendChild(attachedVideoElement);
                }
            }
            catch (error) {
                logger.error(`Failed to attach video for user ${user.id}`, error);
            }
        };
        renderVideo();
        return () => {
            if (attachedVideoElement) {
                attachedVideoElement.remove();
            }
            meetingClient.detachVideo(user.id).catch((err) => {
                logger.warn(`Failed to detach video for user ${user.id}`, err);
            });
        };
    }, [user.id, user.isVideoOn, store.meetingClient, isSpotlight]);

    const isPinned = store.sessionStore.pinnedUserId === user.id;

    const handlePinToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isPinned) {
            store.sessionStore.setPinnedUser(null);
        } else {
            store.sessionStore.setPinnedUser(user.id);
        }
    };

    return (
        <div className={cn(
            "meeting-user-video group relative overflow-hidden rounded-xl border border-white/10 bg-black/40 transition-all duration-300",
            isSpotlight ? "is-spotlight shadow-2xl" : "hover:border-white/30 hover:shadow-lg",
            className
        )}>
            <Observer>
                {() => {
                    if (user.isVideoOn) {
                        return (
                            <MeetingUserVideoTileVideo ref={containerRef} />
                        );
                    } else {
                        return (
                            <MeetingUserVideoTileAvatar
                                meetingUserId={user.id}
                                meetingUserName={user.name}
                                className={cn(
                                    "shadow-xl ring-4 ring-white/5",
                                    isSpotlight ? "w-32 h-32 text-4xl" : "w-20 h-20 text-2xl"
                                )}
                            />
                        );
                    }
                }}
            </Observer>

            {user.isInFailover && <FailOverBadge />}

            <VideoTileButton
                icon={isPinned ? PinOff : Pin}
                label={isPinned ? "Unpin" : "Pin"}
                onClick={handlePinToggle}
                isActive={isPinned}
                className="absolute top-3 right-3"
            />

            <MeetingUserNameOverlay
                name={user.name}
                isMicOn={user.isMicOn}
                isSelf={store.sessionStore.currentMeetingUserId === user.id}
            />
        </div>
    );
}

interface DomElementRendererProps {
    element: HTMLElement;
    className?: string;
    id?: string;
}

export function DomElementRenderer({ element, className, id }: DomElementRendererProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !element) return;

        element.style.display = 'block';
        element.style.width = '100%';
        element.style.height = '100%';

        container.appendChild(element);
        return () => {
            if (container.contains(element)) {
                container.removeChild(element);
            }
        };
    }, [element]);
    return <div ref={containerRef} className={className} id={id} />;
};
