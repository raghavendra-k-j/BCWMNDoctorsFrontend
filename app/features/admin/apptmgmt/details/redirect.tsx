import { adminAppointmentDetailsOverviewRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { Navigate } from "react-router";
import { useApptId } from "./utils";

export default function ApptDetailsRedirect() {
    const apptId = useApptId();
    return (<Navigate
        to={buildRouteUrl(adminAppointmentDetailsOverviewRoute, {
            pathParams: { appointmentId: apptId }
        })}
        replace
    />);
}