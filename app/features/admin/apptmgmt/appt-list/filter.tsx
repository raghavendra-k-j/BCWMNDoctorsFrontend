import type { DateRange } from "@/core/types/date-range";
import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import { ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { validateDateFilterRange, validatePersonSelectorLength } from "@/domain/validation/date-filter-validations";
import { FilterDrawer } from "@/features/common/advance-filter/drawer";
import { FilterSection } from "@/features/common/advance-filter/filter-section";
import { toggleItem } from "@/features/common/advance-filter/pill-group";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors, loadPatients } from "@/features/common/appointment-filter/store";
import {
    apptPaymentStatusUIConfigs,
    apptStatusUIConfigs,
    reportUploadStatusUIConfigs,
} from "@/features/common/apptmgmt/components/status-ui-config";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { DateInput } from "@/ui/components/date-input/date-input";
import { Label } from "@/ui/components/label";
import { TimeInput } from "@/ui/components/time-input/time-input";
import { cn } from "@/ui/utils/cn";
import { AlertTriangle } from "lucide-react";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import React from "react";
import { useApptListStore } from "./store";
import { useSessionStore } from "@/features/session/context";


// ─── Main Component ──────────────────────────────────────────────────────────

export function ApptAdvancedFilterDrawer() {
    const store = useApptListStore();
    const sessionStore = useSessionStore();
    const [snapshot, setSnapshot] = React.useState<any>(null);

    const isDoctor = sessionStore.isAdminLoggedIn && sessionStore.adminUser.sessionRole.type.isDoctor;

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
                            count={(store.startDateValue || store.endDateValue) ? 1 : 0}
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
                            <div className="space-y-4">
                                <div className={cn(store.useApptTime ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-3")}>
                                    {/* Start Range */}
                                    <div className="space-y-1.5 font-sans">
                                        <Label className="text-xs font-medium text-secondary">
                                            Start Range
                                        </Label>
                                        <div className="flex gap-2">
                                            <DateInput
                                                className="flex-1"
                                                value={store.startDateValue}
                                                onDateChange={(date) => {
                                                    runInAction(() => {
                                                        store.startDateValue = date;
                                                        if (date) {
                                                            store.endDateValue = date;
                                                        }
                                                    });

                                                    let startDateTime = store.startDateValue ? new Date(store.startDateValue) : null;
                                                    let endDateTime = store.endDateValue ? new Date(store.endDateValue) : null;

                                                    if (startDateTime || endDateTime) {
                                                        // Apply time if enabled, otherwise default to start/end of day
                                                        if (startDateTime) {
                                                            if (store.useApptTime && store.apptStartTime) {
                                                                startDateTime.setHours(store.apptStartTime.hours, store.apptStartTime.minutes, 0, 0);
                                                            } else {
                                                                startDateTime.setHours(0, 0, 0, 0);
                                                            }
                                                        }

                                                        if (endDateTime) {
                                                            if (store.useApptTime && store.apptEndTime) {
                                                                endDateTime.setHours(store.apptEndTime.hours, store.apptEndTime.minutes, 0, 0);
                                                            } else {
                                                                endDateTime.setHours(23, 59, 59, 999);
                                                            }
                                                        }

                                                        // Swap if both present and start is after end
                                                        let dateRange: DateRange = { startDate: startDateTime, endDate: endDateTime };
                                                        if (startDateTime && endDateTime && startDateTime > endDateTime) {
                                                            dateRange = { startDate: endDateTime, endDate: startDateTime };
                                                        }

                                                        store.changeDateFilter('apptDate', {
                                                            dateRange,
                                                            sort: store.apptDateSort,
                                                        }, false);
                                                    } else {
                                                        // Both cleared
                                                        store.changeDateFilter('apptDate', {
                                                            dateRange: null,
                                                            sort: store.apptDateSort,
                                                        }, false);
                                                    }

                                                    runInAction(() => {
                                                        store.apptDateError = validateDateFilterRange(store.startDateValue, store.endDateValue);
                                                        store.syncDateFilterTabs();
                                                    });
                                                }}
                                                placeholder="dd-mm-yyyy"
                                            />
                                            {store.useApptTime && (
                                                <TimeInput
                                                    className="w-[124px] flex-shrink-0"
                                                    value={store.apptStartTime}
                                                    onTimeChange={(time) => store.changeApptStartTime(time, false)}
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {store.useApptTime && <div className="my-0.5" />}

                                    {/* End Range */}
                                    <div className="space-y-1.5 font-sans">
                                        <Label className="text-xs font-medium text-secondary">
                                            End Range
                                        </Label>
                                        <div className="flex gap-2">
                                            <DateInput
                                                className="flex-1"
                                                value={store.endDateValue}
                                                onDateChange={(date) => {
                                                    runInAction(() => {
                                                        store.endDateValue = date;
                                                    });

                                                    let startDateTime = store.startDateValue ? new Date(store.startDateValue) : null;
                                                    let endDateTime = store.endDateValue ? new Date(store.endDateValue) : null;

                                                    if (startDateTime || endDateTime) {
                                                        // Apply time if enabled, otherwise default to start/end of day
                                                        if (startDateTime) {
                                                            if (store.useApptTime && store.apptStartTime) {
                                                                startDateTime.setHours(store.apptStartTime.hours, store.apptStartTime.minutes, 0, 0);
                                                            } else {
                                                                startDateTime.setHours(0, 0, 0, 0);
                                                            }
                                                        }

                                                        if (endDateTime) {
                                                            if (store.useApptTime && store.apptEndTime) {
                                                                endDateTime.setHours(store.apptEndTime.hours, store.apptEndTime.minutes, 0, 0);
                                                            } else {
                                                                endDateTime.setHours(23, 59, 59, 999);
                                                            }
                                                        }

                                                        // Swap if both present and start is after end
                                                        let dateRange: DateRange = { startDate: startDateTime, endDate: endDateTime };
                                                        if (startDateTime && endDateTime && startDateTime > endDateTime) {
                                                            dateRange = { startDate: endDateTime, endDate: startDateTime };
                                                        }

                                                        store.changeDateFilter('apptDate', {
                                                            dateRange,
                                                            sort: store.apptDateSort,
                                                        }, false);
                                                    } else {
                                                        // Both cleared
                                                        store.changeDateFilter('apptDate', {
                                                            dateRange: null,
                                                            sort: store.apptDateSort,
                                                        }, false);
                                                    }

                                                    runInAction(() => {
                                                        store.apptDateError = validateDateFilterRange(store.startDateValue, store.endDateValue);
                                                        store.syncDateFilterTabs();
                                                    });
                                                }}
                                                placeholder="dd-mm-yyyy"
                                            />
                                            {store.useApptTime && (
                                                <TimeInput
                                                    className="w-[124px] flex-shrink-0"
                                                    value={store.apptEndTime}
                                                    onTimeChange={(time) => store.changeApptEndTime(time, false)}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {store.apptDateError && (
                                    <p className="text-xs text-destructive mt-1">{store.apptDateError}</p>
                                )}

                                {store.startDateValue && !store.endDateValue && (
                                    <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                        <p className="text-xs font-medium tracking-wider">
                                            All records where appointment date is on and after this date will be displayed
                                        </p>
                                    </div>
                                )}

                                {!store.startDateValue && store.endDateValue && (
                                    <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                        <p className="text-xs font-medium tracking-wider">
                                            All records where appointment date is on and before this date will be displayed
                                        </p>
                                    </div>
                                )}
                            </div>
                        </FilterSection>

                        {/* ─── Created Date Section ─── */}
                        <FilterSection
                            label="Created Date"
                        //count={(store.createdStartDateValue || store.createdEndDateValue) ? 1 : 0}
                        >
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* From Date */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-secondary">
                                            Start Range
                                        </Label>
                                        <DateInput
                                            className="w-full"
                                            value={store.createdStartDateValue}
                                            onDateChange={(date) => {
                                                runInAction(() => {
                                                    store.createdStartDateValue = date;
                                                    if (date) {
                                                        store.createdEndDateValue = date;
                                                    }
                                                });

                                                let startDateTime = store.createdStartDateValue ? new Date(store.createdStartDateValue) : null;
                                                let endDateTime = store.createdEndDateValue ? new Date(store.createdEndDateValue) : null;

                                                if (startDateTime || endDateTime) {
                                                    // Default to start/end of day
                                                    if (startDateTime) startDateTime.setHours(0, 0, 0, 0);
                                                    if (endDateTime) endDateTime.setHours(23, 59, 59, 999);

                                                    // Swap if both present and start is after end
                                                    let dateRange: DateRange = { startDate: startDateTime, endDate: endDateTime };
                                                    if (startDateTime && endDateTime && startDateTime > endDateTime) {
                                                        dateRange = { startDate: endDateTime, endDate: startDateTime };
                                                    }

                                                    store.changeDateFilter('created', {
                                                        dateRange,
                                                        sort: store.createdDateSort,
                                                    }, false);
                                                } else {
                                                    // Both cleared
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
                                    </div>

                                    {/* To Date */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-secondary">
                                            End Range
                                        </Label>
                                        <DateInput
                                            className="w-full"
                                            value={store.createdEndDateValue}
                                            onDateChange={(date) => {
                                                runInAction(() => {
                                                    store.createdEndDateValue = date;
                                                });

                                                let startDateTime = store.createdStartDateValue ? new Date(store.createdStartDateValue) : null;
                                                let endDateTime = store.createdEndDateValue ? new Date(store.createdEndDateValue) : null;

                                                if (startDateTime || endDateTime) {
                                                    // Default to start/end of day
                                                    if (startDateTime) startDateTime.setHours(0, 0, 0, 0);
                                                    if (endDateTime) endDateTime.setHours(23, 59, 59, 999);

                                                    // Swap if both present and start is after end
                                                    let dateRange: DateRange = { startDate: startDateTime, endDate: endDateTime };
                                                    if (startDateTime && endDateTime && startDateTime > endDateTime) {
                                                        dateRange = { startDate: endDateTime, endDate: startDateTime };
                                                    }

                                                    store.changeDateFilter('created', {
                                                        dateRange,
                                                        sort: store.createdDateSort,
                                                    }, false);
                                                } else {
                                                    // Both cleared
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
                                    </div>
                                </div>

                                {store.createdDateError && (
                                    <p className="text-xs text-destructive mt-1">{store.createdDateError}</p>
                                )}

                                {store.createdStartDateValue && !store.createdEndDateValue && (
                                    <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                        <p className="text-xs font-medium tracking-wider">
                                            All records where created date is on and after this date will be displayed
                                        </p>
                                    </div>
                                )}

                                {!store.createdStartDateValue && store.createdEndDateValue && (
                                    <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                        <p className="text-xs font-medium tracking-wider">
                                            All records where created date is on and before this date will be displayed
                                        </p>
                                    </div>
                                )}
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
                                labelCache={store.labelCache}
                                onLabelsLoaded={(labels) => store.updateLabels(labels)}
                                displayMode="list"
                                onSelectionChange={(ids) => {
                                    runInAction(() => {
                                        store.patientFilterError = validatePersonSelectorLength(ids, PERSON_SELECTOR_MAX_LENGTH);
                                    });
                                    if (!store.patientFilterError) {
                                        store.changePatientFilter(ids, false);
                                    }
                                }}
                                getKey={(p) => p.patientId}
                                //getLabel={(p) => `${p.name}`}
                                getLabel={(p) => `${p.name} (${p.patientId})`}
                                pagination={{
                                    currentPage: store.patientPageNumber,
                                    pageSize: store.patientPageSize,
                                    totalItems: store.patientTotalItems,
                                    onPageChange: (page) => store.changePatientPageNumber(page),
                                    onPageSizeChange: (size) => store.changePatientPageSize(size),
                                }}
                            />
                            {store.patientFilterError && (
                                <p className="text-xs text-destructive mt-1">{store.patientFilterError}</p>
                            )}
                        </FilterSection>

                        {/* ─── Doctor Filter ─── */}
                        {!isDoctor && (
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
                                    labelCache={store.labelCache}
                                    onLabelsLoaded={(labels) => store.updateLabels(labels)}
                                    displayMode="list"
                                    onSelectionChange={(ids) => {
                                        runInAction(() => {
                                            store.doctorFilterError = validatePersonSelectorLength(ids, PERSON_SELECTOR_MAX_LENGTH);
                                        });
                                        if (!store.doctorFilterError) {
                                            store.changeDoctorFilter(ids, false);
                                        }
                                    }}
                                    getKey={(d) => d.staffId}
                                    //getLabel={(d) => `Dr. ${d.firstName} ${d.lastName || ""}`}
                                    getLabel={(d) => `Dr. ${d.firstName} ${d.lastName || ""} (${d.staffId})`}
                                    pagination={{
                                        currentPage: store.doctorPageNumber,
                                        pageSize: store.doctorPageSize,
                                        totalItems: store.doctorTotalItems,
                                        onPageChange: (page) => store.changeDoctorPageNumber(page),
                                        onPageSizeChange: (size) => store.changeDoctorPageSize(size),
                                    }}
                                />
                                {store.doctorFilterError && (
                                    <p className="text-xs text-destructive mt-1">{store.doctorFilterError}</p>
                                )}
                            </FilterSection>
                        )}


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
                                                        ? "bg-background text-primary-foreground border-primary ring-2 ring-primary/30"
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
                                                        ? "bg-background text-primary-foreground border-primary ring-2 ring-primary/30"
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


                    </div>
                </FilterDrawer>
            )}
        </Observer>
    );
}
