import { cn } from "@/ui/utils/cn";
import React, { useState } from "react";
import type { MeetingUser } from "../client/meeting-client";
import { useMeetingStore } from "../context";
import { DomElementRenderer } from "./dom-element-renderer";
import { DraggableMiniPlayer } from "./draggable-mini-player";
import { MeetingUserVideo } from "./meeting-user-video";

export function GridLayout({ meetingUsers }: { meetingUsers: MeetingUser[] }) {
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

export function Simple2UserLayout({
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

export function SpotlightLayout({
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
