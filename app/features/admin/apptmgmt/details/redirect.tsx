import { adminAppointmentDetailsOverviewRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Navigate, useParams } from "react-router";

export default function AppointmentDetailsRedirect() {
    const params = useParams();
    const appointmentId = params.appointmentId;
    if (!appointmentId) {
        throw new Error("Appointment ID is required to redirect to overview page.");
    }
    return <Navigate to={replaceRouteParams(adminAppointmentDetailsOverviewRoute, { appointmentId })} replace />;
}