/**
 * Appointment Payment Gateway Constants
 */

//#region Razorpay SDK
/** URL to the Razorpay checkout script. */
export const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

/** Razorpay Key ID (should be env variable in production). */
export const RAZORPAY_KEY = "rzp_test_RfxXxtymEhNaIH";
//#endregion

//#region Theme
/** Default theme color for Razorpay checkout matching app primary color. */
export const DEFAULT_THEME_COLOR = "#6b5bd0";
//#endregion

//#region Error Detection
/** Known Razorpay error message patterns to intercept and handle gracefully. */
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
