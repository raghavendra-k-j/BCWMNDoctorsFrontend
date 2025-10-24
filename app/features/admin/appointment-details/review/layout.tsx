import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { Footer } from "../../create-appointment/components/footer";
import { PageHeading } from "../../create-appointment/components/page-heading";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { ChevronLeft, Calendar, User, Stethoscope, FileText, CheckCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { ReviewContext, useReviewStore } from "./context";
import { useCreateAppointmentStore } from "../create/context";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import { formatDate } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { getConsultationTypes } from "@/domain/appointment/services/appointment-service";
import { PanelCard, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";

function formatEndTime(slot: { endTime: { hours: number; minutes: number } }) {
    const period = slot.endTime.hours >= 12 ? 'PM' : 'AM';
    const displayHour = slot.endTime.hours === 0 ? 12 : slot.endTime.hours > 12 ? slot.endTime.hours - 12 : slot.endTime.hours;
    return `${displayHour}:${slot.endTime.minutes.toString().padStart(2, '0')} ${period}`;
}

export default function ReviewLayout() {
    const parentStore = useCreateAppointmentStore();
    return (<ReviewContext.Provider value={parentStore.confirmationStore}>
        <ReviewViewInner />
    </ReviewContext.Provider>);
}

function ReviewViewInner() {
    const store = useReviewStore();
    
    const handleCreateAppointment = async () => {
        // TODO: Implement appointment creation API call
        // For now, proceed to payment screen
        store.parentStore.changeView(CurrentAppointmentStepView.PAYMENT);
    };
    
    return (
        <AdminFixedMain>
            <div className="grid grid-cols-12 px-6 py-6 gap-6 h-full overflow-y-hidden">
                <div className="col-span-12 space-y-6 bg-surface shadow-sm border border-default rounded-lg overflow-y-auto min-h-0">
                                        <PageHeading title="Review and Confirm" subtitle="Please review all appointment and consultation details before proceeding to payment" />
                    <MainGrid />
                </div>
            </div>
            <Footer>
                <Observer>
                    {() => (<div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => store.parentStore.changeView(CurrentAppointmentStepView.CONSULATION_DETAILS)}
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

function MainGrid() {
    return (
        <Observer>
            {() => {
                const store = useReviewStore();
                const parentStore = store.parentStore;
                const consultationTypes = getConsultationTypes();
                const selectedConsultationType = consultationTypes.find(ct => ct.value === parentStore.consultationDetailsStore.consultationType);

                return (
                    <div className="grid grid-cols-12 gap-6">
                        {/* Left Column - Appointment Details */}
                        <div className="col-span-12 lg:col-span-5">
                            <AppointmentDetailsCard
                                appointmentDate={parentStore.appointmentDate}
                                selectedSlot={parentStore.selectedSlot}
                                selectedPatient={parentStore.selectedPatient}
                            />
                        </div>

                        {/* Right Column - Consultation Details */}
                        <div className="col-span-12 lg:col-span-7">
                            <ConsultationDetailsCard
                                consultationType={selectedConsultationType}
                                reason={parentStore.consultationDetailsStore.reason}
                                symptoms={parentStore.consultationDetailsStore.symptoms}
                            />
                        </div>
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
        <PanelCard className="rounded-none border border-default">
            <PanelHeader className="bg-primary-50 border-b border-primary-200">
                <div className="flex items-center justify-between px-6 py-2">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary-500 rounded-full">
                            <Calendar className="size-4 text-white" />
                        </div>
                        <div>
                            <PanelTitle className="text-primary-700 text-sm">
                                Appointment Details
                            </PanelTitle>
                            <p className="text-xs text-secondary mt-1">Review your appointment information</p>
                        </div>
                    </div>
                </div>
            </PanelHeader>

            <div className="p-6 space-y-6">
                {/* Appointment Date & Time */}
                <div>
                    <h4 className="text-sm font-medium text-default mb-3">Date & Time</h4>
                    <div className="bg-neutral-50 border border-default rounded-lg p-4">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-secondary">Date</span>
                                <span className="text-sm font-medium text-primary-600">{formatDate(appointmentDate)}</span>
                            </div>
                            {selectedSlot && (
                                <>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-secondary">Time</span>
                                        <span className="text-sm font-medium text-primary-600">
                                            {formatSlotTime(selectedSlot.slot)} - {formatEndTime(selectedSlot.slot)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-secondary">Duration</span>
                                        <span className="text-sm font-medium text-primary-600">30 minutes</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Patient Information */}
                {selectedPatient && (
                    <div>
                        <h4 className="text-sm font-medium text-default mb-3">Patient Information</h4>
                        <div className="bg-neutral-50 border border-default rounded-lg p-4">
                            <div className="flex items-center gap-4">
                                <Avatar
                                    id={selectedPatient.id.toString()}
                                    name={selectedPatient.fullName}
                                    sizeClass="size-12"
                                    textSizeClass="text-sm"
                                    className="rounded-lg"
                                />
                                <div className="flex-1 space-y-1">
                                    <p className="font-medium text-default">{selectedPatient.fullName}</p>
                                    <p className="text-xs text-secondary">ID: {formatPatientId(selectedPatient.id)}</p>
                                    <p className="text-xs text-secondary">{selectedPatient.phone?.formatted || selectedPatient.phone}</p>
                                    <p className="text-xs text-secondary">{selectedPatient.email}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Doctor Information */}
                {selectedSlot && (
                    <div>
                        <h4 className="text-sm font-medium text-default mb-3">Doctor Information</h4>
                        <div className="bg-neutral-50 border border-default rounded-lg p-4">
                            <div className="flex items-center gap-4">
                                <Avatar
                                    id={selectedSlot.item.doctor.id}
                                    name={selectedSlot.item.doctor.name}
                                    imageUrl={selectedSlot.item.doctor.profilePhoto}
                                    sizeClass="size-12"
                                    textSizeClass="text-sm"
                                    className="rounded-lg"
                                />
                                <div className="flex-1 space-y-2">
                                    <div>
                                        <p className="font-medium text-default">{selectedSlot.item.doctor.name}</p>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            <Badge variant="secondary" className="text-xs">{selectedSlot.item.doctor.specialization}</Badge>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-secondary">Consultation Fee</span>
                                        <span className="text-sm font-medium text-emerald-600">₹{selectedSlot.item.doctor.consultationFee}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </PanelCard>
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
        <PanelCard className="rounded-none border border-default">
            <PanelHeader className="bg-emerald-50 border-b border-emerald-200">
                <div className="flex items-center justify-between px-6 py-2">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-emerald-500 rounded-full">
                            <FileText className="size-4 text-white" />
                        </div>
                        <div>
                            <PanelTitle className="text-emerald-700 text-sm">
                                Consultation Details
                            </PanelTitle>
                            <p className="text-xs text-secondary mt-1">Review your consultation information</p>
                        </div>
                    </div>
                </div>
            </PanelHeader>

            <div className="p-6 space-y-6">
                {/* Consultation Type */}
                <div>
                    <h4 className="text-sm font-medium text-default mb-3">Consultation Type</h4>
                    <div className="bg-neutral-50 border border-default rounded-lg p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full">
                                <Stethoscope className="size-4 text-white" />
                            </div>
                            <span className="text-sm font-medium text-default">
                                {consultationType?.label || 'Not selected'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Reason for Visit */}
                <div>
                    <h4 className="text-sm font-medium text-default mb-3">Reason for Visit</h4>
                    <div className="bg-neutral-50 border border-default rounded-lg p-4">
                        <p className="text-sm text-default whitespace-pre-wrap leading-relaxed">
                            {reason || 'Not provided'}
                        </p>
                    </div>
                </div>

                {/* Symptoms */}
                <div>
                    <h4 className="text-sm font-medium text-default mb-3">Symptoms</h4>
                    <div className="bg-neutral-50 border border-default rounded-lg p-4">
                        <p className="text-sm text-default whitespace-pre-wrap leading-relaxed">
                            {symptoms || 'Not provided'}
                        </p>
                    </div>
                </div>

                {/* Confirmation Section */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-emerald-500 rounded-full flex-shrink-0 mt-0.5">
                            <CheckCircle className="size-4 text-white" />
                        </div>
                        <div>
                            <h4 className="text-sm font-medium text-emerald-800 mb-1">Ready to Confirm</h4>
                            <p className="text-xs text-emerald-700">
                                All consultation details have been provided. You can proceed to create the appointment.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </PanelCard>
    );
}