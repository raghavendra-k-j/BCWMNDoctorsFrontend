import { isPasswordChangeRequired } from "@/domain/common/models/password-change-requirement";
import { useSessionStore } from "@/features/session/context";
import { accountSetupRoute } from "@/features/shared/routes/auth-routes";
import { Navigate } from "react-router";

export function AccSetupGuard({ children }: { children: React.ReactNode }) {
    const sessionStore = useSessionStore();
    const { isLoggedIn, currentUser } = sessionStore;
    if (isLoggedIn) {
        // if (currentUser.consentAcceptance.needsAcceptance() || isPasswordChangeRequired(currentUser.passwordChangeRequirement)) {
        //     return <Navigate to={accountSetupRoute} replace />;
        // }
        // if(currentUser.userType.isStaff && sessionStore.adminUser.sessionRole.type.isDoctor && sessionStore.adminUser.doctorProfileCompleted !== true) {
        //     return <Navigate to={accountSetupRoute} replace />;
        // }
    }
    return <>{children}</>;
}