import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from 'react-i18next';
import { Outlet } from "react-router";
import { PatientDetailsContext } from "./context";
import { PatientDetailsSidebar } from "./sidebar";
import { PatientDetailsStore } from "./store";
import { usePatientIdFromPath } from "./utils";

export default function PatientDetailsLayout() {
    const patientId = usePatientIdFromPath();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([patientManagementNamespace]);
    const storeRef = useRef<PatientDetailsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientDetailsStore({
            patientId: patientId,
            sessionStore: sessionStore,
            t: t,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.patientDetailsState.isInit) {
            store.loadPatientDetails();
        }
    }, []);

    return (
        <PatientDetailsContext.Provider value={store}>
            <Observer>
                {() => {
                    const MainComponent = store.patientDetailsState.isLoaded ? AdminFixedMain : AdminScrollableMain;
                    let content: ReactNode;
                    if (store.patientDetailsState.isLoaded) {
                        content = (
                            <div className="flex h-full w-full overflow-hidden">
                                <PatientDetailsSidebar />
                                <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">
                                    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                                        <Outlet />
                                    </div>
                                </div>
                            </div>
                        );
                    } else if (store.patientDetailsState.isError) {
                        const appError = store.patientDetailsState.error;
                        content = <AdminPageError
                            appError={appError}
                            onRetry={() => store.loadPatientDetails()}
                        />;
                    } else {
                        content = <AdminPageLoader />;
                    }
                    return <MainComponent>{content}</MainComponent>;
                }}
            </Observer>
        </PatientDetailsContext.Provider>
    );
}
