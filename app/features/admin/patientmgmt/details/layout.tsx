import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminPatientDetailsOverviewRoute, adminPatientDetailsProfileRoute, adminPatientsListRoute } from "@/features/shared/routes/admin-routes";
import { patientMgmtNamespace } from "@/i18n/namespaces";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { PatientDetailsContext, usePatientDetailsStore } from "./context";
import { PatientDetailsStore } from "./store";
import { patientDetailsTabRoute, usePatientIdFromPath } from "./utils";

export default function PatientDetailsLayout() {
    const patientId = usePatientIdFromPath();
    const sessionStore = useSessionStore();
    const storeRef = useRef<PatientDetailsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientDetailsStore({
            patientId: patientId,
            sessionStore: sessionStore,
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
                        content = <><Header /><Outlet /></>;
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


export function Header() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="All Patients"
                    variant="inactive"
                    to={adminPatientsListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={patientDetails.name}
                    variant="active"
                />
            </AdminTitleGroup>
            <NavigationSection />
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    const store = usePatientDetailsStore();
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsOverviewRoute, store.patientId)}>
                    Overview
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsProfileRoute, store.patientId)}>
                    Profile
                </AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}
