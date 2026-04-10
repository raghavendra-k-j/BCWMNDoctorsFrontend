import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { DataStatus } from "@/ui/utils/data-state";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useMeetingStore } from "../context";
import { useOptionalInAppMeetingStore } from "../in-app";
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
    const contentRef = useRef<HTMLDivElement>(null);
    const inAppStore = useOptionalInAppMeetingStore();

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

    
    useEffect(() => {
        callRoomStore.onMaximizeMeeting = inAppStore ? () => inAppStore.maximize() : null;
        const disposer = reaction(
            () => inAppStore?.isMinimized ?? false,
            (isMinimized) => {
                callRoomStore.setViewMinimized(isMinimized);
                if (isMinimized) {
                    callRoomStore.spotlightStore.ensureTargetPinnedForMinimize();
                }
            },
            { fireImmediately: true }
        );
        return () => {
            disposer();
            callRoomStore.onMaximizeMeeting = null;
        };
    }, [callRoomStore, inAppStore]);

    // Register content element ref with MiniPlayerStore for PiP DOM transfer
    useEffect(() => {
        callRoomStore.miniPlayerStore.setContentElement(contentRef.current);
        return () => callRoomStore.miniPlayerStore.setContentElement(null);
    }, [callRoomStore]);

    // Register callRoomStore with InAppMeetingStore for external access (e.g., logout)
    useEffect(() => {
        inAppStore?.setCallRoomStore(callRoomStore);
        return () => {
            inAppStore?.setCallRoomStore(null);
        };
    }, [callRoomStore, inAppStore]);

    return (
        <CallRoomContext.Provider value={callRoomStore}>
            <MiniPlayerNotSupportedModalContainer />
            {/*
             * Content wrapper — always mounted in React tree.
             * When PiP is active, MiniPlayerStore physically moves this DOM element
             * to the PiP window via DOM transfer, preserving Zoom SDK's <video-player>
             * bindings. React's fiber tree stays intact, so MobX-triggered updates
             * (participant joins/leaves, video toggles, etc.) continue to work.
             * Uses CSS "contents" so the wrapper is layout-transparent in the main window.
             */}
            <div ref={contentRef} className="contents">
                {/*
                 * PortalContainerProvider: Only applied in PiP mode to redirect
                 * Radix UI portals (tooltips, popovers, dialogs) into the PiP window.
                 * When NOT in PiP, we don't wrap — this lets the parent's provider
                 * (e.g. DraggableWindowFrame's containerEl) be inherited naturally.
                 */}
                <Observer>
                    {() => {
                        const miniPlayer = callRoomStore.miniPlayerStore;
                        if (miniPlayer.isInPipMode && miniPlayer.pipWindow) {
                            return (
                                <PortalContainerProvider container={miniPlayer.pipWindow.document.body}>
                                    <CallRoomInner />
                                </PortalContainerProvider>
                            );
                        }
                        return <CallRoomInner />;
                    }}
                </Observer>
            </div>
            {/* Placeholder shown in main window when meeting content is in PiP */}
            <Observer>
                {() => callRoomStore.miniPlayerStore.isInPipMode ? <CallRoomPipModeView /> : null}
            </Observer>
        </CallRoomContext.Provider>
    );
}
//#endregion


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
