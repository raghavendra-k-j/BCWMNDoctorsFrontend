import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { DataStatus } from "@/ui/utils/data-state";
import { Calendar, CalendarPlus, Check } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ConsultationDetailsView } from "../consulation-details/view";
import { ConfirmCreateApptView } from "../review/view";
import { SlotSelectView } from "../slot-select/view";
import { CreateApptContext, CreateApptStepId, CreateApptStore, useCreateApptStore } from "./store";


export default function CreateAppointmentPage() {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const storeRef = useRef<CreateApptStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const sessionRoleType = sessionStore.adminUser.sessionRole.type;

    if (!storeRef.current) {
        storeRef.current = new CreateApptStore({
            navigate: navigate,
            t: t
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
                {/* Header */}
                <AdminPageHeaderBar>
                    {/* Title Group */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={sessionRoleType.isDoctor ? t('my-appts-list.page-title') : t('appts-list.page-title')}
                            variant="inactive"
                            to={adminAppointmentsListRoute}
                            icon={Calendar}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title={t('create.page-title')}
                            variant="active"
                            icon={CalendarPlus}
                        />
                    </AdminTitleGroup>
                    {/* Stepper */}
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                return <CreateAppointmentStepper />
                            }
                            return null;
                        }}
                    </Observer>

                </AdminPageHeaderBar>

                {/* Main Content */}
                <AdminScrollableContainer>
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
                                            return <SlotSelectView />;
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
                </AdminScrollableContainer>
            </AdminFixedMain>
        </CreateApptContext.Provider>
    );
}

type StepProps = {
    label: string;
    isCompleted: boolean;
    isCurrent: boolean;
    index: number;
    isLast: boolean;
};

function Step({ label, isCompleted, isCurrent, index, isLast }: StepProps) {
    return (
        <div className="flex items-center gap-1.5">
            <div
                className={cn(
                    "size-6 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                    isCompleted && "bg-success text-on-success",
                    isCurrent && "bg-primary text-on-primary",
                    !isCompleted && !isCurrent && "bg-neutral-200 text-neutral-600"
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
                    (isCompleted || isCurrent) && "text-strong",
                    !isCompleted && !isCurrent && "text-secondary"
                )}
            >
                {label}
            </span>

            {!isLast && <div className="w-2 h-px bg-neutral-300 mx-1" />}
        </div>
    );
}


function CreateAppointmentStepper() {
    const store = useCreateApptStore();
    return (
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
    );
}