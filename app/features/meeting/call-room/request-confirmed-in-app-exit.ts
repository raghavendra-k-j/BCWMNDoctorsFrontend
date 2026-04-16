import type { TFunction } from "i18next";
import { showEndCallConfirmationToast } from "../components/toast";
import type { InAppMeetingStore } from "../in-app";
import { createUserExitRequest } from "./call-exit-request-factory";
import { CallExitSource, InAppClosePolicy } from "./models";
import type { CallRoomStore } from "./store";

/**
 * Shows the shared confirmation toast for any user-initiated exit inside the in-app meeting shell.
 * The actual leave execution still flows through CallExitCoordinator so the UI remains thin.
 */
export function requestConfirmedInAppExit({
    t,
    inAppStore,
    callRoomStore,
    source,
    closeWindowAfterConfirm = false,
}: {
    /** Translation function used to render the confirmation toast copy. */
    t: TFunction;
    /** In-app meeting shell store that owns the floating window state. */
    inAppStore: InAppMeetingStore;
    /** Active call room store that owns the coordinator. */
    callRoomStore: CallRoomStore;
    /** UI surface that triggered the confirmation request. */
    source: CallExitSource;
    /** Whether the in-app shell should close immediately after the confirmed exit request completes. */
    closeWindowAfterConfirm?: boolean;
}) {
    inAppStore.setEndCallToastActive(true);

    showEndCallConfirmationToast(t, async () => {
        const shouldCloseMinimizedDoctor =
            inAppStore.isMinimized && callRoomStore.participantStore.isCurrentParticipantDoctor;

        if (shouldCloseMinimizedDoctor) {
            inAppStore.setExplicitDoctorClose(true);
        }

        await callRoomStore.requestCallExit(
            createUserExitRequest({
                source,
                shouldEndMeeting: callRoomStore.participantStore.isCurrentParticipantDoctor,
                closePolicy: inAppStore.isMinimized ? InAppClosePolicy.IF_MINIMIZED : InAppClosePolicy.NEVER,
            })
        );

        if (closeWindowAfterConfirm || shouldCloseMinimizedDoctor) {
            inAppStore.close();
        }
    });
}
