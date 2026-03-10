// GynacFilter.tsx - COMPLETE UPDATED VERSION WITH STANDARD SIZING
import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { useVisitListStore } from "../context";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { FilterConsultationMode } from "@/domain/common/models/gyanerecord";
import { FilterCard } from "@/ui/components/filter/card";
import { FilterSection } from "@/features/common/advance-filter/filter-section";


export function GynacFilter() {
    const store = useVisitListStore();
    const { t } = useTranslation(gynecologyNamespace);

    const [open, setOpen] = useState(false);

    // Local state for filters to apply only on "Apply"
    const [selectedVisitType, setSelectedVisitType] = useState<string>("");
    const [dateFrom, setDateFrom] = useState<string>("");
    const [dateTo, setDateTo] = useState<string>("");

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            setSelectedVisitType(store.filterVisitType || "");
            setDateFrom(store.filterDateFrom || "");
            setDateTo(store.filterDateTo || "");
        }
    }, [open, store.filterVisitType, store.filterSeenBy, store.filterDateFrom, store.filterDateTo]);

    const apply = () => {
        store.setFilterVisitType(selectedVisitType);
        store.setFilterDateRange(dateFrom, dateTo || dateFrom);
        store.applyFilters();
        setOpen(false);
    };

    const clearAll = () => {
        setSelectedVisitType("");
        setDateFrom("");
        setDateTo("");
        store.clearFilters();
        store.applyFilters();
        setOpen(false);
    };

    // Calculate total active filters count
    const getActiveFiltersCount = () => {
        let count = 0;
        if (store.filterVisitType) count++;
        if (store.filterDateFrom || store.filterDateTo) count++;
        return count;
    };

    const activeCount = getActiveFiltersCount();

    return (
        <Observer>
            {() => (
                <FilterCard
                    open={open}
                    onOpenChange={setOpen}
                    activeFiltersCount={activeCount}
                    onApply={apply}
                    onClear={clearAll}
                    clearLabel={t("filter.clear.all")}
                    applyLabel={t("filter.apply")}
                    width="w-80"
                >
                    {/* DATE RANGE */}
                    <FilterSection
                        label="Date Range"
                        count={(dateFrom || dateTo) ? 1 : 0}
                    >
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                                    Date From
                                </label>
                                <Input
                                    type="date"
                                    className="text-sm h-9"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                                    Date To
                                </label>
                                <Input
                                    type="date"
                                    className="text-sm h-9"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                />
                            </div>
                        </div>
                    </FilterSection>

                    {/* Consultation Mode */}
                    <FilterSection
                        label={t("filter.consultation.mode")}
                        count={selectedVisitType ? 1 : 0}
                    >
                        <div className="space-y-2">
                            {FilterConsultationMode.values.map((mode) => (
                                <label
                                    key={mode.value}
                                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors"
                                >
                                    <Checkbox
                                        checked={selectedVisitType === mode.value}
                                        onCheckedChange={(checked) =>
                                            setSelectedVisitType(checked ? mode.value : "")
                                        }
                                    />
                                    <span className="text-sm text-gray">{mode.label}</span>
                                </label>
                            ))}
                        </div>
                    </FilterSection>
                </FilterCard>
            )}
        </Observer>
    );
}