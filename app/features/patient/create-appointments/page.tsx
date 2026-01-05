import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Calendar, CalendarPlus, Check } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { CreateApptContext, CreateApptStepId, CreateApptStore, useCreateApptStore } from "./store";
import { SlotSelectView } from "@/features/patient/create-appointments/slot-select/view";
import { cn } from "@/ui/utils/cn";
import { Button } from "@/ui/components/button";

// We'll placeholder these for now
function ConsultationDetailsView() { return <div>Consultation Details (Coming Soon)</div>; }
function ConfirmCreateApptView() { return <div>Review and Confirm (Coming Soon)</div>; }

export default function PatientCreateAppointmentPage() {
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
            <div className="flex flex-col h-full bg-surface">
                {/* Header */}
                <header className="px-4 py-4 border-b border-default bg-surface sticky top-0 z-10">
                    <div className="max-w-3xl mx-auto w-full">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 rounded-lg">
                                    <CalendarPlus className="size-5 text-primary" />
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-strong leading-none">
                                        {t('create.pageTitle')}
                                    </h1>
                                    <p className="text-xs text-secondary mt-1">
                                        Book your next consultation
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Observer>
                            {() => (
                                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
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
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto bg-neutral-50/50">
                    <div className="max-w-3xl mx-auto w-full h-full">
                        <Observer>
                            {() => {
                                const state = store.initDataState;
                                switch (state.state) {
                                    case DataStatus.INIT:
                                    case DataStatus.LOADING:
                                        return <div className="flex items-center justify-center p-12">Loading...</div>;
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
                                            <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                                                <div className="size-12 bg-error/10 text-error rounded-full flex items-center justify-center mb-4">
                                                    <CalendarPlus className="size-6" />
                                                </div>
                                                <h3 className="text-lg font-bold text-strong mb-2">Failed to Load Booking Data</h3>
                                                <p className="text-secondary text-sm mb-6 max-w-sm">
                                                    {state.error?.message || "There was an error connecting to the server. Please check your internet connection."}
                                                </p>
                                                <Button
                                                    onClick={() => store.loadInitData()}
                                                    className="px-8 rounded-xl"
                                                >
                                                    Retry
                                                </Button>
                                            </div>
                                        );
                                }
                            }}
                        </Observer>
                    </div>
                </main>
            </div>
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
        <div className="flex items-center gap-2 shrink-0">
            <div
                className={cn(
                    "size-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all",
                    isCompleted && "bg-success text-on-success",
                    isCurrent && "bg-primary text-on-primary ring-4 ring-primary/10",
                    !isCompleted && !isCurrent && "bg-neutral-200 text-secondary"
                )}
            >
                {isCompleted ? (
                    <Check className="size-3" strokeWidth={3} />
                ) : (
                    <span>{index + 1}</span>
                )}
            </div>

            <span
                className={cn(
                    "text-xs font-semibold whitespace-nowrap",
                    (isCompleted || isCurrent) ? "text-strong" : "text-tertiary"
                )}
            >
                {label}
            </span>

            {!isLast && <div className="w-4 h-px bg-neutral-200 mx-1" />}
        </div>
    );
}
