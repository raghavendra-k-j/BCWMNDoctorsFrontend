import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Dialog, DialogContent } from "@/ui/components/dialog";
import { X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { RescheduleConfirmView } from "./confirm-view";
import { RescheduleAppointmentContext, useRescheduleAppointmentStore } from "./context";
import { RescheduleStep } from "./reshedule-step";
import { RescheduleSlotListView } from "./select-slot";
import { RescheduleAppointmentStore } from "./store";

interface RescheduleAppointmentModelProps {
    isOpen: () => boolean;
    appointmentId: number;
    onAppointmentRescheduled: () => void;
    onClose: () => void;
}


export function RescheduleAppointmentModel(props: RescheduleAppointmentModelProps) {
    const storeRef = useRef<RescheduleAppointmentStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new RescheduleAppointmentStore(props);
    }
    const store = storeRef.current;
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<RescheduleAppointmentContext.Provider value={store}>
        <RescheduleForm {...props} />
    </RescheduleAppointmentContext.Provider>);
}

function RescheduleSlotListHeader() {
    const store = useRescheduleAppointmentStore();
    return (<div className="px-4 py-1 flex flex-row items-center justify-between border-b border-default">
        <h1 className="text-lg font-bold">Reschedule Appointment</h1>
        <Button variant={"ghost"} size={"icon"} onClick={() => store.onClose()}>
            <X className="size-4" />
        </Button>
    </div>);
}


function RescheduleForm(props: RescheduleAppointmentModelProps) {
    const store = useRescheduleAppointmentStore();

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            props.onClose();
        }
    };

    return (
        <Observer>
            {() => (<Dialog open={props.isOpen()} onOpenChange={handleOpenChange}>
                <DialogContent className="p-0 w-full max-w-4xl h-full max-h-[700px] flex flex-col gap-0">
                    <RescheduleSlotListHeader />
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                if (store.currentStep === RescheduleStep.SELECT_SLOT) {
                                    return (<RescheduleSlotListView />);
                                }
                                else {
                                    return (<RescheduleConfirmView />);
                                }
                            }
                            else if (store.initDataState.isLoading) {
                                return (<AdminPageLoader />);
                            }
                            else if (store.initDataState.isError) {
                                return (<AdminPageError
                                    appError={store.initDataState.error}
                                    onRetry={() => store.loadInitData()}
                                />);
                            }
                            return null;
                        }}
                    </Observer>
                </DialogContent>
            </Dialog>)}
        </Observer>
    );
}

