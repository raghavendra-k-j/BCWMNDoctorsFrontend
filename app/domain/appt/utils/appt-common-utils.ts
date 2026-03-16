import { UserType } from "@/domain/common/models/user-type";
import { ApptComputedPaymentStatus, ApptComputedPaymentStatusCategory, ApptComputedStatus } from "../models/appt-common-types";
import type { MeetingParticipant } from "../models/appt-meeting-details";
import { ApptStatus } from "../models/appt-status";

/*
 * Computes the functional payment state for an appointment based on backend flags.
 * Code Review: COMPLETED
 */
export function computeApptComputedPaymentStatus(props: {
    isReceived: boolean;
    isApproved: boolean | null;
    isReceivedPostCancel: boolean;
    isHoldExpired: boolean | null;
    apptStatus: ApptStatus;
}): ApptComputedPaymentStatus {

    const {
        isReceived,
        isApproved,
        isReceivedPostCancel,
        isHoldExpired,
        apptStatus
    } = props;

    // Payment has been received (money is in the merchant bank).
    // Check the appointment status to determine the final state.
    if (isReceived) {
        // Edge case: Payment was captured after the appointment was already cancelled.
        // This happens due to race conditions between payment and cancellation flows.
        if (isReceivedPostCancel) {
            return ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION;
        }

        // Payment received and appointment is confirmed or completed.
        if (apptStatus.isConfirmed || apptStatus.isCompleted) {
            return ApptComputedPaymentStatus.RECEIVED_CONFIRMED;
        }

        // Payment received but appointment was cancelled after payment.
        if (apptStatus.isCancelled) {
            return ApptComputedPaymentStatus.RECEIVED_CANCELLED;
        }

        throw new Error(`Invalid State: Payment Received but ApptStatus is ${apptStatus.value}`);
    }

    // Payment has been approved (authorization hold placed) but not yet captured.
    // Money is blocked on customer's card but not transferred to merchant bank.
    if (isApproved) {
        // Approved but cancelled before capture. Gateway will auto-reverse the hold.
        if (apptStatus.isCancelled) {
            return ApptComputedPaymentStatus.APPROVED_CANCELLED;
        }

        // Approved and waiting for capture. Check if slot hold expired.
        if (apptStatus.isTentative) {
            if (isHoldExpired === null) {
                throw new Error("Invalid State: isHoldExpired cannot be null for Tentative appointment");
            }
            // Slot expired: gateway will auto-reverse. 
            // Slot active: capture should be triggered.
            return isHoldExpired
                ? ApptComputedPaymentStatus.APPROVED_EXPIRED
                : ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT;
        }

        throw new Error(`Invalid State: Payment Approved (Not Received) but ApptStatus is ${apptStatus.value}`);
    }

    // No payment approval or receipt. User has not done any successful payments.
    // Cancelled before any payment action.
    if (apptStatus.isCancelled) {
        return ApptComputedPaymentStatus.UNPAID_CANCELLED;
    }

    // Tentative appointment waiting for payment.
    if (apptStatus.isTentative) {
        if (isHoldExpired === null) {
            throw new Error("Invalid State: isHoldExpired cannot be null for Tentative appointment");
        }
        // Slot expired: no longer valid. not payments are accepted
        // Slot active: user can proceed to payment.
        return isHoldExpired
            ? ApptComputedPaymentStatus.UNPAID_EXPIRED
            : ApptComputedPaymentStatus.UNPAID_PENDING;
    }

    throw new Error(`Invalid State: Unpaid/Unapproved but ApptStatus is ${apptStatus.value}`);
}







/** Maps appointment status flags and hold expiry to a renderable status type.
 * Code Review: COMPLETED
 */
export function computeApptComputedStatus(
    status: ApptStatus,
    isHoldExpired: boolean,
    isExpired: boolean
): ApptComputedStatus {
    if (isExpired) {
        return ApptComputedStatus.EXPIRED;
    }
    switch (status.value) {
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
 * Checks if reports can be uploaded/viewed in current state.
 * Code Review: COMPLETED
 */
export function isReportsAccessibleInThisState(status: ApptStatus, isExpired: boolean = false) {
    return status.isConfirmed || status.isCompleted || isExpired;
}


/**
 * Checks if reports can be uploaded in current state.
 * Code Review: COMPLETED
 */
export function isReportsUploadableInThisState(status: ApptStatus, isExpired: boolean = false) {
    return status.isConfirmed && !isExpired;
}


/**
 * Returns the relevant meeting participant based on the user type.
 * Code Review: COMPLETED
 */
export function getMeetingParticipantForUserType(participants: MeetingParticipant[], userType: UserType): MeetingParticipant {
    if (userType.value === UserType.PATIENT.value) {
        return getMeetingPatientParticipant(participants);
    }
    if (userType.value == UserType.STAFF.value) {
        return getMeetingDoctorParticipant(participants);
    }
    throw new Error(`Invalid user type: ${userType.value}`);
}

/**
 * Groups ApptComputedPaymentStatus into categories for UI display logic.
 * Code Review: COMPLETED
 */
export function getPaymentStatusCategory(status: ApptComputedPaymentStatus): ApptComputedPaymentStatusCategory {
    switch (status) {
        case ApptComputedPaymentStatus.FREE:
            return ApptComputedPaymentStatusCategory.FREE;
        case ApptComputedPaymentStatus.UNPAID_PENDING:
        case ApptComputedPaymentStatus.UNPAID_CANCELLED:
        case ApptComputedPaymentStatus.UNPAID_EXPIRED:
            return ApptComputedPaymentStatusCategory.UNPAID;
        case ApptComputedPaymentStatus.RECEIVED_CONFIRMED:
        case ApptComputedPaymentStatus.RECEIVED_CANCELLED:
        case ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION:
            return ApptComputedPaymentStatusCategory.RECEIVED;
        case ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT:
        case ApptComputedPaymentStatus.APPROVED_CANCELLED:
        case ApptComputedPaymentStatus.APPROVED_EXPIRED:
            return ApptComputedPaymentStatusCategory.APPROVED;
        default:
            throw new Error(`Unknown payment status: ${status}`);
    }
}