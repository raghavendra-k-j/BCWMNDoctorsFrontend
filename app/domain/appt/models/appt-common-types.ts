
/*
 * This enum represents the computed status of an appointment.
 * It is used to display the status of an appointment in a user-friendly way.
 * Code Review: COMPLETED
 */
export enum ApptComputedStatus {
    CONFIRMED = "confirmed",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    AWAITING_CONFIRMATION = "awaitingConfirmation",
    RESERVATION_EXPIRED = "reservationExpired"
}