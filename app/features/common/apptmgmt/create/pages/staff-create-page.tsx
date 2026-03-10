import { CreateApptStepper } from "@/features/common/apptmgmt/create/components/create-appt-stepper";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Calendar, CalendarPlus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { CreateApptContext, CreateApptStepId, CreateApptStore } from "../store";
import { ConsultationDetailsView } from "../views/consultation-details-view";
import { ConfirmCreateApptView } from "../views/review-view";
import { SlotSelectView } from "../views/staff-slot-select-view";

export default function StaffCreateAppointmentPage() {
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);
    const storeRef = useRef<CreateApptStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const sessionRoleType = sessionStore.adminUser.sessionRole.type;
    if (!storeRef.current) {
        storeRef.current = new CreateApptStore({
            navigate: navigate,
            t: t,
            patientUser: null,
            showConsultationModeField: false,
            showConsultationFeeInfoModal: false,
            allowFeeEditing: true,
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
            <AdminMain scrollable={false}>

                <AdminPageHeaderBar className="@container/create-appt-appbar">
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={sessionRoleType.isDoctor ? t('myApptsList.pageTitle') : t('apptsList.pageTitle')}
                            variant="inactive"
                            to={adminAppointmentsListRoute}
                            icon={Calendar}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title={t('create.pageTitle')}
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
                                    <div className="hidden @2xl/create-appt-appbar:block">
                                        <CreateApptStepper
                                            steps={store.steps}
                                            currentStepIndex={currentStepIndex}
                                            completedStepIndices={completedStepIndices}
                                            onStepClick={(stepId) => store.changeStepView(stepId as CreateApptStepId)}
                                        />
                                    </div>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </AdminPageHeaderBar>

                <Observer>
                    {() => {
                        const state = store.initDataState;
                        switch (state.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return (<AdminContainer>
                                    <AdminPageLoader />
                                </AdminContainer>);
                            case DataStatus.LOADED:
                                switch (store.currentStepId) {
                                    case CreateApptStepId.SLOT_AND_PATIENT:
                                        return <SlotSelectView />;
                                    case CreateApptStepId.CONSULTATION_DETAILS:
                                        return (<AdminViewContainer>
                                            <ConsultationDetailsView />
                                        </AdminViewContainer>);
                                    case CreateApptStepId.REVIEW_AND_CONFIRM:
                                        return (<AdminViewContainer>
                                            <ConfirmCreateApptView />
                                        </AdminViewContainer>);
                                    default:
                                        const _never: never = store.currentStepId;
                                        throw new Error(`Unknown view: ${_never}`);
                                }
                            case DataStatus.ERROR:
                                return (<AdminContainer>
                                    <AdminPageError
                                        appError={state.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                </AdminContainer>);
                        }
                    }}
                </Observer>
            </AdminMain>
        </CreateApptContext.Provider>
    );
}

function AdminViewContainer({ children }: { children: React.ReactNode }) {
    return (
        <AdminContainer scrollable={false} className="p-0">
            {children}
        </AdminContainer>
    );
}
