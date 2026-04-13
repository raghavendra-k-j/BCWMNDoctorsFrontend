import type { TFunction } from "i18next";
import { createUserExitRequest } from "../call-room/call-exit-request-factory";
import { CallExitSource, InAppClosePolicy } from "../call-room/models";
import { showSwitchMeetingWarningToast } from "../components/toast";
import { CallPhase } from "../models";
import type { JoinMeetingParams } from "./store";
import type { InAppMeetingStore } from "./store";

/**
 * Requests a confirmed switch from the current meeting to a target meeting.
 *
 * This function handles the user flow when a user attempts to join a meeting
 * while another meeting is already open in the in-app meeting store.
 *
 * @param t - i18next translation function
 * @param inAppStore - The in-app meeting store instance
 * @param targetJoinParams - Parameters for the meeting to switch to
 *
 * Flow:
 * 1. If no meeting is currently open, joins directly
 * 2. If the same meeting is open, maximizes it
 * 3. Otherwise, shows a warning toast and waits for confirmation
 * 4. On confirm, exits current meeting (if active) and joins the target
 *
 * @see showSwitchMeetingWarningToast
 */
export function requestConfirmedMeetingSwitch({
    t,
    inAppStore,
    targetJoinParams,
}: {
    t: TFunction;
    inAppStore: InAppMeetingStore;
    targetJoinParams: JoinMeetingParams;
}) {
    const currentMeetingId = inAppStore.joinParams?.meetingLink;

    if (!currentMeetingId) {
        inAppStore.joinMeeting(targetJoinParams);
        return;
    }

    if (currentMeetingId === targetJoinParams.meetingLink) {
        inAppStore.maximize();
        return;
    }

    const isActiveCall =
        inAppStore.callPhase === CallPhase.CALL_ROOM
        && !!inAppStore.callRoomStore;

    showSwitchMeetingWarningToast(t, isActiveCall ? "activeCall" : "preCall", async () => {
        if (isActiveCall && inAppStore.callRoomStore) {
            await inAppStore.callRoomStore.requestCallExit(
                createUserExitRequest({
                    source: CallExitSource.APPOINTMENT_DETAILS_SWITCH,
                    shouldEndMeeting: inAppStore.callRoomStore.participantStore.isCurrentParticipantDoctor,
                    closePolicy: InAppClosePolicy.ALWAYS,
                })
            );

            inAppStore.close();
        } else {
            inAppStore.close();
        }

        inAppStore.joinMeeting(targetJoinParams);
    });
}
