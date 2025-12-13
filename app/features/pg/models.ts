/**
 * Payment Gateway Models
 * 
 * Types and interfaces for Razorpay payment integration
 */

//#region Payment Status
export type PaymentStatus = 
    | "idle" 
    | "loading_sdk" 
    | "ready" 
    | "processing" 
    | "success" 
    | "failure";
//#endregion

//#region Payment Response Types
export type PaymentSuccessResponse = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
};

export type PaymentFailureResponse = {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
};
//#endregion

//#region Prefill Options
export type PaymentPrefill = {
    name?: string;
    email?: string;
    contact?: string;
};
//#endregion

//#region Theme Options
export type PaymentTheme = {
    color?: string;
};
//#endregion

//#region Payment View Props
export type PaymentViewProps = {
    /** Razorpay API Key (required) */
    razorpayKey: string;
    /** Order ID from Razorpay (required) */
    orderId: string;
    /** Pre-fill customer information (optional) */
    prefill?: PaymentPrefill;
    /** Theme customization (optional) */
    theme?: PaymentTheme;
};
//#endregion

//#region Payment Store Params
export type PaymentStoreParams = PaymentViewProps;
//#endregion
