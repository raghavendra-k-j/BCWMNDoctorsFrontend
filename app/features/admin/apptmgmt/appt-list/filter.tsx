import { FilterDrawer } from "@/features/common/advance-filter/drawer";
import { PillGroup, toggleItem } from "@/features/common/advance-filter/pill-group";
import { Observer } from "mobx-react-lite";
import { useApptListStore } from "./store";
import { DateInput } from "@/ui/components/date-input/date-input";
import { Label } from "@/ui/components/label";
import React from "react";
import { ApptDerivedPaymentStatus, ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import {
    apptStatusUIConfigs,
    apptPaymentStatusUIConfigs,
    reportUploadStatusUIConfigs,
} from "@/features/common/apptmgmt/components/status-ui-config";
import { cn } from "@/ui/utils/cn";
import { runInAction } from "mobx";
import { FilterSection } from "@/features/common/advance-filter/filter-section";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { TimeInput } from "@/ui/components/time-input/time-input";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors, loadPatients } from "@/features/common/appointment-filter/store";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import { validateDateFilterRange, validatePersonSelectorLength } from "@/domain/validation/date-filter-validations";

// ─── Main Component ──────────────────────────────────────────────────────────

export function ApptAdvancedFilterDrawer() {
    const store = useApptListStore();
    const [snapshot, setSnapshot] = React.useState<any>(null);

    React.useEffect(() => {
        if (store.advancedFilterDrawerOpen) {
            setSnapshot({
                apptUserStatusFilters: [...store.apptUserStatusFilters],
                apptDerivedPaymentStatuses: [...store.apptDerivedPaymentStatuses],
                startDateValue: store.startDateValue,
                endDateValue: store.endDateValue,
                apptStartTime: store.apptStartTime ? { ...store.apptStartTime } : null,
                apptEndTime: store.apptEndTime ? { ...store.apptEndTime } : null,
                useApptTime: store.useApptTime,
                createdStartDateValue: store.createdStartDateValue,
                createdEndDateValue: store.createdEndDateValue,
                apptDateRange: store.apptDateRange ? { ...store.apptDateRange } : null,
                createdDateRange: store.createdDateRange ? { ...store.createdDateRange } : null,
                patientIdFilters: [...store.patientIdFilters],
                doctorIdFilters: [...store.doctorIdFilters],
                clinicalCategoryFilters: [...store.clinicalCategoryFilters],
                apptTypeFilters: [...store.apptTypeFilters],
                medicalRecordsStatuses: [...store.medicalRecordsStatuses],
                apptDateError: store.apptDateError,
                apptTimeError: store.apptTimeError,
                createdDateError: store.createdDateError,
                doctorFilterError: store.doctorFilterError,
                patientFilterError: store.patientFilterError,
            });
        } else {
            setSnapshot(null);
        }
    }, [store.advancedFilterDrawerOpen]);

    return (
        <Observer>
            {() => (
                <FilterDrawer
                    isOpen={store.advancedFilterDrawerOpen}
                    onClose={() => {
                        if (snapshot) {
                            runInAction(() => {
                                Object.assign(store, snapshot);
                            });
                        }
                        store.setAdvancedFilterDrawerOpen(false);
                    }}
                    title="Advanced Filters"
                    onReset={() => store.clearAllFilters(false)}
                    resetLabel="Reset All"
                    onApply={async () => {
                        const success = await store.loadAppts();
                        if (success) {
                            store.setAdvancedFilterDrawerOpen(false);
                        }
                    }}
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
                                                    toggleItem(store.apptUserStatusFilters, userStatus),
                                                    false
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
                                    Object.values(ApptPaymentDerivedUserStatus) as ApptPaymentDerivedUserStatus[]
                                ).map((status) => {
                                    const config = apptPaymentStatusUIConfigs[status];
                                    const isSelected = store.apptDerivedPaymentStatuses.includes(status);

                                    return (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() =>
                                                store.changePaymentStatusFilter(
                                                    toggleItem(store.apptDerivedPaymentStatuses, status),
                                                    false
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
                                    onCheckedChange={() => store.toggleUseApptTime(false)}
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
                                            runInAction(() => {
                                                store.startDateValue = date;

                                                // Auto-fill end date to end-of-day when it's not yet set
                                                if (store.endDateValue == null && store.startDateValue != null) {
                                                    store.endDateValue = new Date(
                                                        store.startDateValue.getFullYear(),
                                                        store.startDateValue.getMonth(),
                                                        store.startDateValue.getDate(),
                                                        23, 59, 59, 999
                                                    );
                                                }
                                            });

                                            if (store.startDateValue && store.endDateValue) {
                                                let startDateTime = new Date(store.startDateValue);
                                                let endDateTime = new Date(store.endDateValue);

                                                // Apply time if enabled, otherwise default to start/end of day
                                                if (store.useApptTime && store.apptStartTime) {
                                                    startDateTime.setHours(store.apptStartTime.hours, store.apptStartTime.minutes, 0, 0);
                                                } else {
                                                    startDateTime.setHours(0, 0, 0, 0);
                                                }

                                                if (store.useApptTime && store.apptEndTime) {
                                                    endDateTime.setHours(store.apptEndTime.hours, store.apptEndTime.minutes, 0, 0);
                                                } else {
                                                    endDateTime.setHours(23, 59, 59, 999);
                                                }

                                                // Swap if start is after end
                                                const dateRange = startDateTime > endDateTime
                                                    ? { startDate: endDateTime, endDate: startDateTime }
                                                    : { startDate: startDateTime, endDate: endDateTime };

                                                store.changeDateFilter('apptDate', {
                                                    dateRange,
                                                    sort: store.apptDateSort,
                                                }, false);
                                            }

                                            runInAction(() => {
                                                store.apptDateError = validateDateFilterRange(store.startDateValue, store.endDateValue);
                                            });
                                        }}
                                        placeholder="Pick start date"
                                    />
                                    {store.apptDateError && (
                                        <p className="text-[11px] text-destructive mt-1">{store.apptDateError}</p>
                                    )}
                                </div>

                                {/* To Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        To Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.endDateValue}
                                        onDateChange={(date) => {
                                            runInAction(() => {
                                                store.endDateValue = date;
                                            });

                                            if (store.startDateValue && store.endDateValue) {
                                                let startDateTime = new Date(store.startDateValue);
                                                let endDateTime = new Date(store.endDateValue);

                                                // Apply time if enabled, otherwise default to start/end of day
                                                if (store.useApptTime && store.apptStartTime) {
                                                    startDateTime.setHours(store.apptStartTime.hours, store.apptStartTime.minutes, 0, 0);
                                                } else {
                                                    startDateTime.setHours(0, 0, 0, 0);
                                                }

                                                if (store.useApptTime && store.apptEndTime) {
                                                    endDateTime.setHours(store.apptEndTime.hours, store.apptEndTime.minutes, 0, 0);
                                                } else {
                                                    endDateTime.setHours(23, 59, 59, 999);
                                                }

                                                // Swap if start is after end
                                                const dateRange = startDateTime > endDateTime
                                                    ? { startDate: endDateTime, endDate: startDateTime }
                                                    : { startDate: startDateTime, endDate: endDateTime };

                                                store.changeDateFilter('apptDate', {
                                                    dateRange,
                                                    sort: store.apptDateSort,
                                                }, false);
                                            } else if (!store.endDateValue) {
                                                // Cleared end date — clear the filter
                                                store.changeDateFilter('apptDate', {
                                                    dateRange: null,
                                                    sort: store.apptDateSort,
                                                }, false);
                                            }

                                            runInAction(() => {
                                                store.apptDateError = validateDateFilterRange(store.startDateValue, store.endDateValue);
                                            });
                                        }}
                                        placeholder="Pick end date"
                                    />
                                    {/* {store.apptDateError && (
                                        <p className="text-[11px] text-destructive mt-1">{store.apptDateError}</p>
                                    )} */}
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
                                            onTimeChange={(time) => store.changeApptStartTime(time, false)}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-secondary">
                                            To Time
                                        </Label>
                                        <TimeInput
                                            value={store.apptEndTime}
                                            onTimeChange={(time) => store.changeApptEndTime(time, false)}
                                        />
                                    </div>
                                </div>
                            )}
                            {store.useApptTime && store.apptTimeError && (
                                <p className="text-[11px] text-destructive">{store.apptTimeError}</p>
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
                                        value={store.createdStartDateValue}
                                        onDateChange={(date) => {
                                            runInAction(() => {
                                                store.createdStartDateValue = date;

                                                // Auto-fill end date to end-of-day when it's not yet set
                                                if (store.createdEndDateValue == null && store.createdStartDateValue != null) {
                                                    store.createdEndDateValue = new Date(
                                                        store.createdStartDateValue.getFullYear(),
                                                        store.createdStartDateValue.getMonth(),
                                                        store.createdStartDateValue.getDate(),
                                                        23, 59, 59, 999
                                                    );
                                                }
                                            });

                                            if (store.createdStartDateValue && store.createdEndDateValue) {
                                                let startDateTime = new Date(store.createdStartDateValue);
                                                let endDateTime = new Date(store.createdEndDateValue);

                                                // Default to start/end of day for created date (no time input for this field)
                                                startDateTime.setHours(0, 0, 0, 0);
                                                endDateTime.setHours(23, 59, 59, 999);

                                                // Swap if start is after end
                                                const dateRange = startDateTime > endDateTime
                                                    ? { startDate: endDateTime, endDate: startDateTime }
                                                    : { startDate: startDateTime, endDate: endDateTime };

                                                store.changeDateFilter('created', {
                                                    dateRange,
                                                    sort: store.createdDateSort,
                                                }, false);
                                            } else if (!store.createdStartDateValue) {
                                                // Cleared start date — clear the filter
                                                store.createdEndDateValue = null;
                                                store.changeDateFilter('created', {
                                                    dateRange: null,
                                                    sort: store.createdDateSort,
                                                }, false);
                                            }

                                            runInAction(() => {
                                                store.createdDateError = validateDateFilterRange(store.createdStartDateValue, store.createdEndDateValue);
                                            });
                                        }}
                                        placeholder="Pick start date"
                                    />
                                    {store.createdDateError && (
                                        <p className="text-[11px] text-destructive mt-1">{store.createdDateError}</p>
                                    )}
                                </div>

                                {/* To Date */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs text-secondary">
                                        To Date
                                    </Label>
                                    <DateInput
                                        className="w-full"
                                        value={store.createdEndDateValue}
                                        onDateChange={(date) => {
                                            runInAction(() => {
                                                store.createdEndDateValue = date;
                                            });

                                            if (store.createdStartDateValue && store.createdEndDateValue) {
                                                let startDateTime = new Date(store.createdStartDateValue);
                                                let endDateTime = new Date(store.createdEndDateValue);

                                                // Default to start/end of day
                                                startDateTime.setHours(0, 0, 0, 0);
                                                endDateTime.setHours(23, 59, 59, 999);

                                                // Swap if start is after end
                                                const dateRange = startDateTime > endDateTime
                                                    ? { startDate: endDateTime, endDate: startDateTime }
                                                    : { startDate: startDateTime, endDate: endDateTime };

                                                store.changeDateFilter('created', {
                                                    dateRange,
                                                    sort: store.createdDateSort,
                                                }, false);
                                            } else if (!store.createdEndDateValue) {
                                                // Cleared end date — clear the filter
                                                store.changeDateFilter('created', {
                                                    dateRange: null,
                                                    sort: store.createdDateSort,
                                                }, false);
                                            }

                                            runInAction(() => {
                                                store.createdDateError = validateDateFilterRange(store.createdStartDateValue, store.createdEndDateValue);
                                            });
                                        }}
                                        placeholder="Pick end date"
                                    />
                                    {/* {store.createdDateError && (
                                        <p className="text-[11px] text-destructive mt-1">{store.createdDateError}</p>
                                    )} */}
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
                                loadOptions={(query) => loadPatients(store.patientPageNumber, store.patientPageSize, query).then(res => {
                                    store.setPatientTotalItems(res.totalElements);
                                    return res.content;
                                })}
                                selectedIds={store.patientIdFilters}
                                onSelectionChange={(ids) => {
                                    runInAction(() => {
                                        store.patientFilterError = validatePersonSelectorLength(ids, PERSON_SELECTOR_MAX_LENGTH);
                                    });
                                    if (!store.patientFilterError) {
                                        store.changePatientFilter(ids, false);
                                    }
                                }}
                                getKey={(p) => p.patientId}
                                getLabel={(p) => p.name}
                                pagination={{
                                    currentPage: store.patientPageNumber,
                                    pageSize: store.patientPageSize,
                                    totalItems: store.patientTotalItems,
                                    onPageChange: (page) => store.changePatientPageNumber(page),
                                    onPageSizeChange: (size) => store.changePatientPageSize(size),
                                }}
                            />
                            {store.patientFilterError && (
                                <p className="text-[11px] text-destructive mt-1">{store.patientFilterError}</p>
                            )}
                        </FilterSection>

                        {/* ─── Doctor Filter ─── */}
                        <FilterSection
                            label="Doctor"
                            count={store.doctorIdFilters.length}
                        >
                            <PersonSelector<StaffListItem>
                                title="Select Doctors"
                                placeholder="Search doctors..."
                                loadOptions={(query) => loadDoctors(store.doctorPageNumber, store.doctorPageSize, query).then(res => {
                                    store.setDoctorTotalItems(res.totalElements);
                                    return res.content;
                                })}
                                selectedIds={store.doctorIdFilters}
                                onSelectionChange={(ids) => {
                                    runInAction(() => {
                                        store.doctorFilterError = validatePersonSelectorLength(ids, PERSON_SELECTOR_MAX_LENGTH);
                                    });
                                    if (!store.doctorFilterError) {
                                        store.changeDoctorFilter(ids, false);
                                    }
                                }}
                                getKey={(d) => d.staffId}
                                getLabel={(d) => `Dr. ${d.firstName} ${d.lastName || ""}`}
                                pagination={{
                                    currentPage: store.doctorPageNumber,
                                    pageSize: store.doctorPageSize,
                                    totalItems: store.doctorTotalItems,
                                    onPageChange: (page) => store.changeDoctorPageNumber(page),
                                    onPageSizeChange: (size) => store.changeDoctorPageSize(size),
                                }}
                            />
                            {store.doctorFilterError && (
                                <p className="text-[11px] text-destructive mt-1">{store.doctorFilterError}</p>
                            )}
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
                                                    toggleItem(store.clinicalCategoryFilters, category.clinicalCategoryId),
                                                    false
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
                                                    toggleItem(store.apptTypeFilters, apptType.apptTypeId),
                                                    false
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
                                                    toggleItem(store.medicalRecordsStatuses, status),
                                                    false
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
