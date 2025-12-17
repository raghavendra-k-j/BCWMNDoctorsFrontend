/**
 * Appointment Payment Gateway Models
 */

import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import type { ConsultationMode } from "@/domain/common/models/consulation-mode";

//#region Page State
/**
 * Payment page state enum tracking the lifecycle of the payment flow.
 */
export type ApptPaymentPageState =
    | "loading"             // Fetching appointment details
    | "loaded"              // Ready to display payment info
    | "error"               // Error loading appointment
    | "already_paid"        // Payment already completed
    | "free_appointment"    // No payment needed
    | "cancelled"           // Appointment cancelled
    | "no_order_id"         // No Razorpay order ID available
    | "sdk_loading"         // Loading Razorpay SDK
    | "ready"               // SDK loaded, ready to pay
    | "processing"          // Payment in progress
    | "success"             // Payment completed
    | "failure";            // Payment failed
//#endregion

//#region Data Models
/**
 * Appointment details required for rendering the payment page.
 */
export type ApptPaymentData = {
    apptId: string;
    apptCode: string;
    apptUid: string;
    // Patient Info
    patientName: string;
    patientPhone: string | null;
    patientEmail: string | null;
    // Doctor Info
    doctorName: string;
    doctorSpeciality: string | null;
    doctorProfilePicUrl: string | null;
    // Appointment Info
    consultationMode: ConsultationMode;
    appointmentDate: Date;
    appointmentStartTime: Date;
    appointmentEndTime: Date;
    // Payment Info
    paymentStatus: ApptPaymentStatus;
    totalAmount: number;
    pgRefId: string | null; // Razorpay order ID
    isFreeAppointment: boolean;
};
//#endregion

//#region Payment Response Types
/** Structure of a successful payment response from Razorpay. */
export type PaymentSuccessResponse = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
};

/** Structure of a failed payment response from Razorpay. */
export type PaymentFailureResponse = {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
};
//#endregion

//#region Options
/** User contact information for pre-filling the payment modal. */
export type PaymentPrefill = {
    name?: string;
    email?: string;
    contact?: string;
};
//#endregion
