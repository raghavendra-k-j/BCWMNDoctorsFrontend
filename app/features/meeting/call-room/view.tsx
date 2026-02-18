import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useMeetingStore } from "../context";
import { ZoomMeetingClient } from "../core";
import type { CallRoomParams } from "../models";
import { useMeetingZone } from "../zone-store";
import { CallRoomPipModeView } from "./pip-mode-view";
import { CallRoomMain } from "./room-main";
import { CallRoomErrorView, CallRoomLoadingView, MiniPlayerNotSupportedModalContainer } from "./status-views";
import { CallRoomContext, CallRoomStore, useCallRoomStore } from "./store";

//#region Call Room View
// Main Entry point for the call room view
export function CallRoomView(callRoomParams: CallRoomParams) {
    const meetingStore = useMeetingStore();
    const meetingZone = useMeetingZone();

    const callRoomStore = useMemo(() => {
        return new CallRoomStore({
            localParticipant: callRoomParams.localParticipant,
            meetingToken: callRoomParams.meetingToken,
            meetingClient: new ZoomMeetingClient(),
            meetingStore: meetingStore,
            meetingZone: meetingZone,
        });
    }, [callRoomParams.localParticipant, callRoomParams.meetingToken, meetingStore, meetingZone]);

    // Cleanup on unmount
    useEffect(() => {
        if (callRoomStore.clientSetupState.isInit) {
            callRoomStore.initMeetingClient();
        }
        return () => callRoomStore.unmount();
    }, [callRoomStore]);

    return (
        <CallRoomContext.Provider value={callRoomStore}>
            <MiniPlayerNotSupportedModalContainer />
            <Observer>
                {() => {
                    const miniPlayerStore = callRoomStore.miniPlayerStore;
                    if (miniPlayerStore.isInPipMode && miniPlayerStore.pipWindow) {
                        return <PipModeInner />;
                    }
                    return (<CallRoomInner />);
                }}
            </Observer>
        </CallRoomContext.Provider>
    );
}
//#endregion


// UI for PiP mode
function PipModeInner() {
    const callRoomStore = useCallRoomStore();
    const miniPlayerStore = callRoomStore.miniPlayerStore;
    return (
        <>
            <CallRoomPipModeView />
            {createPortal(
                <PortalContainerProvider container={miniPlayerStore.pipWindow!.document.body}>
                    <CallRoomInner />
                </PortalContainerProvider>,
                miniPlayerStore.pipWindow!.document.body
            )}
        </>
    );
}

/*
 * Shows setup loading/error states and proceeds to load the meeting client.
 */
function CallRoomInner() {
    const callRoomStore = useCallRoomStore();
    return (
        <Observer>
            {() => {
                const setupState = callRoomStore.clientSetupState.state;
                switch (setupState) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <CallRoomLoadingView />;
                    case DataStatus.ERROR:
                        const appError = callRoomStore.clientSetupState.error;
                        return <CallRoomErrorView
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

/*
 * Manages the join process and displays loading, error, or main call UI.
 */
function JoinInner() {
    const callRoomStore = useCallRoomStore();
    useEffect(() => {
        if (callRoomStore.joinStatus.isInit) {
            callRoomStore.joinMeeting();
        }
    }, [callRoomStore]);

    return (
        <Observer>
            {() => {
                const joinState = callRoomStore.joinStatus.state;
                switch (joinState) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <CallRoomLoadingView />;
                    case DataStatus.ERROR:
                        const appError = callRoomStore.joinStatus.error;
                        return <CallRoomErrorView
                            appError={appError}
                            onRetry={() => callRoomStore.joinMeeting()}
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