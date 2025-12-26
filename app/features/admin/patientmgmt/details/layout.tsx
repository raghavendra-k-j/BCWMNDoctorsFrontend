import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminPatientDetailsOverviewRoute, adminPatientDetailsProfileRoute, adminPatientDetailsObstetricHistoryRoute, adminPatientDetailsMedicalHistoryRoute, adminPatientDetailsCurrentPregnancyRoute, adminPatientsListRoute, adminPatientDetailsConsultationFormRoute, adminPatientDetailsGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from 'react-i18next';
import { Outlet } from "react-router";
import { PatientDetailsContext, usePatientDetailsStore } from "./context";
import { PatientDetailsStore } from "./store";
import { patientDetailsTabRoute, usePatientIdFromPath } from "./utils";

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
    const t = store.t;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t('all_patients_page_title', { ns: patientManagementNamespace })}
                    variant="inactive"
                    to={adminPatientsListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={patientDetails.name}
                    variant="active"
                />
                <PatientDetailsInfo />
            </AdminTitleGroup>
            <NavigationSection />
        </AdminTabbedPageHeaderBar>
    );
}

function PatientDetailsInfo() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    return (
        <div className="flex items-center gap-6 text-sm text-secondary ml-4">
            <span>Age: {patientDetails.age}</span>
            <span>Phone: {patientDetails.phone}</span>
            <span>Hospital No: {patientDetails.hospitalNo || 'N/A'}</span>
        </div>
    );
}

function NavigationSection() {
    const store = usePatientDetailsStore();
    const t = store.t;
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsOverviewRoute, store.patientId)}>
                    {t('patient_details_tab_overview', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsProfileRoute, store.patientId)}>
                    {t('patient_details_tab_profile', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>
                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsMedicalHistoryRoute, store.patientId)}>
                    {t('patient_details_tab_medical_history', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>
                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsObstetricHistoryRoute, store.patientId)}>
                    {t('patient_details_tab_obstetric_history', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>



                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsCurrentPregnancyRoute, store.patientId)}>
                    {t('patient_details_tab_current_pregnancy', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsConsultationFormRoute, store.patientId)}>
                    {t('patient_details_tab_consultation_form', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>
                <AdminNavTabsTrigger
                    to={patientDetailsTabRoute(adminPatientDetailsGynecologyRecordsRoute, store.patientId)}>
                    {t('patient_details_tab_gynecology_records', { ns: patientManagementNamespace })}
                </AdminNavTabsTrigger>

                {/* Debug: Manual Navigation Button */}
                <div className="flex items-center px-2">
                    <button
                        type="button"
                        className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded border border-red-200 hover:bg-red-200"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log("Debug: Manual navigation clicked");
                            const url = patientDetailsTabRoute(adminPatientDetailsGynecologyRecordsRoute, store.patientId);
                            console.log("Debug: Navigating to", url);
                            window.location.href = url; // Force hard navigation to test
                        }}
                    >
                        Force Gynac
                    </button>
                </div>

            </AdminNavTabsList>
        </AdminNavTabs>
    );
}
