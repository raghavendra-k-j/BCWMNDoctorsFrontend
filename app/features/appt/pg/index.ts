/**
 * Appointment Payment Gateway Feature
 * 
 * Provides a payment page for appointments at /pay-appointment/:apptId
 */

// Utility functions
export { getPaymentUrl, getPaymentPath, paymentRoute } from "./utils";

// Models
export type {
    ApptPaymentPageState,
    ApptPaymentData,
    PaymentSuccessResponse,
    PaymentFailureResponse,
    PaymentPrefill
} from "./models";
