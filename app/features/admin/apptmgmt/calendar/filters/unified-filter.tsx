import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";
import { Observer } from "mobx-react-lite";
import { ApptFilterView } from "../filter";
import { useCalendarViewStore } from "../store";

export function CalendarUnifiedFilter() {
    const store = useCalendarViewStore();

    return (
        <Observer>
            {() => (
                <ApptFilterView
                    showApptDateRange={false}
                    apptDateRange={null}
                    createdDateRange={null}
                    // Map calendar store status values (strings) to ApptDerivedStatus
                    // Assuming string values match. If not, casting or mapping is needed.
                    apptDerivedStatuses={store.apptStatusFilterValues as ApptDerivedStatus[]}
                    apptDerivedPaymentStatuses={store.paymentStatusFilterValues as ApptDerivedPaymentStatus[]}
                    onConfirm={(result) => {
                        store.updateFiltersWithoutLoad({
                            apptStatusFilterValues: result.apptDerivedStatuses ?? [],
                            paymentStatusFilterValues: result.apptDerivedPaymentStatuses ?? [],
                        });
                        store.applyFilters();
                    }}
                />
            )}
        </Observer>
    );
}