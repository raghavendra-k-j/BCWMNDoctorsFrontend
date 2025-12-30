import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Filter } from "lucide-react";
import { Input } from "@/ui/components/input";
import { useAllApptsListStore } from "./store";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

// export function UnifiedApptFilterPopover() {
export function UnifiedApptFilter({ store, showDateRange = true }: { store: any; showDateRange?: boolean }) {
    // const store = useAllApptsListStore();

    const [open, setOpen] = useState(false);

    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

    const [fromDate, setFromDate] = useState<string>("");
    const [toDate, setToDate] = useState<string>("");

    const [fromTime, setFromTime] = useState<string>("");
    const [toTime, setToTime] = useState<string>("");

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            setSelectedStatuses([...store.apptStatusFilterValues]);
            setSelectedPayments([...store.paymentStatusFilterValues]);

            const dr = store.dateRangeFilter;

            setFromDate(dr?.startDate ? dr.startDate.toISOString().split("T")[0] : "");
            setToDate(dr?.endDate ? dr.endDate.toISOString().split("T")[0] : "");

            setFromTime(dr?.startDate ? dr.startDate.toTimeString().slice(0, 5) : "");
            setToTime(dr?.endDate ? dr.endDate.toTimeString().slice(0, 5) : "");
        }
    }, [open, store.apptStatusFilterValues, store.paymentStatusFilterValues, store.dateRangeFilter]);

    const buildDateTime = (dateStr: string, timeStr: string) => {
        if (!dateStr) return null;
        if (!timeStr) return new Date(dateStr);
        return new Date(`${dateStr}T${timeStr}:00`);
    };

    const apply = () => {
        // Build date range
        const start = buildDateTime(fromDate, fromTime);
        const end = buildDateTime(toDate, toTime);
        const dateRange = (start || end) ? {
            startDate: start ?? new Date(),
            endDate: end ?? new Date(),
        } : null;

        // Update all filters at once WITHOUT triggering individual loads
        store.updateFiltersWithoutLoad({
            apptStatusFilterValues: selectedStatuses,
            paymentStatusFilterValues: selectedPayments,
            dateRangeFilter: dateRange,
        });

        // Now trigger a SINGLE request with all filters applied
        store.applyFilters();

        setOpen(false);
    };

    const clearAll = () => {
        // Clear local state
        setSelectedStatuses([]);
        setSelectedPayments([]);
        setFromDate("");
        setToDate("");
        setFromTime("");
        setToTime("");

        // Update store and trigger single request
        store.updateFiltersWithoutLoad({
            apptStatusFilterValues: [],
            paymentStatusFilterValues: [],
            dateRangeFilter: null,
        });
        store.applyFilters();

        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <Filter size={16} />
                    <Observer>
                        {(() => {
                            const labels: string[] = [];

                            if (store.apptStatusFilterValues.length)
                                labels.push(`${store.apptStatusFilterValues.length} status`);
                            if (store.paymentStatusFilterValues.length)
                                labels.push(`${store.paymentStatusFilterValues.length} payment`);
                            if (store.dateRangeFilter?.startDate || store.dateRangeFilter?.endDate)
                                labels.push("date/time");

                            return (
                                <span>{labels.length ? labels.join(" · ") : "Filters"}</span>
                            );
                        }) as any}
                    </Observer>
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-96 p-0 overflow-hidden">
                {/* Scrollable Body */}
                <div className="max-h-[350px] overflow-y-auto p-4 space-y-6">
                    {/* DATE + TIME RANGE */}
                    {showDateRange && (
                        <div>
                            <h3 className="text-sm font-semibold mb-2">Date & Time Range</h3>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium">From Date</label>
                                    <Input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium">To Date</label>
                                    <Input
                                        type="date"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium">From Time</label>
                                    <Input
                                        type="time"
                                        value={fromTime}
                                        onChange={(e) => setFromTime(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium">To Time</label>
                                    <Input
                                        type="time"
                                        value={toTime}
                                        onChange={(e) => setToTime(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Appointment Status */}
                    <div>
                        <h4 className="font-medium text-sm mb-1">Appointment Status</h4>
                        <div className="space-y-2">
                            {ApptStatus.list.map((s) => (
                                <label key={s.value} className="flex items-center gap-2">
                                    <Checkbox
                                        checked={selectedStatuses.includes(s.value)}
                                        onCheckedChange={() =>
                                            setSelectedStatuses((prev) =>
                                                prev.includes(s.value)
                                                    ? prev.filter((v) => v !== s.value)
                                                    : [...prev, s.value]
                                            )
                                        }
                                    />
                                    <span className="text-sm">{s.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Payment Status */}
                    <div>
                        <h4 className="font-medium text-sm mb-1">Payment Status</h4>
                        <div className="space-y-2">
                            {ApptPaymentStatus.list.map((p) => (
                                <label key={p.value} className="flex items-center gap-2">
                                    <Checkbox
                                        checked={selectedPayments.includes(p.value)}
                                        onCheckedChange={() =>
                                            setSelectedPayments((prev) =>
                                                prev.includes(p.value)
                                                    ? prev.filter((v) => v !== p.value)
                                                    : [...prev, p.value]
                                            )
                                        }
                                    />
                                    <span className="text-sm">{p.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* FIXED FOOTER */}
                <div className="flex justify-between border-t p-3 bg-white sticky bottom-0">
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                        Clear All
                    </Button>
                    <Button size="sm" onClick={apply}>
                        Apply
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );

}
export function UnifiedApptFilterPopover() {
    const store = useAllApptsListStore();
    return <UnifiedApptFilter store={store} />;
}