import { adminPatientDetailsOverviewRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Navigate } from "react-router";
import { usePatientIdFromPath } from "./utils";

export default function PatientDetailRedirect() {
    const patientId = usePatientIdFromPath();
    return (<Navigate
        to={replaceRouteParams(adminPatientDetailsOverviewRoute, { patientId: patientId })}
        replace
    />);
}