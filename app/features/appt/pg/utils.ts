/**
 * Utility functions for appointment payment URLs
 */

/**
 * Payment route path pattern
 */
export const paymentRoute = "/pay-appointment/:apptId";

/**
 * Generates the full URL for an appointment payment page
 * @param apptId - The appointment ID
 * @returns The full payment URL (e.g., https://domain.com/pay-appointment/123)
 */
export function getPaymentUrl(apptId: string): string {
    const path = paymentRoute.replace(":apptId", apptId);
    return `${window.location.origin}${path}`;
}

/**
 * Generates just the path for an appointment payment page (without origin)
 * @param apptId - The appointment ID
 * @returns The payment path (e.g., /pay-appointment/123)
 */
export function getPaymentPath(apptId: string): string {
    return paymentRoute.replace(":apptId", apptId);
}
