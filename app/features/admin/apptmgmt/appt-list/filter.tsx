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
    count: number;
    children: React.ReactNode;
    isLast?: boolean;
}) {
    return (
        <>
            <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-extrabold text-neutral-500 uppercase tracking-widest">
                        {label}
                    </span>

                    {count > 0 && (
                        <span className="bg-primary-50 text-primary-700 rounded-full px-2 py-0.5 text-[10px] font-bold">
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

    const handleReset = () => {
        store.clearAllFilters();
    };

    return (
        <Observer>
            {() => (
                <FilterDrawer
                    isOpen={store.advancedFilterDrawerOpen}
                    onClose={() => store.setAdvancedFilterDrawerOpen(false)}
                    title="Advanced Filters"
                    showFooter={true}
                    onReset={handleReset}
                    resetLabel="Reset All"
                    onApply={() => store.setAdvancedFilterDrawerOpen(false)}
                    applyLabel="Apply Filters"
                >
                    <div>

                        {/* ─── Appointment Date Section ─── */}
                        <FilterSection
                            label="Appointment Date"
                            count={
                                store.apptDateRange?.startDate ||
                                    store.apptDateRange?.endDate
                                    ? 1
                                    : 0
                            }
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* From Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-neutral-400 uppercase ml-1">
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
                                    <Label className="text-[10px] font-bold text-neutral-400 uppercase ml-1">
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
                            count={
                                store.createdDateRange?.startDate ||
                                    store.createdDateRange?.endDate
                                    ? 1
                                    : 0
                            }
                            isLast
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* From Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-neutral-400 uppercase ml-1">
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
                                    <Label className="text-[10px] font-bold text-neutral-400 uppercase ml-1">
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