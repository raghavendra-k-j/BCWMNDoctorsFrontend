import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/ui/components/input";
import { Checkbox } from "@/ui/components/checkbox";
import { FilterCard } from "@/ui/components/filter/card";
import { FilterSection } from "@/features/common/advance-filter/filter-section";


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
    const { t } = useTranslation("visithistory");
    const [open, setOpen] = useState(false);

    const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Sync when opened
    useEffect(() => {
        if (open) {
            setSelectedStatus([...(store.statusFilters || [])]);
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

    const activeFiltersCount = (store.fromDate || store.toDate ? 1 : 0) + (store.statusFilters?.length || 0);

    return (
        <FilterCard
            open={open}
            onOpenChange={setOpen}
            activeFiltersCount={activeFiltersCount}
            onApply={apply}
            onClear={clear}
            clearLabel={t("clear")}
            applyLabel={t("apply")}
        >
            {/* DATE RANGE */}
            {filterConfig.enableDate && (
                <FilterSection
                    label={t("date.range")}
                    count={fromDate || toDate ? 1 : 0}
                >
                    <div className="grid grid-cols-2 gap-3">
                        <Input type="date" className="h-9" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                        <Input type="date" className="h-9" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    </div>
                </FilterSection>
            )}

            {/* STATUS FILTER */}
            {filterConfig.statusList && (
                <FilterSection
                    label={t("status")}
                    count={selectedStatus.length}
                >
                    <div className="space-y-1.5">
                        {filterConfig.statusList.map((item) => (
                            <label key={item.value} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors">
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
                                <span className="text-sm">{item.label}</span>
                            </label>
                        ))}
                    </div>
                </FilterSection>
            )}
        </FilterCard>
    );
}
