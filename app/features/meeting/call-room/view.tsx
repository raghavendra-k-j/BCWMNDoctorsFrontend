import type { AppError } from "@/core/error/app-error";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import React, { forwardRef, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { useMeetingStore } from "../context";
import { MockMeetingClient } from "../core";
import type { CallRoomParams } from "../models";
import { useMeetingZone } from "../zone-store";
import { CallRoomCenteredFallback, CallRoomScrollablePageContent } from "./page-components";
import { CallRoomMain } from "./room-main";
import { CallRoomContext, CallRoomStore, useCallRoomStore } from "./store";

export function CallRoomView(callRoomParams: CallRoomParams) {
    const meetingStore = useMeetingStore();
    const meetingZone = useMeetingZone();
    const callRoomStoreRef = useRef<CallRoomStore | null>(null);
    if (!callRoomStoreRef.current || callRoomStoreRef.current.meetingStore !== meetingStore || callRoomStoreRef.current.meetingZone !== meetingZone) {
        callRoomStoreRef.current = new CallRoomStore({
            localParticipant: callRoomParams.localParticipant,
            meetingToken: callRoomParams.meetingToken,
            meetingClient: new MockMeetingClient(),
            meetingStore: meetingStore,
            meetingZone: meetingZone,
        });
    }
    const callRoomStore = callRoomStoreRef.current;

    useEffect(() => {
        if (callRoomStore.clientSetupState.isInit) {
            callRoomStore.initMeetingClient();
        }
    }, [callRoomStore]);

    return (
        <CallRoomContext.Provider value={callRoomStore}>
            <Observer>
                {() => {
                    const miniPlayerStore = callRoomStore.miniPlayerStore;
                    if (miniPlayerStore.isInPipMode) {
                        return null;
                    }
                    return (<CallRoomInner
                        ref={callRoomStore.miniPlayerStore.callRoomViewRef}
                    />);
                }}
            </Observer>
        </CallRoomContext.Provider>
    );
}

const CallRoomInner = forwardRef<HTMLElement, {}>(function CallRoomInner(_props, ref) {
    const callRoomStore = useCallRoomStore();
    return (
        <section ref={ref as React.RefObject<HTMLElement>}>
            <Observer>
                {() => {
                    const setupState = callRoomStore.clientSetupState.state;
                    switch (setupState) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return <CallRoomSkelton />;
                        case DataStatus.ERROR:
                            const appError = callRoomStore.clientSetupState.error;
                            return <CallRoomError
                                appError={appError}
                                onRetry={() => callRoomStore.initMeetingClient()}
                            />;
                        case DataStatus.LOADED:
                            return <JoinInner />;
                        default:
                            return null;
                    }
                }}
            </Observer>
        </section>
    );
});

function CallRoomSkelton() {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <CallRoomCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={t('joining_loader_msg', { ns: meetingNamespace })} />
            <div className="text-sm call-room-text-default">{t('joining_loader_msg', { ns: meetingNamespace })}</div>
        </CallRoomCenteredFallback>
    );
}

function CallRoomError({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    const { t } = useCallRoomStore();
    return (
        <CallRoomScrollablePageContent className="flex flex-col">
            <div className="flex flex-col justify-center items-center my-auto mx-auto p-6">
                <MeetingErrorView
                    message={appError.message}
                    description={appError.description}
                    actions={
                        <MeetingButton onClick={() => onRetry()}>
                            {t('btn_retry', { ns: globalNamespace })}
                        </MeetingButton>
                    }
                />
            </div>
        </CallRoomScrollablePageContent>
    );
}



function JoinInner() {
    const callRoomStore = useCallRoomStore();

    useEffect(() => {
        if (callRoomStore.joinStatus.isInit) {
            callRoomStore.join();
        }
    }, [callRoomStore]);

    return (
        <Observer>
            {() => {
                const joinState = callRoomStore.joinStatus.state;
                switch (joinState) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <CallRoomSkelton />;
                    case DataStatus.ERROR:
                        const appError = callRoomStore.joinStatus.error;
                        return <CallRoomError
                            appError={appError}
                            onRetry={() => callRoomStore.join()}
                        />;
                    case DataStatus.LOADED:
                        return <CallRoomMain />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}