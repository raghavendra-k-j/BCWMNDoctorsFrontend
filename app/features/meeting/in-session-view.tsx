/// <reference path="./types.d.ts" />

import { Observer } from "mobx-react-lite";
import type { MeetingUser } from "./client/meeting-client";
import { MeetingControls } from "./components";
import { useMeetingStore } from "./context";
import { useEffect } from "react";

export function InSessionView() {
    const store = useMeetingStore();
    return (
        <div className="flex flex-col h-full w-full bg-meeting-main overflow-hidden">
            <MainContainer />
            <MeetingControls />
        </div>
    );
}

function MainContainer() {
    const store = useMeetingStore();
    return (<div className="flex-1 min-h-0 w-full flex gap-4 px-4 pt-4 meeting-main-container">
        <MeetingStreamArea />
    </div>);
}



function MeetingStreamArea() {
    const store = useMeetingStore();

    useEffect(() => {
        store.loadExistingScreenShares();
    }, []);

    return (
        <div className="flex flex-col gap-4">
            {/* Meeting users grid */}
            <Observer>
                {() => {
                    const meetingUsers = store.meetingUsers;
                    return (
                        <div className="grid grid-cols-12 gap-6">
                            {meetingUsers.map(user => (
                                <MeetingUserVideo key={user.id} user={user} />
                            ))}
                        </div>
                    );
                }}
            </Observer>

            {/* Your own screen share elements (hidden, used only for capturing) */}
            <div className="hidden">
                <video id="screen-share-content-video" height="1080" width="1920" />
                <canvas id="screen-share-content-canvas" height="1080" width="1920" />
            </div>

            {/* Container for viewing OTHER people's screen shares */}
            <Observer>
                {() => (
                    <video-player-container className="share-view-container w-full">
                    </video-player-container>
                )}
            </Observer>
        </div>
    );
}


function MeetingUserVideo({ user }: { user: MeetingUser }) {
    return (
        <div className="size-64 col-span-4 rounded-lg bg-surface">
            {user.name}
        </div>
    );
}




