import { replaceRouteParams } from "./route-utils";
import type { PatientId } from "@/domain/common/types/patient-id";

export const adminPatientDetailRoute = "/admin/patients/:patientId/profile";

export const routePatientDetailById = (id: PatientId) => replaceRouteParams(adminPatientDetailRoute, { patientId: id.toString() });