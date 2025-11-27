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
                        return (<div>Loading meeting details...</div>);
                    }
                    else if (store.initLoadState.isError) {
                        const appError = store.initLoadState.error;
                        return (<div>Error loading meeting details: {appError.message}</div>);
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
    return (<Observer>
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
    </Observer>);
}