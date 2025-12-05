import type { AppError } from "@/core/error/app-error";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { DataStatus } from "@/ui/utils/data-state";
import { PictureInPicture2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { MiniPlayerNotSupportedModal } from "../components/not-supported-feature-models";
import { useMeetingStore } from "../context";
import { MockMeetingClient, ZoomMeetingClient } from "../core";
import type { CallRoomParams } from "../models";
import { useMeetingZone } from "../zone-store";
import { CallRoomCenteredFallback, CallRoomScrollablePageContent } from "./page-components";
import { CallRoomMain } from "./room-main";
import { CallRoomContext, CallRoomStore, useCallRoomStore } from "./store";


//#region Call Room View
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
            <MiniPlayerNotSupportedModalContainer />
            <Observer>
                {() => {
                    const miniPlayerStore = callRoomStore.miniPlayerStore;
                    if (miniPlayerStore.isInPipMode && miniPlayerStore.pipWindow) {
                        return (
                            <>
                                <CallRoomPipModeView />
                                {createPortal(
                                    <CallRoomInner />,
                                    miniPlayerStore.pipWindow.document.body
                                )}
                            </>
                        );
                    }
                    return (<CallRoomInner />);
                }}
            </Observer>
        </CallRoomContext.Provider>
    );
}
//#endregion



function CallRoomPipModeView() {
    const { t } = useTranslation([meetingNamespace]);
    const callRoomStore = useCallRoomStore();
    return (
        <CallRoomCenteredFallback innerClassName="gap-6 text-center">
            <div className="size-20 rounded-full bg-(--meeting-action-btn-bg) flex items-center justify-center">
                <PictureInPicture2 className="size-10 text-(--meeting-action-btn-text)" aria-hidden />
            </div>
            <div className="flex flex-col gap-2 max-w-md">
                <h2 className="text-xl font-semibold call-room-text-default">
                    {t('call_room_pip_mode_title', { ns: meetingNamespace })}
                </h2>
                <p className="call-room-text-secondary text-sm">
                    {t('call_room_pip_mode_description', { ns: meetingNamespace })}
                </p>
            </div>
            <MeetingButton
                size="lg"
                onClick={() => callRoomStore.miniPlayerStore.togglePip()}
            >
                {t('call_room_pip_mode_btn_exit', { ns: meetingNamespace })}
            </MeetingButton>
        </CallRoomCenteredFallback>
    );
}

function MiniPlayerNotSupportedModalContainer() {
    const callRoomStore = useCallRoomStore();
    return (
        <Observer>
            {() => {
                const miniPlayerStore = callRoomStore.miniPlayerStore;
                if (!miniPlayerStore.isPipNotSupportedModalShown) return null;
                return (
                    <MiniPlayerNotSupportedModal
                        onClose={() => miniPlayerStore.closePipNotSupportedModal()}
                        buttonAction={() => miniPlayerStore.closePipNotSupportedModal()}
                    />
                );
            }}
        </Observer>
    );
}




function CallRoomInner() {
    const callRoomStore = useCallRoomStore();
    return (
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
    );
};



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