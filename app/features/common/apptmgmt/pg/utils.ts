import { patientApptPgRoute } from "@/features/shared/routes/patient-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";

/**
 * Constructs the relative route path for appointment payment.
 * Used for internal client-side navigation.
 * Code Review: COMPLETED
 */
export function apptPgURL(appointmentId: string) {
    return buildRouteUrl(patientApptPgRoute, { pathParams: { appointmentId: appointmentId } });
}

/**
 * Generates the fully qualified URL for appointment payment.
 * Intended for sharing or external navigation usage.
 * Code Review: COMPLETED
 */
export function apptPgFullURL(appointmentId: string) {
    const url = apptPgURL(appointmentId);
    return new URL(url, window.location.origin).href;
}