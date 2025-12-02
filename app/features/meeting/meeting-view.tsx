import type { AppError } from "@/core/error/app-error";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MockMeetingClient } from "./client/mock-meeting-client";
import { MeetingButton } from "./components/button";
import { MeetingErrorView } from "./components/meeting-error-view";
import { MeetingContext, useMeetingStore } from "./context";
import { PostSessionView } from "./post-session-view";
import { PreSessionView } from "./pre-session-view";
import { MeetingStore } from "./store";
import { type MeetingViewProps } from "./types";

//#region Main Meeting View
export default function MeetingView(props: MeetingViewProps) {
    const storeRef = useRef<MeetingStore | null>(null);
    if (!storeRef.current || storeRef.current.meetingLink !== props.meetingLink) {
        const meetingClient = new MockMeetingClient();
        storeRef.current = new MeetingStore({
            meetingLink: props.meetingLink,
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
                        return <MeetingLoadingView />;
                    }
                    else if (store.initLoadState.isError) {
                        return <MeetingInitErrorView
                            appError={store.initLoadState.error}
                        />;
                    }
                    else if (store.initLoadState.isLoaded) {
                        return <MeetingStateHandlerView />;
                    }
                    return null;
                }}
            </Observer>
        </MeetingContext.Provider>
    );
}
//#endregion

//#region Content Switcher
function MeetingStateHandlerView() {
    const store = useMeetingStore();
    return (
        <Observer>
            {() => {
                const meetingDetails = store.meetingDetails;
                const apptStatus = meetingDetails.apptStatus;
                switch (apptStatus.value) {
                    case ApptStatus.CANCELLED.value:
                        return <MeetingCancelledView />;
                    case ApptStatus.COMPLETED.value:
                        return <PostSessionView />;
                    case ApptStatus.CONFIRMED.value:
                        return <MeetingConfirmedView />;
                    case ApptStatus.TENTATIVE.value:
                    case ApptStatus.DRAFT.value:
                        return <MeetingNotFoundView />;
                    default:
                        return <MeetingUnknownStateView />;
                }
            }}
        </Observer>
    );
}
//#endregion

//#region Loading View
function MeetingLoadingView() {
    return (
        <div>Loading ...</div>
    );
}
//#endregion

//#region Valid Session Views
function MeetingConfirmedView() {
    return (
        <PreSessionView />
    );
}
//#endregion

//#region Error & Terminal Views
function MeetingInitErrorView({ appError }: { appError: AppError }) {
    const store = useMeetingStore();
    return (
        <MeetingErrorView
            message={appError.message}
            description={appError.description}
            actions={
                <MeetingButton onClick={() => store.loadMeetingDetails()}>
                    Retry
                </MeetingButton>
            }
        />
    );
}

function MeetingCancelledView() {
    return (
        <MeetingErrorView
            message="Appointment Cancelled"
            description="The appointment has been cancelled by the clinic."
        />
    );
}

function MeetingRescheduledView() {
    return (
        <MeetingErrorView
            message="Appointment Rescheduled"
            description="The appointment has been rescheduled by the clinic."
        />
    );
}

function MeetingNotFoundView() {
    return (
        <MeetingErrorView
            message="Meeting Not Found"
            description="The meeting you are trying to join does not exist."
        />
    );
}

function MeetingUnknownStateView() {
    return (
        <MeetingErrorView
            message="Unknown State"
            description="The meeting state is unknown."
        />
    );
}
//#endregion