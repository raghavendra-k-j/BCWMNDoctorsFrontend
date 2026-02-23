import { FilterDrawer } from "@/features/common/advance-filter/drawer";
import { PillGroup, toggleItem } from "@/features/common/advance-filter/pill-group";
import { Observer } from "mobx-react-lite";
import { useApptListStore } from "./store";
import { DateInput } from "@/ui/components/date-input/date-input";
import { Label } from "@/ui/components/label";
import React from "react";
import { ApptDerivedPaymentStatus, ApptDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import {
    apptStatusUIConfigs,
    apptPaymentStatusUIConfigs,
    reportUploadStatusUIConfigs,
} from "@/features/common/apptmgmt/components/status-ui-config";
import { cn } from "@/ui/utils/cn";
import { FilterSection } from "@/features/common/advance-filter/FilterSection";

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
                    onReset={() => store.clearAllFilters()}
                    resetLabel="Reset All"
                    onApply={() => store.setAdvancedFilterDrawerOpen(false)}
                    applyLabel="Apply Filters"
                >
                    <div>

                        {/* ─── Appointment Status ─── */}
                        <FilterSection
                            label="Appointment Status"
                            count={store.apptUserStatusFilters.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {(
                                    [
                                        ApptDerivedUserStatus.PAYMENT_PENDING,
                                        ApptDerivedUserStatus.CONFIRMED,
                                        ApptDerivedUserStatus.COMPLETED,
                                        ApptDerivedUserStatus.CANCELLED,
                                    ] as ApptDerivedUserStatus[]
                                ).map((userStatus) => {
                                    const config = apptStatusUIConfigs[userStatus];
                                    const isSelected = store.apptUserStatusFilters.includes(userStatus);

                                    return (
                                        <button
                                            key={userStatus}
                                            type="button"
                                            onClick={() =>
                                                store.changeApptUserStatusFilter(
                                                    toggleItem(store.apptUserStatusFilters, userStatus)
                                                )
                                            }
                                            className="focus:outline-none"
                                        >
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center border text-xs font-medium px-3 py-1 rounded-full cursor-pointer select-none transition-all duration-150 whitespace-nowrap",
                                                    isSelected
                                                        ? cn(
                                                            config.bgClassName,
                                                            config.fgClassName,
                                                            config.borderClassName,
                                                            "ring-2",
                                                            config.borderClassName.replace("border-", "ring-")
                                                        )
                                                        : "bg-transparent text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                                                )}
                                            >
                                                {config.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </FilterSection>

                        {/* ─── Payment Status ─── */}
                        <FilterSection
                            label="Payment Status"
                            count={store.apptDerivedPaymentStatuses.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {(
                                    [
                                        ApptDerivedPaymentStatus.NO_CHARGE,
                                        ApptDerivedPaymentStatus.PENDING,
                                        ApptDerivedPaymentStatus.PAID,
                                        ApptDerivedPaymentStatus.CANCELLED,
                                        ApptDerivedPaymentStatus.REFUNDED,
                                    ] as ApptDerivedPaymentStatus[]
                                ).map((status) => {
                                    const config = apptPaymentStatusUIConfigs[status];
                                    const isSelected = store.apptDerivedPaymentStatuses.includes(status);

                                    return (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() =>
                                                store.changePaymentStatusFilter(
                                                    toggleItem(store.apptDerivedPaymentStatuses, status)
                                                )
                                            }
                                            className="focus:outline-none"
                                        >
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center border text-xs font-medium px-3 py-1 rounded-full cursor-pointer select-none transition-all duration-150 whitespace-nowrap",
                                                    isSelected
                                                        ? cn(
                                                            config.badgeBgClassName,
                                                            config.badgeFgClassName,
                                                            config.borderClassName,
                                                            "ring-2",
                                                            config.borderClassName.replace("border-", "ring-")
                                                        )
                                                        : "bg-transparent text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                                                )}
                                            >
                                                {config.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </FilterSection>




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
                        <FilterSection
                            label="Clinical Category"
                            count={store.clinicalCategoryFilters.length}
                        >
                            <PillGroup
                                options={store.clinicalCategories.map((c) => ({
                                    id: c.clinicalCategoryId,
                                    label: c.name,
                                }))}
                                selected={store.clinicalCategoryFilters}
                                onToggle={(id) =>
                                    store.changeClinicalCategoryFilter(
                                        toggleItem(store.clinicalCategoryFilters, id)
                                    )
                                }
                            />
                        </FilterSection>
                        {/* ─── Appointment Type ─── */}
                        <FilterSection
                            label="Appointment Type"
                            count={store.apptTypeFilters.length}
                        >
                            <PillGroup
                                options={store.apptTypes.map((t) => ({
                                    id: t.apptTypeId,
                                    label: t.name,
                                }))}
                                selected={store.apptTypeFilters}
                                onToggle={(id) =>
                                    store.changeApptTypeFilter(
                                        toggleItem(store.apptTypeFilters, id)
                                    )
                                }
                            />
                        </FilterSection>
                        {/* ─── Medical Reports ─── */}
                        <FilterSection
                            label="Medical Reports"
                            count={store.medicalRecordsStatuses.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {(
                                    [
                                        MedicalRecordsStatus.NO,
                                        MedicalRecordsStatus.UPLOADED,
                                        MedicalRecordsStatus.PENDING,
                                    ] as MedicalRecordsStatus[]
                                ).map((status) => {
                                    const config = reportUploadStatusUIConfigs[status];
                                    const isSelected = store.medicalRecordsStatuses.includes(status);

                                    return (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() =>
                                                store.changeMedicalRecordsStatusFilter(
                                                    toggleItem(store.medicalRecordsStatuses, status)
                                                )
                                            }
                                            className="focus:outline-none"
                                        >
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center border text-xs font-medium px-3 py-1 rounded-full cursor-pointer select-none transition-all duration-150 whitespace-nowrap",
                                                    isSelected
                                                        ? cn(
                                                            config.badgeBgClassName,
                                                            config.badgeFgClassName,
                                                            "border-current ring-2 ring-current/30"
                                                        )
                                                        : "bg-transparent text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                                                )}
                                            >
                                                {config.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </FilterSection>


                    </div>
                </FilterDrawer>
            )}
        </Observer>
    );
}
