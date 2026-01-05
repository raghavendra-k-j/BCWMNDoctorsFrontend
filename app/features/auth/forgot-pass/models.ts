/**
 * Password reset method - Email or Phone
 */
export type ResetMethod = "EMAIL" | "PHONE";

/**
 * Flow steps for password reset
 */
export type ResetFlowStep = "INITIATE" | "OTP_INPUT" | "SET_PASSWORD" | "SUCCESS";
