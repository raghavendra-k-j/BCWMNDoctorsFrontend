import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { baseNamespace, patientManagementNamespace } from '@/i18n/namespaces';
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { Outlet } from "react-router";
import { PatientDetailsContext } from "./context";
import { PatientDetailsSidebar } from "./sidebar";
import { PatientDetailsStore } from "./store";
import { usePatientIdFromPath } from "./utils";

export default function PatientDetailsLayout() {
    const patientId = usePatientIdFromPath();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([patientManagementNamespace, baseNamespace]);

    const store = useMemo(() => new PatientDetailsStore({
        patientId: patientId,
        sessionStore: sessionStore,
        t: t,
    }), [patientId, sessionStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PatientDetailsContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.initDataState.isLoaded) {
                        return (
                            <AdminMain className="flex-row">
                                <PatientDetailsSidebar />
                                <Outlet />
                            </AdminMain>
                        );
                    }

                    if (store.initDataState.isError) {
                        const appError = store.initDataState.error;
                        return (
                            <AdminMain centered scrollable>
                                <AdminPageError
                                    appError={appError}
                                    onRetry={() => store.loadPatientDetails()}
                                />
                            </AdminMain>
                        );
                    }

                    return (
                        <AdminMain centered scrollable>
                            <AdminPageLoader />
                        </AdminMain>
                    );
                }}
            </Observer>
        </PatientDetailsContext.Provider>
    );
}
