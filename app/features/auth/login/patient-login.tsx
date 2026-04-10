import { UserType } from "@/domain/common/models/user-type";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { useSearchParams } from "react-router";
import { LoginView } from "./view";

/**
 * Patient login page wrapper.
 * Extracts redirect path from URL params and passes UserType.PATIENT to the LoginView.
 * Code Review: DONE
 */
export default function PatientLoginPage() {
    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, patientHomePageRoute);
    const identifier = searchParams.get("identifier") ?? undefined;
    return <LoginView userType={UserType.PATIENT} redirectPath={redirectPath} prefillIdentifier={identifier} />;
}
