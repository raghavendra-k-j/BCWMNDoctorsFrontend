import { adminMyProfileProfileRoute } from "@/features/shared/routes/admin-routes";
import { Navigate } from "react-router";

export default function MyProfileRedirect() {
    return <Navigate to={adminMyProfileProfileRoute} replace />;
}
