import { ApptStatus } from "@/domain/appt/models/appt-status";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CallRoomView } from "./call-room/view";
import { MeetingButton } from "./components/button";
import { MeetingErrorView } from "./components/error-view";
import { MeetingCenteredFallback } from "./components/page-components";
import { MeetingContext, useMeetingStore } from "./context";
import { CallPhase, type CallRoomParams } from "./models";
import { PostCallView } from "./post-call/view";
import { PreCallView } from "./pre-call/view";
import { MeetingStore } from "./store";
import { MeetingZone } from "./zone";
import { useMeetingZone } from "./zone-store";
import "./styles.css";


//#region Main Meeting View
export type MeetingViewProps = {
    meetingLink: string;
}

export default function MeetingView({ meetingLink }: MeetingViewProps) {
    const { t } = useTranslation([meetingNamespace, globalNamespace]);
    const meetingStoreRef = useRef<MeetingStore | null>(null);
    if (!meetingStoreRef.current) {
        meetingStoreRef.current = new MeetingStore({
            t: t,
            meetingLink: meetingLink,
        });
    }
    const meetingStore = meetingStoreRef.current;

    useEffect(() => {
        if (meetingStore.initDataState.isInit) {
            meetingStore.loadMeetingDetails();
        }
    }, [meetingStore]);

    return (<MeetingContext.Provider value={meetingStore}>
        <Observer>
            {() => {
                const state = meetingStore.initDataState.state;
                switch (state) {
                    case DataStatus.LOADING:
                    case DataStatus.INIT:
                        return <MeetingLoaderView />;
                    case DataStatus.ERROR:
                        return <MeeetingInitErrorView />;
                    case DataStatus.LOADED:
                        return (<MeetingStateHandlerView />);
                    default:
                        return null;
                }
            }}
        </Observer>
    </MeetingContext.Provider>);
}
//#endregion



//#region Loader and Error Views
function MeetingLoaderView() {
    const { t } = useMeetingStore();
    return (
        <MeetingCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={t('meeting_details_loader_msg', { ns: meetingNamespace })} />
            <div className="text-sm text-secondary">{t('meeting_details_loader_msg', { ns: meetingNamespace })}</div>
        </MeetingCenteredFallback>
    );
}


function MeeetingInitErrorView() {
    const meetingStore = useMeetingStore();
    const { t, initDataState } = meetingStore;
    const appError = initDataState.error;
    return (
        <MeetingCenteredFallback>
            <MeetingErrorView
                message={appError.message}
                description={appError.description}
                actions={
                    <div>
                        <MeetingButton
                            onClick={() => meetingStore.loadMeetingDetails()}
                        >
                            {t('btn_retry', { ns: globalNamespace })}
                        </MeetingButton>
                    </div>
                }
            />
        </MeetingCenteredFallback>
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
        <MeetingCenteredFallback>
            <MeetingErrorView
                message={t('meeting_cancelled_title', { ns: meetingNamespace })}
                description={t('meeting_cancelled_description', { ns: meetingNamespace })}
            />
        </MeetingCenteredFallback>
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
                        return (<MeetingZone>
                            <MeetingConfirmedView />
                        </MeetingZone>);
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
                        return (<PreCallView />);
                    case CallPhase.CALL_ROOM:
                        const callParams: CallRoomParams = meetingZone.callRoomParams!;
                        return (<CallRoomView
                            localParticipant={callParams.localParticipant}
                            meetingToken={callParams.meetingToken}
                        />);
                    case CallPhase.POST_CALL:
                        return (<PostCallView />);
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}