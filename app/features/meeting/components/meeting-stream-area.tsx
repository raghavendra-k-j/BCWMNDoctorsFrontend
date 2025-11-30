/// <reference path="../types.d.ts" />

import { logger } from "@/core/utils/logger";
import { Avatar } from "@/ui/components/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { ArrowLeftRight, Mic, MicOff, Pin, PinOff, WifiOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import type { MeetingUser } from "../client/meeting-client";
import { useMeetingStore } from "../context";

// Register GSAP plugin
gsap.registerPlugin(Draggable);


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
                const currentUserId = sessionStore.currentMeetingUserId;

                // Determine if we should use the simple 2-user layout
                const hasScreenShare = isScreenSharing || activeShareUserId !== null;
                const hasPin = pinnedUserId !== null;
                const isSimple2UserMode = meetingUsers.length === 2 && !hasScreenShare && !hasPin;

                if (isSimple2UserMode) {
                    return (
                        <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
                            <Simple2UserLayout
                                meetingUsers={meetingUsers}
                                currentUserId={currentUserId}
                            />
                        </div>
                    );
                }

                const isSpotlightMode = hasScreenShare || hasPin;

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

function Simple2UserLayout({
    meetingUsers,
    currentUserId
}: {
    meetingUsers: MeetingUser[];
    currentUserId: number | null;
}) {
    // State to track which user is in main view (true = self is main, false = remote is main)
    const [isSelfInMainView, setIsSelfInMainView] = useState(false);

    // Separate self from remote user
    const selfUser = meetingUsers.find(u => u.id === currentUserId);
    const remoteUser = meetingUsers.find(u => u.id !== currentUserId);

    if (!selfUser || !remoteUser) {
        // Fallback to grid if we can't find both users
        return <GridLayout meetingUsers={meetingUsers} />;
    }

    // Determine which user goes where based on state
    const mainUser = isSelfInMainView ? selfUser : remoteUser;
    const miniUser = isSelfInMainView ? remoteUser : selfUser;

    const handleSwapViews = () => {
        setIsSelfInMainView(!isSelfInMainView);
    };

    return (
        <div className="relative w-full h-full">
            {/* Full screen user */}
            <div className="absolute inset-0 p-4">
                <MeetingUserVideo
                    user={mainUser}
                    className="w-full h-full"
                    hidePin={true}
                />
            </div>

            {/* Draggable mini player */}
            <DraggableMiniPlayer
                user={miniUser}
                onSwapViews={handleSwapViews}
                isSelfInMini={!isSelfInMainView}
            />
        </div>
    );
}

