import { ApptStatus } from "@/domain/appt/models/appt-status";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { PostCallReason } from "../models";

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
    postCallReason: PostCallReason | null,
    role?: AttendeeRole
): PostCallState {
    let stateKey = "ended";
    let isError = false;
    let preventRejoin = false;

    // Helper to produce a role-aware key like "completed.doctor" or "completed.patient"
    const roleKey = (base: string) => {
        if (role === AttendeeRole.DOCTOR) return `${base}.doctor`;
        if (role === AttendeeRole.PATIENT) return `${base}.patient`;
        return `${base}.default`;
    };

    if (apptStatus.isCompleted || postCallReason === PostCallReason.MEETING_COMPLETED) {
        stateKey = roleKey("completed");
        preventRejoin = true;
    } else if (postCallReason === PostCallReason.ENDED_BY_HOST) {
        stateKey = "hostEnded";
        preventRejoin = true;
    } else if (postCallReason === PostCallReason.KICKED_BY_HOST) {
        stateKey = "kicked";
        preventRejoin = true;
        isError = true;
    } else if (postCallReason === PostCallReason.JOINED_ANOTHER_SESSION) {
        stateKey = "joinedAnotherSession";
        preventRejoin = true;
        isError = true;
    } else if (postCallReason === PostCallReason.NO_PARTICIPANTS) {
        stateKey = "noParticipants";
        preventRejoin = false; // Allow rejoin in case others join later
    } else if (postCallReason === PostCallReason.CONNECTION_FAILED) {
        stateKey = "connectionFailed";
        isError = true;
    } else if (postCallReason === PostCallReason.SESSION_EXPIRED) {
        stateKey = "connectionFailed";
        isError = true;
        preventRejoin = true;
    }
    // Default is "ended" (user left) which keeps defaults: stateKey="ended", isError=false, preventRejoin=false

    // If default "ended", typically we allow rejoin unless appt is completed (handled first)

    const isCompleted = stateKey.startsWith("completed");
    
    return {
        stateKey,
        isError,
        preventRejoin,
        isCompleted
    };
}