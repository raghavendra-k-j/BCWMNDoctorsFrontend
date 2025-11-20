import type { NavigateFunction } from "react-router";
import { adminPatientDetailRoute } from "@/features/shared/utils/patient-mgmnt-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

export function navigateToPatientDetails(navigate: NavigateFunction, patientId: string) {
    navigate(replaceRouteParams(adminPatientDetailRoute, { patientId }));
}