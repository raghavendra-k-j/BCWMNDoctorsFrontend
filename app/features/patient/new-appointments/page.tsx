import { useRef, useEffect } from "react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Calendar, CalendarPlus, Check } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { CreateApptContext, CreateApptStepId, CreateApptStore } from "./store";
import { SlotSelectView } from "./slot-select-view";
import { ConsultationDetailsView } from "./consulation-details/view";
import { ConfirmCreateApptView } from "./review/view";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";

export default function PatientNewAppointmentsPage() {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const storeRef = useRef<CreateApptStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const patientUser = sessionStore.patientUser;

    if (!storeRef.current) {
        storeRef.current = new CreateApptStore({
            navigate: navigate,
            t: t,
            patientUser: patientUser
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
                        <AdminPageCrumb title="New Online Appointment" variant="active" icon={CalendarPlus} />
                    </AdminTitleGroup>

                    <div className="hidden sm:flex items-center">
                        <Observer>
                            {() => (
                                <div className="flex items-center gap-1">
                                    {store.steps.map((step, index) => {
                                        const isCompleted = store.isStepCompleted(index);
                                        const isCurrent = store.isStepCurrent(index);
                                        const isLast = index === store.steps.length - 1;
                                        return (
                                            <Step
                                                key={step.id}
                                                label={step.label}
                                                isCompleted={isCompleted}
                                                isCurrent={isCurrent}
                                                index={index}
                                                isLast={isLast}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </Observer>
                    </div>
                </AdminPageHeaderBar>

                <AdminFixedContainer >
                    <Observer>
                        {() => {
                            const state = store.initDataState;
                            switch (state.state) {
                                case DataStatus.INIT:
                                case DataStatus.LOADING:
                                    return <AdminPageLoader />;
                                case DataStatus.LOADED:
                                    switch (store.currentStepId) {
                                        case CreateApptStepId.SLOT_SELECT:
                                            return <SlotSelectView />;
                                        case CreateApptStepId.CONSULTATION_DETAILS:
                                            return <ConsultationDetailsView />;
                                        case CreateApptStepId.REVIEW_AND_CONFIRM:
                                            return <ConfirmCreateApptView />;
                                        default:
                                            return null;
                                    }
                                case DataStatus.ERROR:
                                    return (
                                        <AdminPageError
                                            appError={state.error}
                                            onRetry={() => store.loadInitData()}
                                        />
                                    );
                            }
                        }}
                    </Observer>
                </AdminFixedContainer>
            </AdminFixedMain>
        </CreateApptContext.Provider>
    );
}

function Step({ label, isCompleted, isCurrent, index, isLast }: {
    label: string,
    isCompleted: boolean,
    isCurrent: boolean,
    index: number,
    isLast: boolean
}) {
    return (
        <div className="flex items-center gap-1.5 shrink-0">
            <div
                className={cn(
                    "size-6 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                    isCompleted && "bg-success text-on-success",
                    isCurrent && "bg-primary text-on-primary",
                    !isCompleted && !isCurrent && "bg-neutral-200 text-secondary"
                )}
            >
                {isCompleted ? (
                    <Check className="size-3" strokeWidth={4} />
                ) : (
                    <span>{index + 1}</span>
                )}
            </div>

            <span
                className={cn(
                    "text-sm font-medium whitespace-nowrap",
                    (isCompleted || isCurrent) ? "text-strong" : "text-secondary"
                )}
            >
                {label}
            </span>

            {!isLast && <div className="w-2 h-px bg-neutral-300 mx-1" />}
        </div>
    );
}
