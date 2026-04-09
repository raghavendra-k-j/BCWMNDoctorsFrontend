//Code Review: COMPLETED
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { baseNamespace, meetingNamespace } from "@/i18n/namespaces";
import { useOptionalInAppMeetingStore } from "@/features/meeting/in-app";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CallRoomView } from "./call-room/view";
import { MeetingErrorView } from "./components/error-view";
import { MeetingCenteredFallback, MeetingPageLoader, MeetingPageRetryableError } from "./components/page-components";
import { MeetingContext, useMeetingStore } from "./context";
import { CallPhase, MeetingViewMode, type CallRoomParams } from "./models";
import { PostCallView } from "./post-call/view";
import { PreCallView } from "./pre-call/view";
import { MeetingStore } from "./store";
import "./styles.css";
import { MeetingZone } from "./zone";
import { useMeetingZone } from "./zone-store";


//#region Main Meeting View
export type MeetingViewProps = {
    meetingLink: string;
    autoJoin: boolean;
    viewMode: MeetingViewMode;
    participantId: string;
    password: string;
}

/** Main entry component that sets up the meeting store and handles initial data loading. */
export default function MeetingView({ meetingLink, autoJoin, viewMode, participantId, password }: MeetingViewProps) {
    const { t } = useTranslation([meetingNamespace, baseNamespace]);
    const meetingStore = useMemo(() => new MeetingStore({
        t: t,
        meetingLink: meetingLink,
        autoJoin: autoJoin,
        viewMode: viewMode,
        participantId: participantId,
        password: password
    }), [t, meetingLink, autoJoin, viewMode, participantId, password]);

    useEffect(() => {
        meetingStore.mount();
        return () => meetingStore.unmount();
    }, [meetingStore]);

    return (
        <MeetingContext.Provider value={meetingStore}>
            <Observer>
                {() => {
                    const state = meetingStore.initDataState.state;
                    switch (state) {
                        case DataStatus.LOADING:
                        case DataStatus.INIT:
                            return <MeetingPageLoader
                                message={t('meetingDetails.loader', { ns: meetingNamespace })}
                            />;
                        case DataStatus.ERROR:
                            return <MeetingPageRetryableError
                                appError={meetingStore.initDataState.error}
                                onRetry={() => meetingStore.loadMeetingDetails()}
                            />;
                        case DataStatus.LOADED:
                            return <MeetingStateHandlerView />;
                        default:
                            return null;
                    }
                }}
            </Observer>
        </MeetingContext.Provider>
    );
}
//#endregion

//#region Unknown State
/** Displays an error interface when the meeting is in an undefined or invalid state. */
function MeetingUnknownStateView() {
    const meetingStore = useMeetingStore();
    const { t } = meetingStore;
    return (
        <MeetingErrorView
            message={t('meetingDetails.unknownState.title', { ns: meetingNamespace })}
            description={t('meetingDetails.unknownState.description', { ns: meetingNamespace })}
        />
    );
}
//#endregion


//#region Cancelled
/** Renders a dedicated view indicating that the meeting has been cancelled. */
function MeetingCancelledView() {
    const meetingStore = useMeetingStore();
    const { t } = meetingStore;
    return (
        <MeetingCenteredFallback showAppBar>
            <MeetingErrorView
                message={t('meetingDetails.cancelledState.title', { ns: meetingNamespace })}
                description={t('meetingDetails.cancelledState.description', { ns: meetingNamespace })}
            />
        </MeetingCenteredFallback>
    );
}
//#endregion


//#region Meeting State Handler
/** Determines which view to render based on the current status of the appointment. */
function MeetingStateHandlerView() {
    const meetingStore = useMeetingStore();
    return (
        <Observer>
            {() => {
                const meetingDetails = meetingStore.meetingDetails;
                const apptStatus = meetingDetails.apptStatus;
                switch (apptStatus.value) {
                    case ApptStatus.CANCELLED.value:
                        return <MeetingCancelledView />;
                    case ApptStatus.COMPLETED.value:
                        return <PostCallView />;
                    case ApptStatus.CONFIRMED.value:
                        return (
                            <MeetingZone>
                                <MeetingConfirmedView />
                            </MeetingZone>
                        );
                    default:
                        return <MeetingUnknownStateView />;
                }
            }}
        </Observer>
    );
}
//#endregion


//#region Confirmed View
/** Orchestrates the flow of a confirmed meeting through its various phases (pre-call, call room, post-call). */
function MeetingConfirmedView() {
    const meetingZone = useMeetingZone();
    const inAppStore = useOptionalInAppMeetingStore();

    return (
        <Observer>
            {() => {
                const phase = meetingZone.callPhase;
                // Update the store with current phase
                inAppStore?.setCallPhase(phase);

                switch (phase) {
                    case CallPhase.PRE_CALL:
                        return <PreCallView />;
                    case CallPhase.CALL_ROOM:
                        const callParams: CallRoomParams = meetingZone.callRoomParams!;
                        return (
                            <CallRoomView
                                localParticipant={callParams.localParticipant}
                                meetingToken={callParams.meetingToken}
                            />
                        );
                    case CallPhase.POST_CALL:
                        return <PostCallView />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}
//#endregion