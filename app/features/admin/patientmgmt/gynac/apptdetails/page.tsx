import { Observer } from "mobx-react-lite";
import { AlertCircle } from "lucide-react";
import { InfoRow, SectionWrapper } from "@/features/shared/components/admin-containers/visit-info-sidebar-components";
import { LongText } from "@/ui/components/long-text/long-text";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { ApptPaymentStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import type { AppointmentDetailsStore } from "./store";
import { PatientUploadedReportStore } from "../reportview/store";
import { PatientReportsView } from "../reportview/page";
import { useEffect, useState } from "react";

interface AppointmentDetailsViewProps {
    store: AppointmentDetailsStore;
}

export function AppointmentDetailsView({ store }: AppointmentDetailsViewProps) {
    const [reportStore] = useState(() => new PatientUploadedReportStore());

    return (
        <Observer>
            {() => {
                const { appointmentState } = store;

                // Load reports when appointment is loaded
                useEffect(() => {
                    if (appointmentState.isLoaded && appointmentState.value?.appointmentId) {
                        reportStore.loadReports(appointmentState.value.appointmentId);
                    }
                }, [appointmentState.isLoaded, appointmentState.value?.appointmentId]);

                if (appointmentState.isLoading) {
                    return <div className="p-4 text-xs text-gray-400 italic">Loading details...</div>;
                }
                if (appointmentState.isError) {
                    return (
                        <div className="p-3 bg-red-50 rounded flex items-start gap-2 text-[10px] text-red-600">
                            <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                            <span>Failed to load appointment details.</span>
                        </div>
                    );
                }
                if (!appointmentState.isLoaded || !appointmentState.value) {
                    return <div className="p-4 text-xs text-gray-400 italic">No appointment details available.</div>;
                }

                const appt = appointmentState.value;

                return (
                    <SectionWrapper>
                        <InfoRow label="Date" value={appt.aptDate ? formatDate(new Date(appt.aptDate)) : "-"} />
                        <InfoRow label="Time" value={appt.startTime ? formatTime(new Date(appt.startTime)) : "-"} />
                        <InfoRow label="Type" value={appt.consultationType} />
                        <InfoRow label="Status" value={appt.status} />
                        {appt.amount != null && <InfoRow label="Amount" value={`${appt.amount}`} />}

                        <div className="flex justify-between gap-4 py-0.5">
                            <span className="text-gray-500 shrink-0 text-sm">Payment:</span>
                            <ApptPaymentStatusBadge
                                status={ApptPaymentStatus.fromValue(appt.paymentStatus || "")}
                                variant="outline"
                            />
                        </div>

                        <div className="mt-2 space-y-1">
                            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Reason</span>
                            <div className="text-xs text-gray-700 bg-white/50 p-2 rounded border border-gray-100 italic">
                                <LongText text={appt.reason || "-"} maxChars={80} />
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-2 mt-2">
                            <PatientReportsView store={reportStore} compact />
                        </div>
                    </SectionWrapper>
                );
            }}
        </Observer>
    );
}

export default AppointmentDetailsView;
