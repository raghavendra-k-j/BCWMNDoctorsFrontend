import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { useVisitDetailsStore } from "../visit-details/visit-details-context";
import { useAdminNewAppointmentStore } from "../context";
import { CurrentView } from "../models/current-view";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { formatDate } from "@/core/utils/date-fmt";
import { CheckCircle2, Copy, Calendar, User, Stethoscope, Clock, Mail, Phone, MapPin, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function ConfirmationView() {
    const appointmentStore = useAdminNewAppointmentStore();
    const [copied, setCopied] = useState(false);

    // Generate a mock appointment link (you'll replace this with actual logic)
    const appointmentLink = `https://clinic.example.com/appointment/${Date.now()}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(appointmentLink);
            setCopied(true);
            toast.success("Link copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error("Failed to copy link");
        }
    };

    const handleBackToStart = () => {
        appointmentStore.changeView(CurrentView.SLOT_AND_PATIENT);
    };

    return (
        <div className="flex flex-col h-full bg-neutral-50">
            <ConfirmationHeader />
            <div className="flex-1 overflow-auto">
                <div className="max-w-3xl mx-auto p-6 space-y-6">
                    {/* Success Message */}
                    <div className="bg-surface border border-success-200 rounded-xl p-6 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 rounded-full bg-success-50 flex items-center justify-center">
                                <CheckCircle2 className="w-10 h-10 text-success" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-semibold text-default mb-2">Appointment Created!</h2>
                        <p className="text-sm text-secondary mb-6">
                            Your appointment has been successfully scheduled. A confirmation has been sent to the patient.
                        </p>

                        {/* Copy Link Section */}
                        <div className="bg-neutral-50 border border-default rounded-lg p-4">
                            <p className="text-xs font-medium text-secondary mb-2">Share Appointment Link</p>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={appointmentLink}
                                    readOnly
                                    className="flex-1 px-3 py-2 text-sm bg-surface border border-default rounded-md text-default"
                                />
                                <Button
                                    onClick={handleCopyLink}
                                    variant={copied ? "default" : "outline"}
                                    size="sm"
                                    className="flex items-center gap-2"
                                >
                                    <Copy className="w-4 h-4" />
                                    {copied ? "Copied!" : "Copy"}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Appointment Summary */}
                    <AppointmentSummary />
                </div>
            </div>

            {/* Footer */}
            <div className="border-t border-default bg-surface px-6 py-4 flex gap-3 justify-between">
                <Button variant="outline" onClick={handleBackToStart} className="flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Create Another Appointment
                </Button>
                <Button onClick={() => window.print()}>
                    Print Details
                </Button>
            </div>
        </div>
    );
}

function ConfirmationHeader() {
    return (
        <div className="bg-surface px-6 py-4 border-b border-default">
            <h1 className="text-xl font-semibold text-default">Appointment Confirmation</h1>
            <p className="text-sm text-secondary mt-1">Draft appointment created successfully</p>
        </div>
    );
}

function AppointmentSummary() {
    const appointmentStore = useAdminNewAppointmentStore();
    const visitStore = useVisitDetailsStore();

    return (
        <Observer>
            {() => {
                const patient = appointmentStore.selectedPatient;
                const selectedSlot = appointmentStore.selectedSlot;
                if (!patient || !selectedSlot) return null;

                const doctor = selectedSlot.item.doctor;
                const slot = selectedSlot.slot;
                const appointmentDate = appointmentStore.appointmentDate;

                return (
                    <div className="space-y-4">
                        {/* Patient Details */}
                        <div className="bg-surface border border-default rounded-lg p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <User className="w-5 h-5 text-primary" />
                                <h3 className="text-base font-semibold text-default">Patient Details</h3>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                    <User className="w-7 h-7 text-primary-600" />
                                </div>
                                <div className="flex-1 space-y-3">
                                    <div>
                                        <p className="text-base font-semibold text-default">{patient.fullName}</p>
                                        <p className="text-sm text-secondary">ID: {patient.id}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        {patient.email && (
                                            <div className="flex items-start gap-2">
                                                <Mail className="w-4 h-4 text-secondary mt-0.5" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-secondary">Email</p>
                                                    <p className="text-sm text-default truncate">{patient.email}</p>
                                                </div>
                                            </div>
                                        )}
                                        {patient.phone && (
                                            <div className="flex items-start gap-2">
                                                <Phone className="w-4 h-4 text-secondary mt-0.5" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-secondary">Phone</p>
                                                    <p className="text-sm text-default">{patient.phone.number}</p>
                                                </div>
                                            </div>
                                        )}
                                        {patient.address && (
                                            <div className="flex items-start gap-2 col-span-2">
                                                <MapPin className="w-4 h-4 text-secondary mt-0.5" />
                                                <div className="flex-1">
                                                    <p className="text-xs text-secondary">Address</p>
                                                    <p className="text-sm text-default">{patient.address}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Doctor & Appointment Time */}
                        <div className="bg-surface border border-default rounded-lg p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <Calendar className="w-5 h-5 text-primary" />
                                <h3 className="text-base font-semibold text-default">Appointment Information</h3>
                            </div>

                            <div className="space-y-4">
                                {/* Doctor */}
                                <div className="flex items-start gap-4 pb-4 border-b border-default">
                                    <Avatar
                                        id={doctor.id}
                                        name={doctor.name}
                                        sizeClass="w-12 h-12"
                                        textSizeClass="text-sm"
                                    />
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-default mb-1">{doctor.name}</p>
                                        <p className="text-xs text-secondary">{doctor.specialization}</p>
                                        <p className="text-xs text-secondary">{doctor.experience} years experience</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-semibold text-default">₹{doctor.consultationFee}</p>
                                        <p className="text-xs text-secondary">consultation</p>
                                    </div>
                                </div>

                                {/* Date & Time */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                                            <Calendar className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-secondary">Appointment Date</p>
                                            <p className="text-sm font-semibold text-default">{formatDate(appointmentDate)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                                            <Clock className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-secondary">Time Slot</p>
                                            <p className="text-sm font-semibold text-default">{formatSlotTime(slot)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Visit Details */}
                        <div className="bg-surface border border-default rounded-lg p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <Stethoscope className="w-5 h-5 text-primary" />
                                <h3 className="text-base font-semibold text-default">Visit Information</h3>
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
                                            {visitStore.visitType === "GYNAE"
                                                ? "Gynae"
                                                : visitStore.visitType === "OBSTETRIC"
                                                ? "Obstetric"
                                                : "Not selected"}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-secondary mb-2">Reason for Visit</p>
                                    <div className="bg-neutral-50 p-3 rounded-md">
                                        <p className="text-sm text-default">{visitStore.reasonForVisit || "Not provided"}</p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-secondary mb-2">Symptoms</p>
                                    <div className="bg-neutral-50 p-3 rounded-md">
                                        <p className="text-sm text-default">{visitStore.symptoms || "Not provided"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
