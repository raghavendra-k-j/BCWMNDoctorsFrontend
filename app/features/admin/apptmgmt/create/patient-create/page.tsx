import { CreateApptStepper } from "@/features/common/apptmgmt/create/components/create-appt-stepper";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Calendar, CalendarPlus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ConsultationDetailsView } from "../consulation-details/view";
import { ConfirmCreateApptView } from "../review/view";
import { PatientSlotSelectViewWithStore } from "../patient-slot-select/view";
import { CreateApptContext, CreateApptStepId, CreateApptStore } from "../store";
import type { PatientSlotSelectStore } from "../patient-slot-select/store";

export default function PatientCreateAppointmentPage() {
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);
    const storeRef = useRef<CreateApptStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const patientUser = sessionStore.patientUser;

    // Patient creates appointment - patientUser provided, will use PatientSlotSelectStore
    if (!storeRef.current) {
        storeRef.current = new CreateApptStore({
            navigate: navigate,
            t: t,
            patientUser: patientUser  // Pass the logged-in patient user
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (
        <CreateApptContext.Provider value={store}>
            <AdminFixedMain>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="My Appointments"
                            variant="inactive"
                            to={PatientAppointmentsRoute}
                            icon={Calendar}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="New Appointment"
                            variant="active"
                            icon={CalendarPlus}
                        />
                    </AdminTitleGroup>
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                const completedStepIndices = new Set<number>();
                                for (let i = 0; i < store.steps.length; i++) {
                                    if (store.isStepCompleted(i)) {
                                        completedStepIndices.add(i);
                                    }
                                }
                                const currentStepIndex = store.steps.findIndex(s => s.id === store.currentStepId);

                                return (
                                    <div className="hidden sm:flex items-center">
                                        <CreateApptStepper
                                            steps={store.steps}
                                            currentStepIndex={currentStepIndex}
                                            completedStepIndices={completedStepIndices}
                                        />
                                    </div>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </AdminPageHeaderBar>

                <AdminFixedContainer>
                    <Observer>
                        {() => {
                            const state = store.initDataState;
                            switch (state.state) {
                                case DataStatus.INIT:
                                case DataStatus.LOADING:
                                    return (<AdminPageLoader />);
                                case DataStatus.LOADED:
                                    switch (store.currentStepId) {
                                        case CreateApptStepId.SLOT_AND_PATIENT:
                                            return <PatientSlotSelectViewWithStore store={store.slotSelectionStore as PatientSlotSelectStore} />;
                                        case CreateApptStepId.CONSULTATION_DETAILS:
                                            return <ConsultationDetailsView />;
                                        case CreateApptStepId.REVIEW_AND_CONFIRM:
                                            return <ConfirmCreateApptView />;
                                        default:
                                            const _never: never = store.currentStepId;
                                            throw new Error(`Unknown view: ${_never}`);
                                    }
                                case DataStatus.ERROR:
                                    return (<AdminPageError
                                        appError={state.error}
                                        onRetry={() => store.loadInitData()}
                                    />);
                            }
                        }}
                    </Observer>
                </AdminFixedContainer>
            </AdminFixedMain>
        </CreateApptContext.Provider>
    );
}
