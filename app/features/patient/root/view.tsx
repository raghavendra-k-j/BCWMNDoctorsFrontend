import { facilityConfig } from "@/core/config/facility-config";
import { AccountSetupGuard } from "@/features/session/account-setup-guard";
import { useSessionStore } from "@/features/session/context";
import { patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { patientNamespace } from "@/i18n/namespaces";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, Outlet } from "react-router";
import { PatientRootContext } from "./context";
import { PatientRootStore } from "./store";

/**
 * Handles
 * - Authentication(Patient Must Be Logged in to Access)
 * - Account Setup Guard(Account Setup Not Completed Redirect to Setup)
*/
export default function PatientRootProvider() {
    const {t} = useTranslation(patientNamespace);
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
            <title>{t("rootLayout.pageTitle", {facilityName: facilityConfig.brandName})}</title>
            <PatientRootContext.Provider value={store}>
                <AccountSetupGuard>
                    <Outlet />
                </AccountSetupGuard>
            </PatientRootContext.Provider>
        </>
    );
}
