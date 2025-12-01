import { Observer } from "mobx-react-lite";
import React, { useEffect, useRef } from "react";
import { ZoomMeetingClient } from "./client/zoom-meeting-client";
import { MeetingContext, useMeetingStore } from "./context";
import { InSessionView } from "./in-session-view";
import { PostSessionView } from "./post-session-view";
import { PreSessionView } from "./pre-session-view";
import { MeetingStore } from "./store";
import { CurrentMeetingState, type MeetingViewProps } from "./types";
import { PreJoinChecks } from "./pre-join-checks";
import { hasCompletedPreJoinChecks } from "./pre-join-storage";
import { MockMeetingClient } from "./client/mock-meeting-client";

export default function MeetingView(props: MeetingViewProps) {
    const storeRef = useRef<MeetingStore | null>(null);
    if (!storeRef.current || storeRef.current.startOptions.meetingLink !== props.meetingLink) {
        const meetingClient = new MockMeetingClient();
        storeRef.current = new MeetingStore({
            startOptions: {
                meetingLink: props.meetingLink,
            },
            meetingClient: meetingClient,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initLoadState.isInit) {
            store.loadMeetingDetails();
        }
    }, [store]);

    return (
        <MeetingContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.initLoadState.isLoading) {
                        return (<div>Loading ...</div>);
                    }
                    else if (store.initLoadState.isError) {
                        const appError = store.initLoadState.error;
                        return (<div>Error: {appError.message}</div>);
                    }
                    else if (store.initLoadState.isLoaded) {
                        return <LoadedView />;
                    }
                    return null;
                }}
            </Observer>
        </MeetingContext.Provider>
    );
}

function LoadedView() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                // Check if we're in PRE_SESSION state and should show pre-join checks
                if (store.currentMeetingState === CurrentMeetingState.PRE_SESSION) {
                    return <PreSessionViewWithChecks />;
                }

                switch (store.currentMeetingState) {
                    case CurrentMeetingState.IN_SESSION:
                        return <InSessionView />;
                    case CurrentMeetingState.POST_SESSION:
                        return <PostSessionView />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}

function PreSessionViewWithChecks() {
    const store = useMeetingStore();
    const [showPreJoinChecks, setShowPreJoinChecks] = React.useState(true);
    const [isCheckingStorage, setIsCheckingStorage] = React.useState(true);

    React.useEffect(() => {
        // Check localStorage on mount
        const hasCompleted = hasCompletedPreJoinChecks();
        setShowPreJoinChecks(!hasCompleted);
        setIsCheckingStorage(false);
    }, []);

    const handlePreJoinComplete = () => {
        setShowPreJoinChecks(false);
        // Optionally auto-join after checks
        // store.sessionStore.joinMeeting();
    };

    const handlePreJoinSkip = () => {
        setShowPreJoinChecks(false);
    };

    if (isCheckingStorage) {
        return <div className="meeting-root flex h-screen w-full items-center justify-center">
            <div className="text-white">Loading...</div>
        </div>;
    }

    if (showPreJoinChecks) {
        return (
            <PreJoinChecks
                onComplete={handlePreJoinComplete}
                onSkip={handlePreJoinSkip}
            />
        );
    }

    return <PreSessionView />;
}