import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { MeetingContext, useMeetingStore } from "./context";
import { InSessionView } from "./in-session-view";
import { PostSessionView } from "./post-session-view";
import { PreSessionView } from "./pre-session-view";
import { MeetingStore } from "./store";
import { CurrentState } from "./types";


export default function MeetingView() {
    const params = useParams<{ meetingLink: string }>();
    const meetingLink = params.meetingLink;
    if (!meetingLink) {
        throw new Error("meetingLink is required");
    }

    const storeRef = useRef<MeetingStore | null>(null);
    if (!storeRef.current || storeRef.current.startOptions.meetingLink !== meetingLink) {
        storeRef.current = new MeetingStore({
            startOptions: {
                meetingLink: meetingLink,
            }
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
                        return (
                            <div className="flex flex-col items-center justify-center h-full bg-neutral-900 text-white">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500 mb-4"></div>
                                <p className="text-neutral-400 animate-pulse">Loading meeting details...</p>
                            </div>
                        );
                    }
                    else if (store.initLoadState.isError) {
                        const appError = store.initLoadState.error;
                        return (
                            <div className="flex flex-col items-center justify-center h-full bg-neutral-900 text-white p-6 text-center">
                                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">Unable to join</h3>
                                <p className="text-neutral-400 max-w-md">{appError.message}</p>
                            </div>
                        );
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
                switch (store.currentState) {
                    case CurrentState.PRE_SESSION:
                        return <PreSessionView />;
                    case CurrentState.IN_SESSION:
                        return <InSessionView />;
                    case CurrentState.POST_SESSION:
                        return <PostSessionView />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}