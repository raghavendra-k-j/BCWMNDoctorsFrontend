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
import { FilterSection } from "@/features/common/advance-filter/filter-section";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { TimeInput } from "@/ui/components/time-input/time-input";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors, loadPatients } from "@/features/common/appointment-filter/store";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";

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
                                    Object.values(ApptDerivedUserStatus) as ApptDerivedUserStatus[]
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
                                                        : "bg-surface text-secondary border-default"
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
                                    Object.values(ApptDerivedPaymentStatus) as ApptDerivedPaymentStatus[]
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
                                                        : "bg-surface text-secondary border-default"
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
                            showtime={
                                <CheckboxItem
                                    id="use-appt-time"
                                    label="Set time"
                                    checked={store.useApptTime}
                                    onCheckedChange={() => store.toggleUseApptTime()}
                                    className="scale-90"
                                />
                            }
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* From Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        From Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.startDateValue}
                                        onDateChange={(date) => {
                                            store.startDateValue = date;
                                            if (store.endDateValue == null && store.startDateValue != null) {
                                                // to end of the day
                                                store.endDateValue = new Date(store.startDateValue.getFullYear(), store.startDateValue.getMonth(), store.startDateValue.getDate(), 23, 59, 59);
                                            }

                                            // if (store.endDateValue && store.startDateValue) {
                                            //     store.changeDateFilter('apptDate', {
                                            //         dateRange: {
                                            //             startDate: store.startDateValue,
                                            //             endDate: store.endDateValue
                                            //         },
                                            //         sort: store.apptDateSort
                                            //     });
                                            // }

                                            // store.changeDateFilter('apptDate', {
                                            //     dateRange: {
                                            //         startDate: date as any,
                                            //         endDate: (store.apptDateRange?.endDate || date) as any
                                            //     },
                                            //     sort: store.apptDateSort
                                            // });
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

                            {store.useApptTime && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-secondary">
                                            From Time
                                        </Label>
                                        <TimeInput
                                            value={store.apptStartTime}
                                            onTimeChange={(time) => store.changeApptStartTime(time)}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-secondary">
                                            To Time
                                        </Label>
                                        <TimeInput
                                            value={store.apptEndTime}
                                            onTimeChange={(time) => store.changeApptEndTime(time)}
                                        />
                                    </div>
                                </div>
                            )}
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

                        {/* ─── Patient Filter ─── */}
                        <FilterSection
                            label="Patient"
                            count={store.patientIdFilters.length}
                        >
                            <PersonSelector<PatientListItem>
                                title="Select Patients"
                                placeholder="Search patients..."
                                loadOptions={loadPatients}
                                selectedIds={store.patientIdFilters}
                                onSelectionChange={(ids) => store.changePatientFilter(ids)}
                                getKey={(p) => p.patientId}
                                getLabel={(p) => p.name}
                            />
                        </FilterSection>

                        {/* ─── Doctor Filter ─── */}
                        <FilterSection
                            label="Doctor"
                            count={store.doctorIdFilters.length}
                        >
                            <PersonSelector<StaffListItem>
                                title="Select Doctors"
                                placeholder="Search doctors..."
                                loadOptions={loadDoctors}
                                selectedIds={store.doctorIdFilters}
                                onSelectionChange={(ids) => store.changeDoctorFilter(ids)}
                                getKey={(d) => d.staffId}
                                getLabel={(d) => `Dr. ${d.firstName} ${d.lastName || ""}`}
                            />
                        </FilterSection>


                        {/* ─── Clinical Category ─── */}
                        <FilterSection
                            label="Clinical Category"
                            count={store.clinicalCategoryFilters.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {store.clinicalCategories.map((category) => {
                                    const isSelected = store.clinicalCategoryFilters.includes(category.clinicalCategoryId);

                                    return (
                                        <button
                                            key={category.clinicalCategoryId}
                                            type="button"
                                            onClick={() =>
                                                store.changeClinicalCategoryFilter(
                                                    toggleItem(store.clinicalCategoryFilters, category.clinicalCategoryId)
                                                )
                                            }
                                            className="focus:outline-none"
                                        >
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center border text-xs font-medium px-3 py-1 rounded-full cursor-pointer select-none transition-all duration-150 whitespace-nowrap",
                                                    isSelected
                                                        ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/30"
                                                        : "bg-surface text-secondary border-default"
                                                )}
                                            >
                                                {category.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </FilterSection>
                        {/* ─── Appointment Type ─── */}
                        <FilterSection
                            label="Appointment Type"
                            count={store.apptTypeFilters.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {store.apptTypes.map((apptType) => {
                                    const isSelected = store.apptTypeFilters.includes(apptType.apptTypeId);

                                    return (
                                        <button
                                            key={apptType.apptTypeId}
                                            type="button"
                                            onClick={() =>
                                                store.changeApptTypeFilter(
                                                    toggleItem(store.apptTypeFilters, apptType.apptTypeId)
                                                )
                                            }
                                            className="focus:outline-none"
                                        >
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center border text-xs font-medium px-3 py-1 rounded-full cursor-pointer select-none transition-all duration-150 whitespace-nowrap",
                                                    isSelected
                                                        ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/30"
                                                        : "bg-surface text-secondary border-default"
                                                )}
                                            >
                                                {apptType.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </FilterSection>
                        {/* ─── Medical Reports ─── */}
                        <FilterSection
                            label="Medical Reports"
                            count={store.medicalRecordsStatuses.length}
                        >
                            <div className="flex flex-wrap gap-2">
                                {(
                                    Object.values(MedicalRecordsStatus) as MedicalRecordsStatus[]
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
                                                        : "bg-surface text-secondary border-default"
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
