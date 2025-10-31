import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { CancelAppointmentContext, useCancelAppointmentStore } from "./context";
import { CancelAppointmentStore } from "./store";

interface CancelAppointmentModelProps {
    isOpen: () => boolean;
    appointmentId: number;
    onAppointmentCancelled: () => void;
    onClose: () => void;
}


export function CancelAppointmentModel(props: CancelAppointmentModelProps) {
    const storeRef = useRef<CancelAppointmentStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new CancelAppointmentStore(props);
    }
    const store = storeRef.current;
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<CancelAppointmentContext.Provider value={store}>
        <CancellationForm {...props} />
    </CancelAppointmentContext.Provider>);
}

function CancellationForm(props: CancelAppointmentModelProps) {
    const store = useCancelAppointmentStore();

    const hanleOpenChange = (open: boolean) => {
        if (!open) {
            props.onClose();
        }
    }

    return (
        <Observer>
            {() => (<Dialog open={props.isOpen()} onOpenChange={hanleOpenChange}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Appointment</DialogTitle>
                        <VisuallyHidden>
                            <DialogDescription>
                                Enter a brief reason. If a refund applies and is editable, add the amount
                            </DialogDescription>
                        </VisuallyHidden>
                    </DialogHeader>
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                return (<><MainForm />
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => props.onClose()}>Close</Button>
                                        <Observer>
                                            {() => (<Button
                                                loading={store.cancelState.isLoading}
                                                variant="destructive"
                                                onClick={() => store.cancelAppointment()}
                                            >
                                                Confirm Cancellation
                                            </Button>)}
                                        </Observer>
                                    </DialogFooter>
                                </>);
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


function MainForm() {
    const store = useCancelAppointmentStore();
    return (
        <div className="space-y-4">
            <TextAreaField
                rows={2}
                id="input-cancel-reason"
                label="Reason for cancellation"
                required
                placeholder="Add a brief reason"
                field={store.reason}
            />
            {store.appointmentDetails.status.isConfirmed && (<TextField
                disabled={!store.metadata.canEditRefundAmount}
                id="input-refund-amount"
                label="Refund Amount (INR)"
                placeholder="Enter refund amount in INR"
                field={store.refundAmount}
                type="number"
                description
            />)}
        </div>
    );
}