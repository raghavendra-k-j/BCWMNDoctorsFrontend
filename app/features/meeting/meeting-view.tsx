import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MeetingContext, useMeetingStore } from "./context";
import { InSessionView } from "./in-session-view";
import "./meeting-styles.css";
import { PostSessionView } from "./post-session-view";
import { PreSessionView } from "./pre-session-view";
import { MeetingStore } from "./store";
import { TestInSessionView } from "./test-in-session-view";
import { CurrentState, type MeetingViewProps } from "./types";


export default function MeetingView(props: MeetingViewProps) {
    const storeRef = useRef<MeetingStore | null>(null);
    if (!storeRef.current || storeRef.current.startOptions.meetingLink !== props.meetingLink) {
        storeRef.current = new MeetingStore({
            startOptions: {
                meetingLink: props.meetingLink,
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
                // if(true) {
                //     return <TestInSessionView />;
                // }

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