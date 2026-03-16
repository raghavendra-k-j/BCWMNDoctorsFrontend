import { CreateApptStepper } from "@/features/common/apptmgmt/create/components/create-appt-stepper";
import { useSessionStore } from "@/features/session/context";
import {
    PatientAppBarButton,
    PatientAppBarLeading,
    PatientAppBarTitle,
    PatientPageAppBar
} from "@/features/shared/components/patient-containers/page-appbar";
import { PatientPageContainer } from "@/features/shared/components/patient-containers/page-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { patientAppointmentListRoute } from "@/features/shared/routes/patient-routes";
import { navigateBackOrFallback } from "@/features/shared/utils/nav-util";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { CreateApptContext, CreateApptStepId, CreateApptStore, useCreateApptStore } from "../store";
import type { PatientSlotSelectStore } from "../stores/patient-slot-select-store";
import { ConsultationDetailsView } from "../views/consultation-details-view";
import { PatientSlotSelectViewWithStore } from "../views/patient-slot-select-view";
import { ConfirmCreateApptView } from "../views/review-view";

export default function PatientCreateAppointmentPage() {
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);
    const storeRef = useRef<CreateApptStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const patientUser = sessionStore.patientUser;

    if (!storeRef.current) {
        storeRef.current = new CreateApptStore({
            navigate: navigate,
            t: t,
            patientUser: patientUser,
            showConsultationModeField: false,
            showConsultationFeeInfoModal: false,
            allowFeeEditing: false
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
            <PatientPageContainer scrollable={false}>
                <PatientCreatePageHeader />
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
                                        return (
                                            <PatientViewContainer>
                                                <ConsultationDetailsView />
                                            </PatientViewContainer>
                                        );
                                    case CreateApptStepId.REVIEW_AND_CONFIRM:
                                        return (
                                            <PatientViewContainer>
                                                <ConfirmCreateApptView />
                                            </PatientViewContainer>
                                        );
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
            </PatientPageContainer>
        </CreateApptContext.Provider>
    );
}

function PatientCreatePageHeader() {
    const navigate = useNavigate();
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);
    const store = useCreateApptStore();

    return (
        <PatientPageAppBar
            leading={
                <PatientAppBarLeading>
                    <PatientAppBarButton
                        icon={ArrowLeft}
                        onClick={() => navigateBackOrFallback(navigate, patientAppointmentListRoute)}
                        tooltip={t('actions.back', { ns: baseNamespace })}
                    />
                    <PatientAppBarTitle>{t('labels.newAppt', { ns: apptBaseNamespace })}</PatientAppBarTitle>
                </PatientAppBarLeading>
            }
            trailing={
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
                                        onStepClick={(stepId) => store.changeStepView(stepId as CreateApptStepId)}
                                    />
                                </div>
                            );
                        }
                        return null;
                    }}
                </Observer>
            }
        />
    );
}



function PatientViewContainer({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex-1 flex flex-col min-h-0">
            {children}
        </div>
    );
}
