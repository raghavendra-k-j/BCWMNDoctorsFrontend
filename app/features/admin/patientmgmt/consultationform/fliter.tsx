import { useState, useEffect } from "react";
import { Input } from "@/ui/components/input";
import { Checkbox } from "@/ui/components/checkbox";
import { FilterCard } from "@/ui/components/filter/card";


export function GenericFilterPopover({
    store,
    filterConfig
}: {
    store: any;
    filterConfig: {
        statusList?: { label: string; value: string }[];
        paymentList?: { label: string; value: string }[];
        enableDate?: boolean;
        enableTime?: boolean;
    };
}) {
    const [open, setOpen] = useState(false);

    const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Sync when opened
    useEffect(() => {
        if (open) {
            setSelectedStatus([...store.statusFilters]);
            setFromDate(store.fromDate || "");
            setToDate(store.toDate || "");
        }
    }, [open]);

    const apply = () => {
        store.setStatusFilters(selectedStatus);
        store.setDateFilters(fromDate, toDate);
        setOpen(false);
    };

    const clear = () => {
        setSelectedStatus([]);
        setFromDate("");
        setToDate("");
        store.setStatusFilters([]);
        store.setDateFilters("", "");
        setOpen(false);
    };

    const activeFiltersCount = (store.fromDate || store.toDate ? 1 : 0) + (store.statusFilters.length);

    return (
        <FilterCard
            open={open}
            onOpenChange={setOpen}
            activeFiltersCount={activeFiltersCount}
            onApply={apply}
            onClear={clear}
            clearLabel="Clear"
            applyLabel="Apply"
        >
            {/* DATE RANGE */}
            {filterConfig.enableDate && (
                <div>
                    <h3 className="text-sm font-semibold mb-2">Date Range</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                        <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    </div>
                </div>
            )}

            {/* STATUS FILTER */}
            {filterConfig.statusList && (
                <div>
                    <h4 className="text-sm font-semibold mb-2">Status</h4>
                    <div className="space-y-2">
                        {filterConfig.statusList.map((item) => (
                            <label key={item.value} className="flex items-center gap-2">
                                <Checkbox
                                    checked={selectedStatus.includes(item.value)}
                                    onCheckedChange={() =>
                                        setSelectedStatus(prev =>
                                            prev.includes(item.value)
                                                ? prev.filter(v => v !== item.value)
                                                : [...prev, item.value]
                                        )
                                    }
                                />
                                {item.label}
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </FilterCard>
    );
}
