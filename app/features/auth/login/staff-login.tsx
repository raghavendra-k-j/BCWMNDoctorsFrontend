import { UserType } from "@/domain/common/models/user-type";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { useSearchParams } from "react-router";
import { LoginView } from "./view";

/**
 * Staff login page wrapper.
 * Extracts redirect path from URL params and passes UserType.STAFF to the LoginView.
 * Code Review: DONE
 */
export default function StaffLoginPage() {
    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, adminHomeRoute);
    const identifier = searchParams.get("identifier") ?? undefined;
    return <LoginView userType={UserType.STAFF} redirectPath={redirectPath} prefillIdentifier={identifier} />;
}
