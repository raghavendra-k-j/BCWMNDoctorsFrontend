import { Button } from "@/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import React from "react";
import { useRescheduleAppointmentStore } from "./context";

interface RescheduleAppointmentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RescheduleAppointmentDialog({ open, onOpenChange }: RescheduleAppointmentDialogProps) {
    const store = useRescheduleAppointmentStore();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reschedule Appointment</DialogTitle>
                    <DialogDescription>
                        Reschedule the appointment.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={() => store.rescheduleAppointment()}>
                        Reschedule
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}