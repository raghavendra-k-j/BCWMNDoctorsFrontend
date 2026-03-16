import { UserType } from "@/domain/common/models/user-type";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { Navigate } from "react-router";

export default function RedirectPage() {
    return <Navigate to={getUserHomeRoute(UserType.PATIENT)} replace />;
}