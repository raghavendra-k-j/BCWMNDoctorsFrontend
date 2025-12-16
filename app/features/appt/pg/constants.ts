/**
 * Appointment Payment Gateway Constants
 */

//#region Razorpay SDK
export const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

// For production, this should come from environment variables
export const RAZORPAY_KEY = "rzp_test_RfxXxtymEhNaIH";
//#endregion

//#region Theme
/**
 * Default theme color matching the app's primary color (--color-primary / gigas-600)
 * Used for Razorpay checkout styling
 */
export const DEFAULT_THEME_COLOR = "#6b5bd0";
//#endregion

//#region Error Detection
/**
 * Known Razorpay error messages that we intercept from browser alerts
 * to show our own user-friendly UI instead
 */
export const RAZORPAY_ALERT_PATTERNS = [
    "something went wrong",
    "payment failed",
    "order already paid",
    "order has been paid",
    "invalid order",
    "order not found",
    "order expired",
] as const;
//#endregion
