import { ApptPatientListTabStatus, type ApptStatusCounts } from "@/domain/appt/models/query-appt-models";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";

import { useApptListStore } from "./store";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const chips: { label: string; value: ApptPatientListTabStatus }[] = [
    { label: "All", value: ApptPatientListTabStatus.ALL },
    { label: "Payment Pending", value: ApptPatientListTabStatus.PENDING_PAYMENT },
    { label: "Confirmed", value: ApptPatientListTabStatus.CONFIRMED },
    { label: "Completed", value: ApptPatientListTabStatus.COMPLETED },
    { label: "Cancelled", value: ApptPatientListTabStatus.CANCELLED },
    { label: "Expired", value: ApptPatientListTabStatus.EXPIRED },
];

function getCountForStatus(status: ApptPatientListTabStatus, counts: ApptStatusCounts): number {
    switch (status) {
        case ApptPatientListTabStatus.ALL:
            return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired + counts.expired;
        case ApptPatientListTabStatus.PENDING_PAYMENT:
            return counts.paymentPending;
        case ApptPatientListTabStatus.CONFIRMED:
            return counts.confirmed;
        case ApptPatientListTabStatus.COMPLETED:
            return counts.completed;
        case ApptPatientListTabStatus.CANCELLED:
            return counts.cancelled + counts.reservationExpired;
        case ApptPatientListTabStatus.EXPIRED:
            return counts.expired;
        default:
            return 0;
    }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function MobileFilterChips() {
    const store = useApptListStore();

    return (
        <Observer>
            {() => {
                const counts = store.statusCounts;

                return (
                    <div className="px-4 py-2 bg-white shadow-sm border-b border-gray-100">
                        <div className="overflow-x-auto scrollbar-hide">
                            <div className="flex items-center gap-2 min-w-max">
                                {chips.map((chip) => {
                                    const isActive = store.activeTabStatus === chip.value;
                                    const count = getCountForStatus(chip.value, counts);

                                    return (
                                        <button
                                            key={chip.value}
                                            type="button"
                                            onClick={() => store.changeActiveTabStatus(chip.value)}
                                            className={cn(
                                                "px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
                                                isActive
                                                    ? "bg-primary text-white shadow-sm"
                                                    : "bg-gray-100 text-gray-600 active:bg-gray-200"
                                            )}
                                        >
                                            {chip.label}
                                            {count > 0 && (
                                                <span className={cn(
                                                    "ml-1.5 tabular-nums text-[10px] leading-none px-1.5 py-0.5 rounded-full font-semibold min-w-[1.25rem] text-center",
                                                    isActive
                                                        ? "bg-white/25 text-white"
                                                        : "bg-gray-200 text-gray-700"
                                                )}>
                                                    {count}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
