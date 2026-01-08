import { useSessionStore } from "@/features/session/context";
import { accountSetupRoute } from "@/features/shared/routes/auth-routes";
import { Observer } from "mobx-react-lite";
import { Navigate } from "react-router";

export function AccountSetupGuard({ children }: { children: React.ReactNode }) {
    const sessionStore = useSessionStore();
    return (<Observer>
        {() => {
            if (sessionStore.isLoggedIn) {
                const currentUser = sessionStore.currentUser;
                if (!currentUser.accountSetupCompleted) {
                    return <Navigate to={accountSetupRoute} replace />;
                }
            }
            return <>{children}</>;
        }}
    </Observer>);
}