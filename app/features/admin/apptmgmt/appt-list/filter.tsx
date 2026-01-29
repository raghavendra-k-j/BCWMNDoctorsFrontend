import { ApptStatus } from "@/domain/appt/models/appt-status";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Filter } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useApptListStore } from "./store";

export function ApptListFilter({ showDateRange = true }: { showDateRange?: boolean }) {
    const store = useApptListStore();
    const [open, setOpen] = useState(false);
    const {t} = useTranslation(apptBaseNamespace);

    // Local state for filter form
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [fromTime, setFromTime] = useState("");
    const [toTime, setToTime] = useState("");

    // Sync local state when popover opens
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
    }, [open, store]);

    const buildDateTime = (dateStr: string, timeStr: string) => {
        if (!dateStr) return null;
        if (!timeStr) return new Date(dateStr);
        return new Date(`${dateStr}T${timeStr}:00`);
    };

    const handleApply = () => {
        const start = buildDateTime(fromDate, fromTime);
        const end = buildDateTime(toDate, toTime);
        const dateRange = (start || end) ? {
            startDate: start ?? new Date(),
            endDate: end ?? new Date(),
        } : null;

        store.updateFiltersWithoutLoad({
            apptStatusFilterValues: selectedStatuses,
            paymentStatusFilterValues: selectedPayments,
            dateRangeFilter: dateRange,
        });
        store.applyFilters();
        setOpen(false);
    };

    const handleClearAll = () => {
        setSelectedStatuses([]);
        setSelectedPayments([]);
        setFromDate("");
        setToDate("");
        setFromTime("");
        setToTime("");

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
                                labels.push("Date/Time");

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
                                            setSelectedStatuses(
                                                selectedStatuses.includes(s.value)
                                                    ? selectedStatuses.filter((v) => v !== s.value)
                                                    : [...selectedStatuses, s.value]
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
                            {[
                                { value: "pending", label: t("paymentDomainStatus.pending") },
                                { value: "success", label: t("paymentDomainStatus.success") },
                                { value: "cancelled", label: t("paymentDomainStatus.cancelled") },
                                { value: "free", label: t("paymentStatus.free") },
                            ].map((p) => (
                                <label key={p.value} className="flex items-center gap-2">
                                    <Checkbox
                                        checked={selectedPayments.includes(p.value)}
                                        onCheckedChange={() =>
                                            setSelectedPayments(
                                                selectedPayments.includes(p.value)
                                                    ? selectedPayments.filter((v) => v !== p.value)
                                                    : [...selectedPayments, p.value]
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
                <div className="flex justify-between border-t border-default p-3 bg-white sticky bottom-0">
                    <Button variant="ghost" size="sm" onClick={handleClearAll}>
                        Clear All
                    </Button>
                    <Button size="sm" onClick={handleApply}>
                        Apply
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}