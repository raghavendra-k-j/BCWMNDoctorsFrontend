import { facilityConfig } from "@/core/config/facility-config";
import { AccountSetupGuard } from "@/features/session/account-setup-guard";
import { useSessionStore } from "@/features/session/context";
import { adminLoginRoute } from "@/features/shared/routes/auth-routes";
import { useEffect, useMemo } from "react";
import { Navigate, Outlet } from "react-router";
import { AdminRootContext } from "./context";
import { AdminRootStore } from "./store";

export default function AdminRootProvider() {
    const session = useSessionStore();

    // Initialize Store
    const store = useMemo(() => new AdminRootStore(), []);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // If not logged in as admin, redirect to login
    if (!session.isAdminLoggedIn) {
        return <Navigate to={adminLoginRoute} replace />;
    }

    return (
        <>
            <title>{`${facilityConfig.brandName} | Admin Portal`}</title>
            <AdminRootContext.Provider value={store}>
                <AccountSetupGuard>
                    <Outlet />
                </AccountSetupGuard>
            </AdminRootContext.Provider>
        </>
    );
}
