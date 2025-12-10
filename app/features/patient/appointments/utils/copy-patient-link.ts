import { adminUpsertPatientRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import type { ApptDetailsStore } from "../../apptmgmt/details/store";

export function copyPatientApptLink(store: ApptDetailsStore, message?: string) {
    const patient = store.apptDetails.patientInfo;
    const patientUrl = replaceRouteParams(adminUpsertPatientRoute, { patientId: patient.patientId.toString() });
    copyToClipboard(window.location.origin + patientUrl, { message: message || "Patient link copied to clipboard" });
}