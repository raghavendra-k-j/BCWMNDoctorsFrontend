import { formatTime } from "@/core/utils/date-fmt";
import { ApptDerivedStatus, apptDerivedUserStatuses } from "@/domain/appt/models/appt-derived-statuses";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { SummaryTabStatus, useAppointmentsSummaryStore, type AppointmentsSummaryStore } from "./appointments-summary-store";

// Status tab options for the toggle buttons
function getStatusTabs(store: AppointmentsSummaryStore) {
    const counts = store.statusCounts;

    return [
        {
            label: "Confirmed",
            value: SummaryTabStatus.CONFIRMED,
            count: counts.confirmed,
            colorClass: "text-primary-700",
            badgeClass: "bg-primary-200 text-primary-800",
            borderClass: "border-primary-300",
            bgClass: "bg-primary-50",
        },
        {
            label: "Pending",
            value: SummaryTabStatus.PENDING,
            count: counts.paymentPending,
            colorClass: "text-warning-700",
            badgeClass: "bg-warning-200 text-warning-800",
            borderClass: "border-warning-300",
            bgClass: "bg-warning-50",
        },
        {
            label: "Completed",
            value: SummaryTabStatus.COMPLETED,
            count: counts.completed,
            colorClass: "text-success-700",
            badgeClass: "bg-success-200 text-success-800",
            borderClass: "border-success-300",
            bgClass: "bg-success-50",
        },
        {
            label: "Cancelled",
            value: SummaryTabStatus.CANCELLED,
            count: counts.cancelled + counts.reservationExpired,
            colorClass: "text-error-700",
            badgeClass: "bg-error-200 text-error-800",
            borderClass: "border-error-300",
            bgClass: "bg-error-50",
        },
    ];
}

// Tab style based on active state
function getTabStyle(isActive: boolean, colorClass: string, borderClass: string, bgClass: string) {
    const baseStyle = "px-3 py-2 rounded-lg text-sm font-medium transition-all border flex items-center gap-2";
    if (isActive) {
        return `${baseStyle} ${colorClass} ${borderClass} ${bgClass} shadow-sm`;
    }
    return `${baseStyle} bg-transparent text-secondary border-transparent hover:text-default hover:bg-neutral-100`;
}

// SummaryTabs Component - Toggle buttons with counts
function SummaryTabs() {
    const store = useAppointmentsSummaryStore();
    const tabs = getStatusTabs(store);

    return (
        <Observer>
            {() => (
                <div className="flex flex-wrap items-center gap-2">
                    {tabs.map((tab) => {
                        const isActive = store.activeTabStatus === tab.value;
                        return (
                            <button
                                key={tab.value}
                                onClick={() => store.changeActiveTabStatus(tab.value)}
                                className={getTabStyle(isActive, tab.colorClass, tab.borderClass, tab.bgClass)}
                                type="button"
                            >
                                <span>{tab.label}</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                    isActive
                                        ? tab.badgeClass
                                        : "bg-neutral-100 text-secondary"
                                }`}>
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}

// Appointment Card Component - Compact grid card
function AppointmentCard({ appt }: { appt: ApptListItem }) {
    return (
        <div className="bg-surface rounded-lg border border-default p-3 hover:shadow-sm hover:border-strong transition-all cursor-pointer">
            <div className="flex items-center gap-2 mb-2">
                <Clock className="w-3 h-3 text-secondary flex-shrink-0" />
                <p className="text-xs text-secondary">{formatTime(appt.slotStartsAt)} - {formatTime(appt.slotEndsAt)}</p>
            </div>
            <p className="text-sm font-medium text-default truncate">{appt.patientName}</p>
            <div className="mt-2">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusBadgeClass(appt.derivedStatus)}`}>
                    {apptDerivedUserStatuses[appt.derivedStatus as ApptDerivedStatus]}
                </span>
            </div>
        </div>
    );
}

// Loading Skeleton
function LoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-surface rounded-lg border border-default p-3 animate-pulse">
                    <div className="h-4 bg-neutral-200 rounded w-24 mb-2" />
                    <div className="h-3 bg-neutral-200 rounded w-32 mb-2" />
                    <div className="h-4 bg-neutral-200 rounded w-20" />
                </div>
            ))}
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

// Main AppointmentsSummaryView Component
export function AppointmentsSummaryView() {
    const store = useAppointmentsSummaryStore();

    // Load appointments on mount
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Only show for doctors
    if (!store.isDoctor) {
        return null;
    }

    return (
        <Observer>
            {() => (
                <div className="col-span-8">
                    <div className="space-y-4">
                        <div className="bg-surface rounded-lg border border-default p-4">
                            {/* Header with title and toggle buttons */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                                <h2 className="text-lg font-semibold text-default">
                                    {store.activeTabLabel} Appointments
                                </h2>
                                <SummaryTabs />
                            </div>

                            {/* Appointments List */}
                            <div className="min-h-[200px]">
                                {store.isLoading ? (
                                    <LoadingSkeleton />
                                ) : store.filteredAppointments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <p className="text-secondary">No appointments found</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                        {store.filteredAppointments.map((appt) => (
                                            <AppointmentCard key={appt.apptId} appt={appt} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Observer>
    );
}
