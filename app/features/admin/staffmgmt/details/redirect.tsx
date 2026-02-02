import { adminStaffDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { Navigate } from "react-router";
import { useStaffIdFromPath } from "./utils";

//Code Review: COMPLETED
export default function StaffDetailRedirect() {
    const staffId = useStaffIdFromPath();
    return (<Navigate
        to={buildRouteUrl(adminStaffDetailsProfileRoute, { pathParams: { staffId: staffId } })}
        replace
    />);
}