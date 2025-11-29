/// <reference path="../types.d.ts" />

import { logger } from "@/core/utils/logger";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Pin, PinOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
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

                // Determine if we are in spotlight mode
                // Spotlight mode if: Screen Share is active OR A user is pinned
                const isSpotlightMode = isScreenSharing || activeShareUserId !== null || pinnedUserId !== null;

                if (isSpotlightMode) {
                    return (
                        <SpotlightLayout
                            pinnedUserId={pinnedUserId}
                            isScreenSharing={isScreenSharing}
                            activeShareUserId={activeShareUserId}
                            meetingUsers={meetingUsers}
                        />
                    );
                }

                return <GridLayout meetingUsers={meetingUsers} />;
            }}
        </Observer>
    );
}

function GridLayout({ meetingUsers }: { meetingUsers: MeetingUser[] }) {
    // Simple grid layout logic
    // For 1 user: full
    // For 2 users: split
    // For 3+ users: grid
    const gridCols = meetingUsers.length === 1 ? 'grid-cols-1' :
        meetingUsers.length === 2 ? 'grid-cols-2' :
            'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

    return (
        <div className={cn("meeting-grid-layout", gridCols)}>
            {meetingUsers.map(user => (
                <MeetingUserVideo key={user.id} user={user} className="w-full h-full min-h-[200px]" />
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

    // Determine what goes in the spotlight
    let spotlightContent: React.ReactNode = null;
    let spotlightUserId: number | null = null;

    if (isScreenSharing) {
        // Local screen share
        const useVideo = store.meetingClient.isScreenSharingWithVideoElement();
        spotlightContent = (
            <DomElementRenderer
                element={useVideo ? store.screenShareStore.localVideoElement : store.screenShareStore.localCanvasElement}
                className="w-full h-full object-contain bg-black"
            />
        );
    } else if (activeShareUserId) {
        // Remote screen share
        spotlightContent = (
            <DomElementRenderer
                element={store.screenShareStore.remoteContainerElement}
                className="w-full h-full object-contain bg-black"
            />
        );
        spotlightUserId = activeShareUserId;
    } else if (pinnedUserId) {
        // Pinned user
        const pinnedUser = meetingUsers.find(u => u.id === pinnedUserId);
        if (pinnedUser) {
            spotlightContent = <MeetingUserVideo user={pinnedUser} className="w-full h-full" isSpotlight />;
            spotlightUserId = pinnedUserId;
        }
    }

    // Filter users for the strip (exclude spotlighted user if it's a user spotlight, keep all if screen share)
    const stripUsers = meetingUsers.filter(u => {
        if (pinnedUserId && !isScreenSharing && !activeShareUserId) {
            return u.id !== pinnedUserId;
        }
        return true;
    });

    return (
        <div className="meeting-spotlight-layout">
            <div className="meeting-spotlight-main">
                {spotlightContent}
            </div>
            <div className="meeting-spotlight-strip">
                {stripUsers.map(user => (
                    <div key={user.id} className="flex-shrink-0 w-[200px] h-[120px] lg:w-full lg:h-[150px]">
                        <MeetingUserVideo user={user} className="w-full h-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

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
                // Higher quality for spotlight
                const quality = isSpotlight ? 3 : 1;
                attachedVideoElement = await meetingClient.attachVideo(user.id, quality);
                if (containerRef.current) {
                    containerRef.current.innerHTML = ''; // Clear previous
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
        <div className={cn("meeting-user-video group", isSpotlight && "is-spotlight", className)}>
            <Observer>
                {() => {
                    if (user.isVideoOn) {
                        return (
                            <video-player-container
                                ref={containerRef}
                                style={{ width: '100%', height: '100%', display: 'block' }}
                            />
                        );
                    } else {
                        return (
                            <div className="w-full h-full flex items-center justify-center bg-[#222]">
                                <Avatar
                                    id={user.id.toString()}
                                    name={user.name}
                                    className={cn("text-xl", isSpotlight ? "w-32 h-32 text-4xl" : "w-16 h-16")}
                                />
                            </div>
                        );
                    }
                }}
            </Observer>

            {/* Overlays */}
            <div className="meeting-user-name truncate max-w-[80%]">
                {user.name} {store.sessionStore.currentMeetingUserId === user.id && "(You)"}
            </div>

            {/* Pin Button */}
            <div className="meeting-pin-button">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="bg-black/50 hover:bg-black/70 text-white w-8 h-8 rounded-full"
                            onClick={handlePinToggle}
                        >
                            {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {isPinned ? "Unpin" : "Pin"}
                    </TooltipContent>
                </Tooltip>
            </div>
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

        // Ensure element is visible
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
