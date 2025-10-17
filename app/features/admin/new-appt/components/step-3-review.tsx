import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { Badge } from "@/ui/components/badge";
import { Calendar, Clock, User, Stethoscope, FileText, Bell, AlertCircle } from "lucide-react";

export function Step3Review() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="p-4 bg-surface border border-default rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-primary" />
                    <h3 className="text-[15px] font-semibold text-strong">Review Appointment Details</h3>
                </div>
                <p className="text-[12px] text-secondary">Please review all information before creating the draft appointment</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left Column - Appointment Details */}
                <div className="space-y-4">
                    {/* Date & Time */}
                    <div className="p-4 bg-surface border border-default rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Calendar className="w-4 h-4 text-primary" />
                            <h4 className="text-[13px] font-semibold text-strong">Date & Time</h4>
                        </div>
                        <Observer>
                            {() => (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[12px] text-secondary">Date</span>
                                        <span className="text-[13px] font-medium text-default">
                                            {store.appointmentDate || "Not selected"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[12px] text-secondary">Time</span>
                                        <span className="text-[13px] font-medium text-default">
                                            {store.selectedSlot?.time || "Not selected"}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </Observer>
                    </div>

                    {/* Doctor Details */}
                    <div className="p-4 bg-surface border border-default rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Stethoscope className="w-4 h-4 text-primary" />
                            <h4 className="text-[13px] font-semibold text-strong">Doctor</h4>
                        </div>
                        <Observer>
                            {() => store.selectedDoctor ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                        <span className="text-[13px] font-semibold text-primary">
                                            {store.selectedDoctor.name.split(' ').map(n => n[0]).join('')}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[13px] font-semibold text-strong">{store.selectedDoctor.name}</p>
                                        <p className="text-[12px] text-secondary">{store.selectedDoctor.specialty}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-[12px] text-secondary">No doctor selected</p>
                            )}
                        </Observer>
                    </div>

                    {/* Patient Details */}
                    <div className="p-4 bg-surface border border-default rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <User className="w-4 h-4 text-primary" />
                            <h4 className="text-[13px] font-semibold text-strong">Patient</h4>
                        </div>
                        <Observer>
                            {() => (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[12px] text-secondary">Name</span>
                                        <span className="text-[13px] font-medium text-default">
                                            {store.selectedPatient?.name || "Not selected"}
                                        </span>
                                    </div>
                                    {store.selectedPatient?.id && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-[12px] text-secondary">Patient ID</span>
                                            <span className="text-[13px] font-medium text-default">
                                                {store.selectedPatient.id}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Observer>
                    </div>
                </div>

                {/* Right Column - Clinical Details */}
                <div className="space-y-4">
                    {/* Consultation Details */}
                    <div className="p-4 bg-surface border border-default rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <FileText className="w-4 h-4 text-primary" />
                            <h4 className="text-[13px] font-semibold text-strong">Consultation Details</h4>
                        </div>
                        <Observer>
                            {() => (
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-[12px] text-secondary block mb-1">Type</span>
                                        {store.consultationType ? (
                                            <Badge variant="secondary" className="text-[12px]">
                                                {store.consultationType === "gynae" ? "Gynaecology" : "Obstetrics"}
                                            </Badge>
                                        ) : (
                                            <span className="text-[12px] text-secondary">Not selected</span>
                                        )}
                                    </div>

                                    {store.symptoms.length > 0 && (
                                        <div>
                                            <span className="text-[12px] text-secondary block mb-1">Symptoms</span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {store.symptoms.map((symptomValue) => {
                                                    const symptomLabels: Record<string, string> = {
                                                        fever: "Fever",
                                                        headache: "Headache",
                                                        cough: "Cough",
                                                        fatigue: "Fatigue",
                                                        nausea: "Nausea",
                                                        dizziness: "Dizziness",
                                                    };
                                                    return (
                                                        <Badge key={symptomValue} variant="outline" className="text-[11px]">
                                                            {symptomLabels[symptomValue] || symptomValue}
                                                        </Badge>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {store.reasonForVisit && (
                                        <div>
                                            <span className="text-[12px] text-secondary block mb-1">Reason for Visit</span>
                                            <p className="text-[12px] text-default bg-background p-2 rounded border border-default">
                                                {store.reasonForVisit}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Observer>
                    </div>

                    {/* Notifications */}
                    <div className="p-4 bg-surface border border-default rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Bell className="w-4 h-4 text-primary" />
                            <h4 className="text-[13px] font-semibold text-strong">Notifications</h4>
                        </div>
                        <Observer>
                            {() => {
                                const hasNotifications = store.notifications.email || store.notifications.sms;
                                return (
                                    <div className="space-y-2">
                                        {hasNotifications ? (
                                            <>
                                                {store.notifications.email && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-success" />
                                                        <span className="text-[12px] text-default">Email notifications enabled</span>
                                                    </div>
                                                )}
                                                {store.notifications.sms && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-success" />
                                                        <span className="text-[12px] text-default">SMS notifications enabled</span>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-[12px] text-secondary">No notifications enabled</p>
                                        )}
                                    </div>
                                );
                            }}
                        </Observer>
                    </div>
                </div>
            </div>
        </div>
    );
}
