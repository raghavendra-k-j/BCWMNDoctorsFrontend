import { formatTime } from "@/core/utils/date-fmt";
import { apptDerivedUserStatuses } from "@/domain/appt/models/appt-derived-statuses";
import { useAdminHomePageContext } from "./store";
import { useEffect } from "react";
import { Clock } from "lucide-react";

export function TodayAppointments() {
    const store = useAdminHomePageContext();

    const isDoctor = store.actor.sessionRole.type.isDoctor;
    if (!isDoctor) {
        return null;
    }

    useEffect(() => {
        store.fetchTodayAppointments();
    }, [store]);

    const appointments = store.todayAppointments;

    if (appointments.length === 0 && !store.isLoadingAppointments) {
        return null;
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-default">Today&apos;s Appointments</h2>

            {store.isLoadingAppointments ? (
                <div className="bg-surface rounded-lg border border-default p-8 text-center">
                    <p className="text-secondary">Loading appointments...</p>
                </div>
            ) : appointments.length === 0 ? (
                <div className="bg-surface rounded-lg border border-default p-8 text-center">
                    <p className="text-secondary">No appointments scheduled for today</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {appointments.map((appt) => (
                        <div key={appt.apptId} className="bg-surface rounded-lg border border-default p-4 hover:shadow-md hover:border-strong transition-all cursor-pointer">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-default truncate">{appt.patientName}</p>
                                    <div className="flex items-center gap-2 mt-2 text-secondary">
                                        <Clock className="w-3 h-3" />
                                        <p className="text-xs">
                                            {formatTime(appt.slotStartsAt)} - {formatTime(appt.slotEndsAt)}
                                        </p>
                                    </div>
                                </div>
                                <span className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(appt.derivedStatus)}`}>
                                    {apptDerivedUserStatuses[appt.derivedStatus]}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function getStatusBadgeClass(status: string): string {
    switch (status) {
        case "PAYMENT_PENDING":
        case "RESERVATION_EXPIRED":
            return "bg-warning-100 text-warning-700";
        case "CONFIRMED":
            return "bg-primary-100 text-primary-700";
        case "COMPLETED":
            return "bg-success-100 text-success-700";
        case "CANCELLED":
            return "bg-error-100 text-error-700";
        default:
            return "bg-neutral-100 text-neutral-700";
    }
}
