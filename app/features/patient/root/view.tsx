import { facilityConfig } from "@/core/config/facility-config";
import { AccSetupGuard } from "@/features/session/acc-setup-guard";
import { useSessionStore } from "@/features/session/context";
import { patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { useEffect, useMemo } from "react";
import { Navigate, Outlet } from "react-router";
import { PatientRootContext } from "./context";
import { PatientRootStore } from "./store";

export default function PatientRootProvider() {
    const session = useSessionStore();

    // Initialize Store
    const store = useMemo(() => new PatientRootStore(), []);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // If not logged in as patient, redirect to login
    if (!session.isPatientLoggedIn) {
        return <Navigate to={patientLoginRoute} replace />;
    }

    return (
        <>
            <title>{`${facilityConfig.brandName} | Patient Portal`}</title>
            <PatientRootContext.Provider value={store}>
                <AccSetupGuard>
                    <Outlet />
                </AccSetupGuard>
            </PatientRootContext.Provider>
        </>
    );
}
