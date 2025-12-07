import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useMeetingStore } from "../context";
import { MockMeetingClient, ZoomMeetingClient } from "../core";
import type { CallRoomParams } from "../models";
import { useMeetingZone } from "../zone-store";
import { CallRoomPipModeView } from "./pip-mode-view";
import { CallRoomMain, CallRoomMini } from "./room-main";
import { CallRoomErrorView, CallRoomLoadingView, MiniPlayerNotSupportedModalContainer } from "./status-views";
import { CallRoomContext, CallRoomStore, useCallRoomStore } from "./store";
import { useIsMiniSize } from "./use-is-mini-size";

//#region Call Room View

/**
 * Main entry point for the Call Room feature.
 * Handles:
 * 1. Initialization of CallRoomStore.
 * 2. PiP (Picture-in-Picture) mode logic using Portals.
 * 3. Rendering based on client setup and join status.
 */
export function CallRoomView(callRoomParams: CallRoomParams) {
    const meetingStore = useMeetingStore();
    const meetingZone = useMeetingZone();

    const callRoomStoreRef = useRef<CallRoomStore | null>(null);

    // Initialize store if needed or if dependencies change
    if (!callRoomStoreRef.current || callRoomStoreRef.current.meetingStore !== meetingStore || callRoomStoreRef.current.meetingZone !== meetingZone) {
        const meetingClient = new ZoomMeetingClient();
        callRoomStoreRef.current = new CallRoomStore({
            localParticipant: callRoomParams.localParticipant,
            meetingToken: callRoomParams.meetingToken,
            meetingClient: meetingClient,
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

                    // If in PiP mode, show placeholder in main window and portal content to PiP window
                    if (miniPlayerStore.isInPipMode && miniPlayerStore.pipWindow) {
                        return (
                            <>
                                <CallRoomPipModeView />
                                {createPortal(
                                    <PortalContainerProvider container={miniPlayerStore.pipWindow.document.body}>
                                        <CallRoomInner />
                                    </PortalContainerProvider>,
                                    miniPlayerStore.pipWindow.document.body
                                )}
                            </>
                        );
                    }

                    // Normal mode
                    return (<CallRoomInner />);
                }}
            </Observer>
        </CallRoomContext.Provider>
    );
}
//#endregion

/**
 * Handles the initial client setup state (Connecting to server, Authenticating, etc.)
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

/**
 * Handles the meeting join state (Joining the specific room).
 */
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
                        return <CallRoomLoadingView />;
                    case DataStatus.ERROR:
                        const appError = callRoomStore.joinStatus.error;
                        return <CallRoomErrorView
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

/**
 * Renders the actual call room UI (Video Grid, Controls, etc.).
 * Switches between Mini view (for PiP/small windows) and Main view.
 */
function RealCallRoom() {
    const { isMiniSize, containerRef } = useIsMiniSize();

    // We intentionally don't need to observe anything here directly, 
    // components inside CallRoomMini/Main will observe what they need.

    return (
        <div ref={containerRef} className="contents">
            {isMiniSize ? <CallRoomMini /> : <CallRoomMain />}
        </div>
    );
}