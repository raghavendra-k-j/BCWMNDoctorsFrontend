import { Button } from "@/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { TextAreaField } from "@/ui/components/textarea-field";
import { TextField } from "@/ui/components/text-field";
import { Observer } from "mobx-react-lite";
import React from "react";
import { useCancelAppointmentStore } from "./context";

interface CancelAppointmentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointmentStatus: any; // AppointmentStatus
}

export function CancelAppointmentDialog({ open, onOpenChange, appointmentStatus }: CancelAppointmentDialogProps) {
    const store = useCancelAppointmentStore();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Cancel Appointment</DialogTitle>
                    <DialogDescription>
                        Please provide a reason for canceling this appointment.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <TextAreaField
                        id="cancel-reason"
                        label="Reason for Cancellation"
                        placeholder="Enter reason"
                        field={store.reason}
                        required
                        rows={2}
                    />
                    {appointmentStatus?.isConfirmed && (
                        <TextField
                            id="refund-amount"
                            label="Refund Amount"
                            placeholder="Enter refund amount"
                            field={store.refundAmount}
                            type="number"
                        />
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={() => store.cancelAppointment()}>
                        Confirm Cancellation
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}