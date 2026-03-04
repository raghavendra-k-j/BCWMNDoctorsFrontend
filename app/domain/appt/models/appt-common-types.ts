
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
    RESERVATION_EXPIRED = "reservationExpired",
    EXPIRED = "expired"
}


/*
 * Represents the functional payment state of an appointment.
 * Code Review: COMPLETED
 */
export enum ApptComputedPaymentStatus {
    /*
     * No payment is required for this appointment.
     * The appointment was booked as a free consultation.
     */
    FREE = "free",

    /*
     * Payment has neither been approved nor received.
     * The appointment is tentative and the slot hold is still active.
     * User action required: Proceed to payment.
     */
    UNPAID_PENDING = "unpaidPending",

    /*
     * Appointment was cancelled before any payment was either approved or received.
     * No money was involved, no action required.
     * This is a terminal state.
     */
    UNPAID_CANCELLED = "unpaidCancelled",

    /*
     * The slot hold expired before payment was either approved or received.
     * No money was involved, no action required.
     * This is a terminal state.
     */
    UNPAID_EXPIRED = "unpaidExpired",

    /*
     * Payment has been authorized by the gateway and slot hold not expired and ready to capture.
     * Money not received but deducted from the customer's account
     * Frontend or automated scheduler has to trigger capture payment
     */
    APPROVED_PENDING_RECEIPT = "approvedPendingReceipt",

    /*
     * Payment was authorized but the appointment was cancelled before capture.
     * Money not received but deducted from the customer's account and auto refunded by gateway.
     */
    APPROVED_CANCELLED = "approvedCancelled",

    /*
     * Payment was approved but the slot hold expired before capture.
     * Money not received but deducted from the customer's account and auto refunded by gateway.
     */
    APPROVED_EXPIRED = "approvedExpired",

    /*
     * Payment has been successfully received.
     * and appoinment is in either confirmed or completd state
     * If completed, This is the  terminal state
     * If confirmed, Can be cancelled later
     */
    RECEIVED_CONFIRMED = "receivedConfirmed",

    /*
     * Payment has been successfully received and appoinment is cancelled.
     * Refunds are created as per as the business rules.
     * This is a terminal state.
     */
    RECEIVED_CANCELLED = "receivedCancelled",

    /*
     * Edge case: Payment capture happened AFTER the appointment was cancelled.
     * This can occur due to a race condition between payment and cancellation.
     * An immediate full refund is required.
     * This scenario should be flagged for human review.
     */
    RECEIVED_POST_CANCELLATION = "receivedPostCancellation"
}


/*
 * ApptComputedPaymentStatusCategory for UI rendering decisions.
 * Groups ApptComputedPaymentStatus into broader categories.
 * Code Review: COMPLETED
 */
export enum ApptComputedPaymentStatusCategory {
    FREE = "free",
    UNPAID = "unpaid",
    APPROVED = "approved",
    RECEIVED = "received"
}