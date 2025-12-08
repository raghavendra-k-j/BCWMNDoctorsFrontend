import { ApptStatus } from "@/domain/appt/models/appt-status";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { usePortalContainer } from "@/ui/components/portal-provider";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Toaster } from "sonner";
import { CallRoomView } from "./call-room/view";
import { MeetingErrorView } from "./components/error-view";
import { MeetingLoaderView, MeetingPageCenteredFallback, MeetingRetryableErrorView } from "./components/page-components";
import { MeetingContext, useMeetingStore } from "./context";
import { CallPhase, MeetingViewMode, type CallRoomParams } from "./models";
import { PostCallView } from "./post-call/view";
import { PreCallView } from "./pre-call/view";
import { MeetingStore } from "./store";
import { MeetingZone } from "./zone";
import { useMeetingZone } from "./zone-store";
import "./styles.css";


//#region Meeting Toaster
/**
 * Toaster component that renders inside the current portal container.
 * This ensures toasts appear inside PiP and in-app floating windows.
 */
function MeetingToaster() {
    const container = usePortalContainer();
    
    const toaster = (
        <Toaster
            richColors
            closeButton
            position="top-center"
        />
    );

    // If we have a custom container, portal the toaster there
    if (container) {
        return createPortal(toaster, container);
    }

    // Otherwise render normally (will go to document.body)
    return toaster;
}
//#endregion


//#region Main Meeting View
export type MeetingViewProps = {
    meetingLink: string;
    autoJoin: boolean;
    viewMode: MeetingViewMode;
}

export default function MeetingView({ meetingLink, autoJoin, viewMode }: MeetingViewProps) {
    const { t } = useTranslation([meetingNamespace, globalNamespace]);
    const meetingStoreRef = useRef<MeetingStore | null>(null);
    const depsRef = useRef({ meetingLink, autoJoin, viewMode });

    // Detect dependency changes and dispose old store
    const hasDepsChanged =
        depsRef.current.meetingLink !== meetingLink ||
        depsRef.current.autoJoin !== autoJoin ||
        depsRef.current.viewMode !== viewMode;

    // Create Store if it doesn't exist or dependencies have changed
    if (hasDepsChanged && meetingStoreRef.current) {
        meetingStoreRef.current.dispose?.();
        meetingStoreRef.current = null;
        depsRef.current = { meetingLink, autoJoin, viewMode };
    }

    // Initialize Store if it doesn't exist
    if (!meetingStoreRef.current) {
        meetingStoreRef.current = new MeetingStore({
            t: t,
            meetingLink: meetingLink,
            autoJoin: autoJoin,
            viewMode: viewMode
        });
    }
    const meetingStore = meetingStoreRef.current;

    // Load Meeting Details if initDataState is initialized
    useEffect(() => {
        if (meetingStore.initDataState.isInit) {
            meetingStore.loadMeetingDetails();
        }
    }, [meetingStore]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            meetingStoreRef.current?.dispose?.();
        };
    }, []);


    // Handles loading the meeting details and initial configurations
    return (
        <MeetingContext.Provider value={meetingStore}>
            <MeetingToaster />
            <Observer>
                {() => {
                    const state = meetingStore.initDataState.state;
                    switch (state) {
                        case DataStatus.LOADING:
                        case DataStatus.INIT:
                            return <MeetingLoaderView
                                message={t('meeting_details_loader_msg', { ns: meetingNamespace })}
                            />;
                        case DataStatus.ERROR:
                            return <MeetingRetryableErrorView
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
function MeetingUnknownStateView() {
    const meetingStore = useMeetingStore();
    const { t } = meetingStore;
    return (
        <MeetingErrorView
            message={t('meeting_unknown_state_title', { ns: meetingNamespace })}
            description={t('meeting_unknown_state_description', { ns: meetingNamespace })}
        />
    );
}
//#endregion


//#region Cancelled
function MeetingCancelledView() {
    const meetingStore = useMeetingStore();
    const { t } = meetingStore;
    return (
        <MeetingPageCenteredFallback>
            <MeetingErrorView
                message={t('meeting_cancelled_title', { ns: meetingNamespace })}
                description={t('meeting_cancelled_description', { ns: meetingNamespace })}
            />
        </MeetingPageCenteredFallback>
    );
}
//#endregion


//#region Meeting State Handler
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
function MeetingConfirmedView() {
    const meetingZone = useMeetingZone();
    return (
        <Observer>
            {() => {
                switch (meetingZone.callPhase) {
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