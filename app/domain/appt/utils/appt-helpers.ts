import { ApptStatus } from "../models/appt-status";


/**
 * Appointment Helper Functions
 * 
 * Centralized helper functions for appointment-related logic checks.
 * These functions are pure and can be reused across the application.
 */


//#region Status Checks

/**
 * Checks if the appointment status allows rescheduling.
 * Only TENTATIVE and CONFIRMED appointments can be rescheduled.
 */
export function isStatusAllowedForReschedule(status: ApptStatus): boolean {
    return status.isTentative || status.isConfirmed;
}

/**
 * Checks if the appointment status allows cancellation.
 * Only TENTATIVE and CONFIRMED appointments can be cancelled.
 */
export function isStatusAllowedForCancellation(status: ApptStatus): boolean {
    return status.isTentative || status.isConfirmed;
}

/**
 * Checks if the appointment is in a final state (cannot be modified).
 * COMPLETED and CANCELLED are final states.
 */
export function isAppointmentInFinalState(status: ApptStatus): boolean {
    return status.isCompleted || status.isCancelled;
}

/**
 * Checks if the appointment is in an active state (can be modified or attended).
 * TENTATIVE and CONFIRMED are active states.
 */
export function isAppointmentActive(status: ApptStatus): boolean {
    return status.isTentative || status.isConfirmed;
}

//#endregion


//#region Time Window Checks

/**
 * Checks if the current time is within the allowed reschedule window.
 *
 * Lead time interpretation:
 * - -1: Rescheduling allowed at any time (no deadline)
 * - 0: Rescheduling allowed up to appointment start time
 * - >0: Rescheduling must be done at least leadTimeMinutes before appointment
 *
 * @param appointmentStartTime - The start time of the appointment
 * @param leadTimeMinutes - Minimum lead time in minutes before appointment
 * @param currentTime - Optional current time (defaults to now)
 * @returns true if within the allowed window, false otherwise
 */
export function isWithinRescheduleWindow(
    appointmentStartTime: Date,
    leadTimeMinutes: number,
    currentTime: Date = new Date()
): boolean {
    // -1 means rescheduling is allowed at any time (no restriction)
    if (leadTimeMinutes === -1) {
        return true;
    }

    // Calculate deadline:
    // - 0: deadline = appointment start time
    // - >0: deadline = appointment start - leadTimeMinutes
    const leadTimeMs = leadTimeMinutes * 60 * 1000;
    const deadline = new Date(appointmentStartTime.getTime() - leadTimeMs);

    return currentTime < deadline;
}

/**
 * Checks if the current time is within the allowed cancellation window.
 * Cancellation is allowed only if there's enough lead time before the appointment.
 * 
 * @param appointmentStartTime - The start time of the appointment
 * @param leadTimeMinutes - Minimum lead time in minutes before appointment
 * @param currentTime - Optional current time (defaults to now)
 * @returns true if within the allowed window, false otherwise
 */
export function isWithinCancellationWindow(
    appointmentStartTime: Date,
    leadTimeMinutes: number,
    currentTime: Date = new Date()
): boolean {
    // If lead time is 0 or negative, cancellation is always allowed (no restriction)
    if (leadTimeMinutes <= 0) {
        return true;
    }

    const leadTimeMs = leadTimeMinutes * 60 * 1000;
    //TODO: Check for Timezone
    const cutoffTime = new Date(appointmentStartTime.getTime() - leadTimeMs);

    return currentTime < cutoffTime;
}

//#endregion


//#region Combined Eligibility Checks

export type RescheduleEligibility = {
    canReschedule: boolean;
    blockedReason: 'status' | 'window' | null;
};

/**
 * Checks if an appointment can be rescheduled based on status and time window.
 * 
 * @param status - The appointment status
 * @param appointmentStartTime - The start time of the appointment
 * @param leadTimeMinutes - Minimum lead time in minutes before appointment
 * @param currentTime - Optional current time (defaults to now)
 * @returns Object with canReschedule flag and blockedReason if not allowed
 */
export function checkRescheduleEligibility(
    status: ApptStatus,
    appointmentStartTime: Date,
    leadTimeMinutes: number,
    currentTime: Date = new Date()
): RescheduleEligibility {
    // Check status first
    if (!isStatusAllowedForReschedule(status)) {
        return { canReschedule: false, blockedReason: 'status' };
    }

    // Check time window
    if (!isWithinRescheduleWindow(appointmentStartTime, leadTimeMinutes, currentTime)) {
        return { canReschedule: false, blockedReason: 'window' };
    }

    return { canReschedule: true, blockedReason: null };
}


export type CancellationEligibility = {
    canCancel: boolean;
    blockedReason: 'status' | 'window' | null;
};

/**
 * Checks if an appointment can be cancelled based on status and time window.
 * 
 * @param status - The appointment status
 * @param appointmentStartTime - The start time of the appointment
 * @param leadTimeMinutes - Minimum lead time in minutes before appointment
 * @param currentTime - Optional current time (defaults to now)
 * @returns Object with canCancel flag and blockedReason if not allowed
 */
export function checkCancellationEligibility(
    status: ApptStatus,
    appointmentStartTime: Date,
    leadTimeMinutes: number,
    currentTime: Date = new Date()
): CancellationEligibility {
    // Check status first
    if (!isStatusAllowedForCancellation(status)) {
        return { canCancel: false, blockedReason: 'status' };
    }

    // Check time window
    if (!isWithinCancellationWindow(appointmentStartTime, leadTimeMinutes, currentTime)) {
        return { canCancel: false, blockedReason: 'window' };
    }

    return { canCancel: true, blockedReason: null };
}

//#endregion
