import { FilterDrawer } from "@/features/common/advance-filter/drawer";
import { Observer } from "mobx-react-lite";
import { useApptListStore } from "./store";
import { DateInput } from "@/ui/components/date-input/date-input";
import { Label } from "@/ui/components/label";
import React from "react";

// ─── Components ──────────────────────────────────────────────────────────────

function FilterSection({
    label,
    count,
    children,
    isLast = false
}: {
    label: string;
    count?: number;
    children: React.ReactNode;
    isLast?: boolean;
}) {
    return (
        <>
            <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                        {label}
                    </span>

                    {typeof count === "number" && count > 0 && (
                        <span className="bg-primary-50 text-primary-700 rounded-full px-2 py-0.5 font-bold">
                            {count}
                        </span>
                    )}
                </div>

                {children}
            </div>

            {!isLast && <div className="border-t border-neutral-100" />}
        </>
    );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function ApptAdvancedFilterDrawer() {
    const store = useApptListStore();

    return (
        <Observer>
            {() => (
                <FilterDrawer
                    isOpen={store.advancedFilterDrawerOpen}
                    onClose={() => store.setAdvancedFilterDrawerOpen(false)}
                    title="Advanced Filters"
                    onReset={()=> store.clearAllFilters()}
                    resetLabel="Reset All"
                    onApply={() => store.setAdvancedFilterDrawerOpen(false)}
                    applyLabel="Apply Filters"
                >
                    <div>

                        {/* ─── Appointment Date Section ─── */}
                        <FilterSection
                            label="Appointment Date"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* From Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        From Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.apptDateRange?.startDate}
                                        onDateChange={(date) => {
                                            store.changeDateFilter('apptDate', {
                                                dateRange: {
                                                    startDate: date as any,
                                                    endDate: (store.apptDateRange?.endDate || date) as any
                                                },
                                                sort: store.apptDateSort
                                            });
                                        }}
                                        placeholder="Pick start date"
                                    />
                                </div>

                                {/* To Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        To Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.apptDateRange?.endDate}
                                        onDateChange={(date) => {
                                            store.changeDateFilter('apptDate', {
                                                dateRange: {
                                                    startDate: store.apptDateRange?.startDate as any,
                                                    endDate: (date || store.apptDateRange?.startDate) as any
                                                },
                                                sort: store.apptDateSort
                                            });
                                        }}
                                        placeholder="Pick end date"
                                    />
                                </div>
                            </div>
                        </FilterSection>

                        {/* ─── Created Date Section ─── */}
                        <FilterSection
                            label="Created Date"
                            isLast
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* From Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        From Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.createdDateRange?.startDate}
                                        onDateChange={(date) => {
                                            store.changeDateFilter('created', {
                                                dateRange: {
                                                    startDate: date as any,
                                                    endDate: (store.createdDateRange?.endDate || date) as any
                                                },
                                                sort: store.createdDateSort
                                            });
                                        }}
                                        placeholder="Pick start date"
                                    />
                                </div>

                                {/* To Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        To Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.createdDateRange?.endDate}
                                        onDateChange={(date) => {
                                            store.changeDateFilter('created', {
                                                dateRange: {
                                                    startDate: store.createdDateRange?.startDate as any,
                                                    endDate: (date || store.createdDateRange?.startDate) as any
                                                },
                                                sort: store.createdDateSort
                                            });
                                        }}
                                        placeholder="Pick end date"
                                    />
                                </div>
                            </div>
                        </FilterSection>
                    </div>
                </FilterDrawer>
            )}
        </Observer>
    );
}