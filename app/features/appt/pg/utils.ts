/**
 * Utility functions for appointment payment URLs
 */

//#region Routes
/**
 * Payment route path pattern
 */
export const paymentRoute = "/pay-appointment/:apptId";

/**
 * Generates the full URL for an appointment payment page
 */
export function getPaymentUrl(apptId: string): string {
    const path = paymentRoute.replace(":apptId", apptId);
    return `${window.location.origin}${path}`;
}

/**
 * Generates just the path for an appointment payment page (without origin)
 */
export function getPaymentPath(apptId: string): string {
    return paymentRoute.replace(":apptId", apptId);
}
//#endregion
