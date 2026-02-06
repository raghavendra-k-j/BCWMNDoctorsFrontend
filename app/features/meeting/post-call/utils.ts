import { ApptStatus } from "@/domain/appt/models/appt-status";
import type { PostCallReason } from "../models";

export type PostCallState = {
    stateKey: string;
    isError: boolean;
    preventRejoin: boolean;
    isCompleted: boolean;
}

/**
 * Determines the visual state of the post-call screen based on the appointment status
 * and the specific reason the call ended.
 */
export function determinePostCallState(
    apptStatus: ApptStatus,
    postCallReason: PostCallReason | null
): PostCallState {
    let stateKey = "ended";
    let isError = false;
    let preventRejoin = false;

    if (apptStatus.isCompleted || postCallReason === "meeting_completed") {
        stateKey = "completed";
        preventRejoin = true;
    } else if (postCallReason === "ended_by_host") {
        stateKey = "hostEnded";
        preventRejoin = true;
    } else if (postCallReason === "kicked_by_host") {
        stateKey = "kicked";
        preventRejoin = true;
        isError = true;
    } else if (postCallReason === "joined_another_session") {
        stateKey = "joinedAnotherSession";
        preventRejoin = true;
        isError = true;
    } else if (postCallReason === "no_participants") {
        stateKey = "noParticipants";
        preventRejoin = false; // Allow rejoin in case others join later
    } else if (postCallReason === "connection_failed") {
        stateKey = "connectionFailed";
        isError = true;
    }
    // Default is "ended" (user left) which keeps defaults: stateKey="ended", isError=false, preventRejoin=false

    // If default "ended", typically we allow rejoin unless appt is completed (handled first)

    const isCompleted = stateKey === "completed";
    
    return {
        stateKey,
        isError,
        preventRejoin,
        isCompleted
    };
}
