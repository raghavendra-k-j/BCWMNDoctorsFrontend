import { useSessionStore } from "@/features/session/context";
import { accountSetupRoute } from "@/features/shared/routes/auth-routes";
import { Navigate } from "react-router";

export function AccSetupGuard({ children }: { children: React.ReactNode }) {
    const sessionStore = useSessionStore();
    const { isLoggedIn, currentUser } = sessionStore;
    if (isLoggedIn) {
        if (!currentUser.accountSetupCompleted) {
            return <Navigate to={accountSetupRoute} replace />;
        }
    }
    return <>{children}</>;
}