import type { AppError } from "@/core/error/app-error";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { DataStatus } from "@/ui/utils/data-state";
import { PictureInPicture2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { MiniPlayerNotSupportedModal } from "../components/not-supported-feature-models";
import { useMeetingStore } from "../context";
import { ZoomMeetingClient } from "../core";
import { MINI_PLAYER_HEIGHT_THRESHOLD, MINI_PLAYER_WIDTH_THRESHOLD } from "../constants";
import type { CallRoomParams } from "../models";
import { useMeetingZone } from "../zone-store";
import { CallRoomCenteredFallback, CallRoomScrollablePageContent } from "./page-components";
import { CallRoomMain, CallRoomMini } from "./room-main";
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
            meetingClient: new ZoomMeetingClient(),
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


/**
 * Hook to detect if the current window/container is small enough to show the mini view.
 * Returns true when width < MINI_PLAYER_WIDTH_THRESHOLD OR height < MINI_PLAYER_HEIGHT_THRESHOLD
 * 
 * This hook properly handles PiP (Picture-in-Picture) windows by using a ref
 * to determine the correct window context the component is rendered in.
 */
function useIsMiniSize(): { isMiniSize: boolean; containerRef: React.RefObject<HTMLDivElement | null> } {
    const [isMiniSize, setIsMiniSize] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const checkSize = () => {
            // Get the correct window from the ref's ownerDocument
            const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;
            const width = currentWindow.innerWidth;
            const height = currentWindow.innerHeight;
            setIsMiniSize(width < MINI_PLAYER_WIDTH_THRESHOLD || height < MINI_PLAYER_HEIGHT_THRESHOLD);
        };

        // Check initial size
        checkSize();

        // Get the correct window to attach listeners to
        const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;

        // Add resize listener to the correct window
        currentWindow.addEventListener('resize', checkSize);
        return () => currentWindow.removeEventListener('resize', checkSize);
    }, []);

    // Re-run effect when containerRef changes (e.g., when moving to PiP)
    useLayoutEffect(() => {
        if (!containerRef.current) return;

        const checkSize = () => {
            const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;
            const width = currentWindow.innerWidth;
            const height = currentWindow.innerHeight;
            setIsMiniSize(width < MINI_PLAYER_WIDTH_THRESHOLD || height < MINI_PLAYER_HEIGHT_THRESHOLD);
        };

        // Check size immediately when mounted/moved
        checkSize();

        const currentWindow = containerRef.current.ownerDocument?.defaultView ?? window;
        currentWindow.addEventListener('resize', checkSize);
        return () => currentWindow.removeEventListener('resize', checkSize);
    });

    return { isMiniSize, containerRef };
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
                        return <RealCallRoom />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}


function RealCallRoom() {
    const { isMiniSize, containerRef } = useIsMiniSize();
    const callRoomStore = useCallRoomStore();

    useEffect(() => {
        if (callRoomStore.joinStatus.isInit) {
            callRoomStore.join();
        }
    }, [callRoomStore]);

    return (
        <div ref={containerRef} className="contents">
            {isMiniSize ? <CallRoomMini /> : <CallRoomMain />}
        </div>
    );
}