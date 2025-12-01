/// <reference path="../types.d.ts" />

import { Observer } from "mobx-react-lite";
import React from "react";
import { useMeetingStore } from "../context";
import { GridLayout, Simple2UserLayout, SpotlightLayout } from "./meeting-layouts";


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
