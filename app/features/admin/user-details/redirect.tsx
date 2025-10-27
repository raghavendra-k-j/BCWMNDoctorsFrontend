import { adminUserDetailProfileRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Navigate, useParams } from "react-router";

export default function UserDetailRedirect() {
    const params = useParams();
    const userId = params.userId;
    if (!userId) {
        throw new Error("User ID is required to redirect to profile page.");
    }
    return <Navigate to={replaceRouteParams(adminUserDetailProfileRoute, { userId })} replace />;
}