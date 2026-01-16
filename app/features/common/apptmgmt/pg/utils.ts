import { patientApptPgRoute } from "@/features/shared/routes/patient-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";

export function apptPgURL(appointmentId: string) {
    return buildRouteUrl(patientApptPgRoute, { pathParams: { appointmentId: appointmentId } });
}