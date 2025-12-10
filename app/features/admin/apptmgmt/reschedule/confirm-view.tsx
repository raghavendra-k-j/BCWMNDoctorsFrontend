import { Button } from "@/ui/components/button";
import { DialogFooter } from "@/ui/components/dialog";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { useRescheduleAppointmentStore } from "./context";
import { Observer } from "mobx-react-lite";
import { DoctorInfoItemView } from "../components/doctor-info-item-view";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";

export function RescheduleConfirmView() {
    const store = useRescheduleAppointmentStore();
    const selectedSlot = store.selectedSlot!;
    const doctor = selectedSlot.doctor;
    const slot = selectedSlot.slot;
    const appointmentDate = store.appointmentDate;

    return (<div className="flex flex-col flex-1 overflow-y-hidden">
        <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">

            {/* Details for Review */}
            <div className="border border-default rounded-md shadow-xs divide-y divide-default">
                <div className="px-4 py-2">
                    <h3 className="text-base font-semibold">
                        Selected reschedule slot
                    </h3>
                </div>
                <DoctorInfoItemView
                    doctorId={doctor.doctorId}
                    profilePictureUrl={doctor.profilePictureUrl}
                    fullName={[doctor.firstName, doctor.lastName].filter(Boolean).join(' ')}
                    specialization={doctor.specialization}
                />
                <AppointmentSlotInfoCompact
                    startsAt={slot.startsAt}
                    endsAt={slot.endsAt}
                />
            </div>

            <TextAreaField
                label="Reason for rescheduling"
                required
                id="reschedule-reason-textarea"
                placeholder="Add a brief reason"
                field={store.reason}
                rows={2}
            />
        </div>
        <DialogFooter className="px-6 py-3 border-t border-default">
            <Button
                variant="outline"
                onClick={() => store.gotoSelectSlotStep()}
            >
                Change slot
            </Button>
            <Observer>
                {() => (<Button
                    onClick={() => store.rescheduleAppointment()}
                    loading={store.rescheduleState.isLoading}
                >
                    Confirm Reschedule
                </Button>)}
            </Observer>
        </DialogFooter>
    </div>);
}