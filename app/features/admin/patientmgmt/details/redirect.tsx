import { adminPatientDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { Navigate } from "react-router";
import { usePatientIdFromPath } from "./utils";

/*
Patient Details Index Page that automatically redirects the user to profile page
Code Review: COMPLETED
*/
export default function PatientDetailRedirect() {
    const patientId = usePatientIdFromPath();
    const url = buildRouteUrl(adminPatientDetailsProfileRoute, { pathParams: { patientId: patientId } });
    return (<Navigate to={url} replace />);
}