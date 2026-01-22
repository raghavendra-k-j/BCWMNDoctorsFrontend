import { UserType } from "@/domain/common/models/user-type";
import { ApptComputedStatus } from "../models/appt-common-types";
import type { MeetingParticipant } from "../models/appt-meeting-details";
import { ApptStatus } from "../models/appt-status";

/** Maps appointment status flags and hold expiry to a renderable status type.
 * Code Review: COMPLETED
 */
export function computeApptComputedStatus(
    status: ApptStatus,
    isHoldExpired: boolean
): ApptComputedStatus {
    switch(status.value) {
        case ApptStatus.CANCELLED.value:
            return ApptComputedStatus.CANCELLED;
        case ApptStatus.COMPLETED.value:
            return ApptComputedStatus.COMPLETED;
        case ApptStatus.CONFIRMED.value:
            return ApptComputedStatus.CONFIRMED;
        case ApptStatus.TENTATIVE.value:
            if (isHoldExpired) {
                return ApptComputedStatus.RESERVATION_EXPIRED;
            }
            return ApptComputedStatus.AWAITING_CONFIRMATION;
        default:
            throw new Error(`Invalid appointment status: ${status.value}`);
    }
}

/**
 * Returns the patient participant from the meeting participants array.
 * Code Review: COMPLETED
 */
export function getMeetingPatientParticipant(participants: MeetingParticipant[]): MeetingParticipant {
    const participant = participants.find(p => p.userType === UserType.PATIENT);
    if (!participant) {
        throw new Error(`Patient participant not found`);
    }
    return participant;
}

/**
 * Returns the doctor participant from the meeting participants array.
 * Code Review: COMPLETED
 */
export function getMeetingDoctorParticipant(participants: MeetingParticipant[]): MeetingParticipant {
    const participant = participants.find(p => p.userType === UserType.STAFF);
    if (!participant) {
        throw new Error(`Doctor participant not found`);
    }
    return participant;
}

/**
 * Checks if appointment can be rescheduled in current state.
 * Code Review: COMPLETED
 */
export function isReschedulableInThisState(status: ApptStatus) {
    return status.isTenative || status.isConfirmed;
}

/**
 * Checks if appointment can be cancelled in current state.
 * Code Review: COMPLETED
 */
export function isCancellableInThisState(status: ApptStatus) {
    return status.isTenative || status.isConfirmed;
}

/**
 * Returns the relevant meeting participant based on the user type.
 * Code Review: COMPLETED
 */
export function getMeetingParticipantForUserType(participants: MeetingParticipant[], userType: UserType): MeetingParticipant {
    if (userType.value === UserType.PATIENT.value) {
        return getMeetingPatientParticipant(participants);
    }
    if(userType.value == UserType.STAFF.value) {
        return getMeetingDoctorParticipant(participants);
    }
    throw new Error(`Invalid user type: ${userType.value}`);
}