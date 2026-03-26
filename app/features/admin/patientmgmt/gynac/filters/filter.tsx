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
    const [selectedModes, setSelectedModes] = useState<string[]>([]);
    const [dateFrom, setDateFrom] = useState<string>("");
    const [dateTo, setDateTo] = useState<string>("");

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            // Restore array state: if "ALL" or empty, length is 0 (default un-selected)
            if (store.filterVisitType) {
                setSelectedModes([store.filterVisitType]);
            } else {
                setSelectedModes([]);
            }
            setDateFrom(store.filterDateFrom || "");
            setDateTo(store.filterDateTo || "");
        }
    }, [open, store.filterVisitType, store.filterSeenBy, store.filterDateFrom, store.filterDateTo]);

    const apply = () => {
        let appliedType = "";
        if (selectedModes.length === 1) appliedType = selectedModes[0];
        // if length === 0 or === 2, appliedType stays "" (which fetches all)
        store.setFilterVisitType(appliedType);
        store.setFilterDateRange(dateFrom, dateTo || dateFrom);
        store.applyFilters();
        setOpen(false);
    };

    const clearAll = () => {
        setSelectedModes([]);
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
                                    className="text-sm h-9 "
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
                        count={selectedModes.length > 0 ? 1 : 0}
                    >
                        <div className="space-y-2">
                            <label className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors">
                                <Checkbox
                                    checked={selectedModes.length === FilterConsultationMode.values.length}
                                    onCheckedChange={(checked) => {
                                        if (checked) {
                                            setSelectedModes(FilterConsultationMode.values.map(m => m.value));
                                        } else {
                                            setSelectedModes([]);
                                        }
                                    }}
                                />
                                <span className="text-sm text-gray">Select All</span>
                            </label>
                            {FilterConsultationMode.values.map((mode) => (
                                <label
                                    key={mode.value}
                                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors"
                                >
                                    <Checkbox
                                        checked={selectedModes.includes(mode.value)}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedModes([...selectedModes, mode.value]);
                                            } else {
                                                setSelectedModes(selectedModes.filter(m => m !== mode.value));
                                            }
                                        }}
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