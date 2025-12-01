import { logger } from "@/core/utils/logger";
import { Avatar } from "@/ui/components/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, Pin, PinOff, WifiOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { forwardRef, useEffect, useRef } from "react";
import type { MeetingUser } from "../client/meeting-client";
import { useMeetingStore } from "../context";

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
    isSelf,
    isActiveSpeaker = false
}: {
    name: string;
    isMicOn: boolean;
    isSelf: boolean;
    isActiveSpeaker?: boolean;
}) => {
    return (
        <div className={cn(
            "absolute bottom-3 left-3 max-w-[calc(100%-24px)] z-10 flex items-center rounded-full overflow-hidden border shadow-sm backdrop-blur-md transition-all duration-200",
            isActiveSpeaker
                ? "border-green-500/50 bg-green-950/40 shadow-[0_0_12px_-2px_rgba(34,197,94,0.6)]"
                : "border-white/10 bg-black/40"
        )}>
            <div className={cn(
                "flex items-center justify-center size-8 transition-colors duration-200",
                isActiveSpeaker ? "text-green-400" : "text-white"
            )}>
                {isMicOn ? (
                    <div className="relative flex items-center justify-center">
                        {isActiveSpeaker && (
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 duration-1000" />
                        )}
                        <Mic className="size-4 relative z-10" />
                    </div>
                ) : (
                    <MicOff className="size-4" />
                )}
            </div>

            <div className="flex items-center h-8 pr-3 min-w-0">
                <span className={cn(
                    "text-sm font-medium truncate shadow-black/50 drop-shadow-sm transition-colors duration-200",
                    isActiveSpeaker ? "text-green-100" : "text-white"
                )}>
                    {name} {isSelf && "(You)"}
                </span>
            </div>
        </div>
    );
};

export function MeetingUserVideo({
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

            <Observer>
                {() => (
                    <MeetingUserNameOverlay
                        name={user.name}
                        isMicOn={user.isMicOn}
                        isSelf={store.sessionStore.currentMeetingUserId === user.id}
                        isActiveSpeaker={store.sessionStore.activeSpeakerIds.includes(user.id)}
                    />
                )}
            </Observer>
        </div>
    );
}
