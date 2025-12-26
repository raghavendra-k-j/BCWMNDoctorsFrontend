import { useSessionStore } from "@/features/session/context";
import { accountSetupRoute, onboardingRoute } from "@/features/shared/routes/auth-routes";
import { Navigate } from "react-router";

export function AccSetupGuard({ children }: { children: React.ReactNode }) {
    const { isLoggedIn, currentUser } = useSessionStore();
    if (isLoggedIn) {
        if (!currentUser.accountSetupCompleted) {
            return <Navigate to={accountSetupRoute} replace />;
        }
        if (!currentUser.onboardingCompleted) {
            return <Navigate to={onboardingRoute} replace />;
        }
    }
    return <>{children}</>;
}