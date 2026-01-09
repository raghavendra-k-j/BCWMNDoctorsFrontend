import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

/** Page state lifecycle for the payment component (enum-based) */
export const ApptPayPageState = {
    INIT: "init",                   // Initial state before mount
    LOADING: "loading",             // Loading appointment details
    SYNCING: "syncing",             // Syncing payment status from PG
    READY: "ready",                 // Ready to show pay button
    PROCESSING: "processing",       // Payment modal is open
    SUCCESS: "success",             // Payment completed successfully
    FAILURE: "failure",             // Payment failed
    ERROR: "error",                 // Error loading data
    ALREADY_PAID: "already_paid",   // Payment already completed
    FREE_APPT: "free_appt",         // No payment needed
} as const;

export type ApptPayPageStateType = typeof ApptPayPageState[keyof typeof ApptPayPageState];

/** Props accepted by the ApptPayView component */
export type ApptPayViewProps = {
    appointmentId: string;
    triggerPaymentOnLoad?: boolean;     // If true, starts payment immediately on load
    onPaymentSuccess: () => void;       // Required: callback after successful payment
    onPaymentFailure: () => void;       // Required: callback after failed payment
};

/** Razorpay success response payload */
export type RZPPaymentSuccessPayload = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
};

/** Razorpay failure response payload */
export type RZPPaymentFailurePayload = {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
};

/** User contact information for pre-filling the payment modal */
export type PaymentPrefill = {
    name?: string;
    email?: string;
    contact?: string;
};

