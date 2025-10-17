import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { Footer } from "../components/footer";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { ChevronLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useNavigate } from "react-router-dom";
import { ConfirmationContext, useConfirmationStore } from "./confirmation-context";
import { useAdminNewAppointmentStore } from "../context";
import { CurrentView } from "../models/current-view";
import { formatDate } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { getConsultationTypes } from "@/domain/appointment/services/appointment-service";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";

function formatEndTime(slot: { endTime: { hours: number; minutes: number } }) {
    const period = slot.endTime.hours >= 12 ? 'PM' : 'AM';
    const displayHour = slot.endTime.hours === 0 ? 12 : slot.endTime.hours > 12 ? slot.endTime.hours - 12 : slot.endTime.hours;
    return `${displayHour}:${slot.endTime.minutes.toString().padStart(2, '0')} ${period}`;
}

export function ConfirmationView() {
    const parentStore = useAdminNewAppointmentStore();
    return (<ConfirmationContext.Provider value={parentStore.confirmationStore}>
        <ConfirmationViewInner />
    </ConfirmationContext.Provider>);
}

function ConfirmationViewInner() {
    const store = useConfirmationStore();
    const navigate = useNavigate();
    
    const handleCreateAppointment = async () => {
        // TODO: Implement appointment creation API call
        // For now, navigate to a placeholder appointment details page
        const dummyAppointmentId = "123"; // This would come from the API response
        navigate(adminAppointmentDetailsRoute.replace(":appointmentId", dummyAppointmentId));
    };
    
    return (
        <AdminFixedMain>
            <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
                <div className="col-span-12 px-6 py-6 space-y-6 bg-surface shadow-sm border border-default overflow-y-auto min-h-0">
                    <ConfirmationHeader />
                    <MainGrid />
                </div>
            </div>
            <Footer>
                <Observer>
                    {() => (<div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => store.parentStore.changeView(CurrentView.CONSULATION_DETAILS)}
                        >
                            <ChevronLeft className="size-4" />
                            Back
                        </Button>
                        <Button onClick={handleCreateAppointment}>
                            Create Appointment
                        </Button>
                    </div>)}
                </Observer>
            </Footer>
        </AdminFixedMain>
    );
}

function ConfirmationHeader() {
    return (
        <div className="space-y-2">
            <h2 className="text-lg font-bold text-default">Review and Confirm</h2>
            <p className="text-sm text-secondary">Please review all the details before confirming</p>
        </div>
    );
}

function MainGrid() {
    return (
        <Observer>
            {() => {
                const store = useConfirmationStore();
                const parentStore = store.parentStore;
                const consultationTypes = getConsultationTypes();
                const selectedConsultationType = consultationTypes.find(ct => ct.value === parentStore.consultationDetailsStore.consultationType);

                return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <AppointmentDetailsCard
                            appointmentDate={parentStore.appointmentDate}
                            selectedSlot={parentStore.selectedSlot}
                            selectedPatient={parentStore.selectedPatient}
                        />
                        <ConsultationDetailsCard
                            consultationType={selectedConsultationType}
                            reason={parentStore.consultationDetailsStore.reason}
                            symptoms={parentStore.consultationDetailsStore.symptoms}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}

function AppointmentDetailsCard({
    appointmentDate,
    selectedSlot,
    selectedPatient
}: {
    appointmentDate: Date;
    selectedSlot: any;
    selectedPatient: any;
}) {
    return (
        <div className="col-span-1 lg:col-span-4 border border-default rounded-md p-3 sm:p-4 bg-surface space-y-6">
            {/* Appointment Details */}
            <div>
                <h3 className="text-base font-semibold mb-2">Appointment Details</h3>
                <div className="space-y-1">
                    <p className="text-lg font-bold text-emerald-600">{formatDate(appointmentDate)}</p>
                    {selectedSlot && (
                        <p className="text-base font-semibold text-emerald-600">{formatSlotTime(selectedSlot.slot)} - {formatEndTime(selectedSlot.slot)}</p>
                    )}
                </div>
            </div>

            {/* Patient Info */}
            {selectedPatient && (
                <div>
                    <h3 className="text-base font-medium mb-2">Patient</h3>
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={selectedPatient.id.toString()}
                            name={selectedPatient.fullName}
                            sizeClass="size-12"
                            textSizeClass="text-sm"
                            className="rounded-lg"
                        />
                        <div>
                            <p className="font-medium">{selectedPatient.fullName}</p>
                            <p className="text-xs text-secondary">ID: {formatPatientId(selectedPatient.id)}</p>
                            <p className="text-xs text-secondary">{selectedPatient.phone?.formatted}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Doctor Info */}
            {selectedSlot && (
                <div>
                    <h3 className="text-base font-medium mb-2">Doctor</h3>
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={selectedSlot.item.doctor.id}
                            name={selectedSlot.item.doctor.name}
                            imageUrl={selectedSlot.item.doctor.profilePhoto}
                            sizeClass="size-12"
                            textSizeClass="text-sm"
                            className="rounded-lg"
                        />
                        <div className="flex-1">
                            <p className="font-medium">{selectedSlot.item.doctor.name}</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                                <Badge variant="secondary" className="text-xs">{selectedSlot.item.doctor.specialization}</Badge>
                                <Badge variant="secondary" className="text-xs">{selectedSlot.item.doctor.experience}y exp</Badge>
                            </div>
                            <p className="font-medium text-emerald-700 text-sm mt-1">₹{selectedSlot.item.doctor.consultationFee}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ConsultationDetailsCard({
    consultationType,
    reason,
    symptoms
}: {
    consultationType: any;
    reason: string;
    symptoms: string;
}) {
    return (
        <div className="col-span-1 lg:col-span-8 border border-default rounded-md p-3 sm:p-4 bg-surface space-y-4">
            <h3 className="text-base font-semibold">Consultation Details</h3>
            <div className="space-y-4">
                <div>
                    <span className="text-sm text-secondary">Consultation Type:</span>
                    <p className="text-sm">{consultationType?.label || 'Not selected'}</p>
                </div>
                <div>
                    <span className="text-sm text-secondary">Reason:</span>
                    <p className="text-sm whitespace-pre-wrap">{reason || 'Not provided'}</p>
                </div>
                <div>
                    <span className="text-sm text-secondary">Symptoms:</span>
                    <p className="text-sm whitespace-pre-wrap">{symptoms || 'Not provided'}</p>
                </div>
            </div>
        </div>
    );
}