function DraggableMiniPlayer({
    user,
    onSwapViews,
    isSelfInMini
}: {
    user: MeetingUser;
    onSwapViews: () => void;
    isSelfInMini: boolean;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (!containerRef.current) return;

        const element = containerRef.current;
        const parent = element.parentElement;
        if (!parent) return;

        // Responsive sizing based on screen width
        const getResponsiveSize = () => {
            const screenWidth = window.innerWidth;
            if (screenWidth < 640) { // Mobile (sm breakpoint)
                return { width: 120, height: 90, padding: 8 };
            } else if (screenWidth < 768) { // Small tablet (md breakpoint)
                return { width: 160, height: 120, padding: 12 };
            } else if (screenWidth < 1024) { // Tablet (lg breakpoint)
                return { width: 200, height: 150, padding: 12 };
            } else { // Desktop
                return { width: 280, height: 180, padding: 16 };
            }
        };

        const setupDraggable = () => {
            const { width: miniPlayerWidth, height: miniPlayerHeight, padding } = getResponsiveSize();
            const parentWidth = parent.clientWidth;
            const parentHeight = parent.clientHeight;

            // Set initial position (bottom-right with padding)
            gsap.set(element, {
                x: parentWidth - miniPlayerWidth - padding,
                y: parentHeight - miniPlayerHeight - padding
            });

            // Create GSAP Draggable instance with corner snapping
            const draggableInstance = Draggable.create(element, {
                type: "x,y",
                edgeResistance: 0.65,
                bounds: parent,
                inertia: true,
                onDragStart: () => setIsDragging(true),
                onDragEnd: function () {
                    setIsDragging(false);

                    // Snap to nearest corner after drag ends
                    const { width, height, padding: currentPadding } = getResponsiveSize();
                    const parentRect = parent.getBoundingClientRect();

                    const currentX = this.x;
                    const currentY = this.y;

                    // Define 4 corner positions
                    const corners = [
                        { x: currentPadding, y: currentPadding, name: 'top-left' },
                        { x: parentRect.width - width - currentPadding, y: currentPadding, name: 'top-right' },
                        { x: currentPadding, y: parentRect.height - height - currentPadding, name: 'bottom-left' },
                        { x: parentRect.width - width - currentPadding, y: parentRect.height - height - currentPadding, name: 'bottom-right' }
                    ];

                    // Find nearest corner
                    let nearestCorner = corners[0];
                    let minDistance = Infinity;

                    corners.forEach(corner => {
                        const distance = Math.sqrt(
                            Math.pow(currentX - corner.x, 2) +
                            Math.pow(currentY - corner.y, 2)
                        );
                        if (distance < minDistance) {
                            minDistance = distance;
                            nearestCorner = corner;
                        }
                    });

                    // Animate to nearest corner
                    gsap.to(element, {
                        x: nearestCorner.x,
                        y: nearestCorner.y,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            })[0];

            return draggableInstance;
        };

        let draggableInstance = setupDraggable();

        // Handle window resize
        const handleResize = () => {
            if (!parent) return;

            // Kill existing draggable
            if (draggableInstance) {
                draggableInstance.kill();
            }

            // Recreate with new size
            draggableInstance = setupDraggable();
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (draggableInstance) {
                draggableInstance.kill();
            }
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="absolute z-50 cursor-grab active:cursor-grabbing
                       w-[120px] h-[90px]
                       sm:w-[160px] sm:h-[120px]
                       md:w-[200px] md:h-[150px]
                       lg:w-[280px] lg:h-[180px]"
            style={{
                touchAction: 'none'
            }}
        >
            <div className={cn(
                "relative w-full h-full rounded-lg sm:rounded-xl overflow-hidden shadow-2xl ring-1 sm:ring-2 transition-all duration-200",
                isDragging ? "ring-white/60 shadow-3xl" : "ring-white/20 hover:ring-white/40"
            )}>
                <MeetingUserVideo
                    user={user}
                    className="w-full h-full"
                    hidePin={true}
                    isMiniPlayer={true}
                />

                {/* Drag indicator - hidden on mobile */}
                <div className="hidden sm:block absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-white/30 rounded-full pointer-events-none" />

                {/* Swap button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onSwapViews();
                            }}
                            className="absolute bottom-2 right-2 flex items-center justify-center size-7 sm:size-8 rounded-full backdrop-blur-md transition-all duration-200 border bg-black/40 text-white border-white/10 hover:bg-white hover:text-black hover:border-transparent hover:shadow-[0_0_10px_rgba(255,255,255,0.2)] z-10"
                        >
                            <ArrowLeftRight className="size-3 sm:size-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[60]" sideOffset={5}>
                        {isSelfInMini ? "Show yourself in main view" : "Show remote in main view"}
                    </TooltipContent>
                </Tooltip>
            </div>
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

function MeetingUserVideo({
    user,
    className,
    isSpotlight = false,
    hidePin = false,
    isMiniPlayer = false
}: {
    user: MeetingUser;
    className?: string;
    isSpotlight?: boolean;
    hidePin?: boolean;
    isMiniPlayer?: boolean;
}) {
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
                                    isSpotlight ? "w-32 h-32 text-4xl" :
                                        isMiniPlayer ? "w-12 h-12 text-lg sm:w-16 sm:h-16 sm:text-xl" : "w-20 h-20 text-2xl"
                                )}
                            />
                        );
                    }
                }}
            </Observer>

            {user.isInFailover && <FailOverBadge />}

            {!hidePin && (
                <VideoTileButton
                    icon={isPinned ? PinOff : Pin}
                    label={isPinned ? "Unpin" : "Pin"}
                    onClick={handlePinToggle}
                    isActive={isPinned}
                    className="absolute top-3 right-3"
                />
            )}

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
