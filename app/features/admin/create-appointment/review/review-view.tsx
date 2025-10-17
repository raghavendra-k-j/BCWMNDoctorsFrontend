import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { useVisitDetailsStore } from "../visit-details/visit-details-context";
import { useAdminNewAppointmentStore } from "../context";
import { CurrentView } from "../models/current-view";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { formatDate } from "@/core/utils/date-fmt";
import { Calendar, User, Stethoscope, MessageSquare, Clock, Mail, Phone } from "lucide-react";

export function ReviewView() {
    const visitStore = useVisitDetailsStore();
    const appointmentStore = useAdminNewAppointmentStore();

    const handleConfirm = () => {
        appointmentStore.changeView(CurrentView.CONFIRMATION);
    };

    const handleBack = () => {
        appointmentStore.changeView(CurrentView.CONSULATION_DETAILS);
    };

    return (
        <div className="flex flex-col h-full">
            <ReviewHeader />
            <ReviewBody />
            <ReviewFooter onBack={handleBack} onConfirm={handleConfirm} />
        </div>
    );
}

function ReviewHeader() {
    return (
        <div className="bg-white px-6 py-4 border-b border-default">
            <h1 className="text-xl font-semibold text-strong">Review Appointment</h1>
            <p className="text-sm text-secondary mt-1">Please review all the details before confirming</p>
        </div>
    );
}

function ReviewBody() {
    return (
        <div className="flex-1 overflow-auto p-6">
            <div className="max-w-3xl mx-auto space-y-4">
                <PatientSection />
                <DoctorAndSlotSection />
                <VisitDetailsSection />
            </div>
        </div>
    );
}

function PatientSection() {
    const appointmentStore = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const patient = appointmentStore.selectedPatient;
                if (!patient) return null;

                return (
                    <div className="bg-surface border border-default rounded-lg p-5">
                        <div className="flex items-center gap-3 mb-4">
                            <User className="w-5 h-5 text-primary" />
                            <h2 className="text-base font-semibold text-default">Patient Information</h2>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                <User className="w-6 h-6 text-primary-600" />
                            </div>
                            <div className="flex-1 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-secondary mb-1">Name</p>
                                    <p className="text-sm font-medium text-default">{patient.fullName}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-secondary mb-1">Patient ID</p>
                                    <p className="text-sm font-medium text-default">{patient.id}</p>
                                </div>
                                {patient.email && (
                                    <div>
                                        <p className="text-xs text-secondary mb-1">Email</p>
                                        <p className="text-sm text-default flex items-center gap-1">
                                            <Mail className="w-3 h-3" />
                                            {patient.email}
                                        </p>
                                    </div>
                                )}
                                {patient.phone && (
                                    <div>
                                        <p className="text-xs text-secondary mb-1">Phone</p>
                                        <p className="text-sm text-default flex items-center gap-1">
                                            <Phone className="w-3 h-3" />
                                            {patient.phone.number}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

function DoctorAndSlotSection() {
    const appointmentStore = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const selectedSlot = appointmentStore.selectedSlot;
                if (!selectedSlot) return null;

                const doctor = selectedSlot.item.doctor;
                const slot = selectedSlot.slot;
                const appointmentDate = appointmentStore.appointmentDate;

                return (
                    <div className="bg-surface border border-default rounded-lg p-5">
                        <div className="flex items-center gap-3 mb-4">
                            <Calendar className="w-5 h-5 text-primary" />
                            <h2 className="text-base font-semibold text-default">Appointment Details</h2>
                        </div>

                        {/* Doctor Info */}
                        <div className="flex items-start gap-4 mb-4 pb-4 border-b border-default">
                            <Avatar
                                id={doctor.id}
                                name={doctor.name}
                                sizeClass="w-12 h-12"
                                textSizeClass="text-sm"
                            />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-default mb-1">{doctor.name}</p>
                                <p className="text-xs text-secondary">{doctor.specialization}</p>
                                <p className="text-xs text-secondary">{doctor.experience} years experience</p>
                            </div>
                            <div className="text-right">
                                <p className="text-lg font-semibold text-default">₹{doctor.consultationFee}</p>
                                <p className="text-xs text-secondary">consultation</p>
                            </div>
                        </div>

                        {/* Slot Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-secondary mb-1">Date</p>
                                <p className="text-sm font-medium text-default">{formatDate(appointmentDate)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-secondary mb-1">Time</p>
                                <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4 text-primary" />
                                    <p className="text-sm font-medium text-default">{formatSlotTime(slot)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

function VisitDetailsSection() {
    const visitStore = useVisitDetailsStore();

    return (
        <Observer>
            {() => (
                <div className="bg-surface border border-default rounded-lg p-5">
                    <div className="flex items-center gap-3 mb-4">
                        <Stethoscope className="w-5 h-5 text-primary" />
                        <h2 className="text-base font-semibold text-default">Visit Details</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-secondary mb-1">Specialization</p>
                                <p className="text-sm font-medium text-default">
                                    {visitStore.specialization === "GYNAECOLOGY_AND_OBSTETRICS"
                                        ? "Gynaecology and Obstetrics"
                                        : "Not selected"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-secondary mb-1">Visit Type</p>
                                <p className="text-sm font-medium text-default">
                                    {visitStore.visitType === "GYNAE" ? "Gynae" : visitStore.visitType === "OBSTETRIC" ? "Obstetric" : "Not selected"}
                                </p>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <MessageSquare className="w-4 h-4 text-primary" />
                                <p className="text-xs font-medium text-secondary">Reason for Visit</p>
                            </div>
                            <p className="text-sm text-default bg-neutral-50 p-3 rounded-md">
                                {visitStore.reasonForVisit || "Not provided"}
                            </p>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <MessageSquare className="w-4 h-4 text-primary" />
                                <p className="text-xs font-medium text-secondary">Symptoms</p>
                            </div>
                            <p className="text-sm text-default bg-neutral-50 p-3 rounded-md">
                                {visitStore.symptoms || "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </Observer>
    );
}

function ReviewFooter({ onBack, onConfirm }: { onBack: () => void; onConfirm: () => void }) {
    return (
        <div className="border-t border-default bg-white px-6 py-4 flex gap-3 justify-end">
            <Button variant="outline" onClick={onBack}>
                Back
            </Button>
            <Button onClick={onConfirm} variant="default">
                Confirm Appointment
            </Button>
        </div>
    );
}
