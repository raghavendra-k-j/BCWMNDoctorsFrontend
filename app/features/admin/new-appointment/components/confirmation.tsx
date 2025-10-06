import React from "react";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Check, ArrowLeft, Calendar, Clock, User } from "lucide-react";
import type { Doctor, TimeSlot } from "@/features/appointments/slots-view/exports";

interface Patient {
    id: string;
    name: string;
    phone: string;
    email: string;
    dateOfBirth: string;
}

interface ConfirmationProps {
    patient: Patient;
    doctor: Doctor;
    selectedSlot: TimeSlot;
    onBack: () => void;
    onConfirm: () => void;
}

export function Confirmation({ patient, doctor, selectedSlot, onBack, onConfirm }: ConfirmationProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-success" />
                </div>
                <h2 className="text-2xl font-bold text-strong mb-2">Confirm Appointment</h2>
                <p className="text-secondary">Please review the appointment details below</p>
            </div>

            <div className="bg-surface border border-secondary rounded-xl p-6 space-y-6">
                {/* Patient Information */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-semibold text-strong">Patient Information</h3>
                    </div>
                    <div className="bg-neutral-50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                            <Avatar
                                id={patient.id}
                                name={patient.name}
                                sizeClass="w-12 h-12"
                                textSizeClass="text-base"
                            />
                            <div>
                                <h4 className="font-semibold text-strong">{patient.name}</h4>
                                <p className="text-sm text-secondary">{patient.phone}</p>
                                {patient.email && (
                                    <p className="text-sm text-secondary">{patient.email}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Doctor Information */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-semibold text-strong">Doctor Information</h3>
                    </div>
                    <div className="bg-neutral-50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                            <Avatar
                                id={doctor.id}
                                name={doctor.name}
                                sizeClass="w-12 h-12"
                                textSizeClass="text-base"
                            />
                            <div>
                                <h4 className="font-semibold text-strong">{doctor.name}</h4>
                                <p className="text-sm text-secondary">{doctor.specialty}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Appointment Details */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-semibold text-strong">Appointment Details</h3>
                    </div>
                    <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-secondary">Date:</span>
                            <span className="font-medium text-strong">{formatDate(selectedSlot.date)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-secondary">Time:</span>
                            <span className="font-medium text-strong">{selectedSlot.time}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-secondary">Duration:</span>
                            <span className="font-medium text-strong">30 minutes</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-between">
                <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </Button>
                <Button onClick={onConfirm} className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Confirm Appointment
                </Button>
            </div>
        </div>
    );
}