import { adminUpsertPatientRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import type { AppointmentDetailsStore } from "../store";

export function copyPatientLinkFromAppointment(store: AppointmentDetailsStore, message?: string) {
    const patient = store.details.patient;
    const patientUrl = replaceRouteParams(adminUpsertPatientRoute, { patientId: patient.id.toString() });
    copyToClipboard(window.location.origin + patientUrl, { message: message || "Patient link copied to clipboard" });
}