import { adminStaffDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Navigate } from "react-router";
import { useStaffIdFromPath } from "./utils";

export default function StaffDetailRedirect() {
    const staffId = useStaffIdFromPath();
    return (<Navigate
        to={replaceRouteParams(adminStaffDetailsProfileRoute, { staffId: staffId.toString() })}
        replace
    />);
}