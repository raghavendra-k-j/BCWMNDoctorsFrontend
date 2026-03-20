import type { DateRange } from "@/core/types/date-range";
import { formatFullName } from "@/core/utils/name";
import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import { ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { validateDateFilterRange } from "@/domain/validation/date-filter-validations";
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
import { apptMgmtNamespace } from "@/i18n/namespaces";


// ─── Main Component ──────────────────────────────────────────────────────────

export function ApptAdvancedFilterDrawer() {
    const store = useApptListStore();
    const { t } = store;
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
                    title={t("filters.advancedTitle", { ns: apptMgmtNamespace })}
                    onReset={() => store.clearAllFilters(false)}
                    resetLabel={t("filters.resetAll", { ns: apptMgmtNamespace })}
                    onApply={async () => {
                        const success = await store.loadAppts();
                        if (success) {
                            store.setAdvancedFilterDrawerOpen(false);
                        }
                    }}
                    applyLabel={t("filters.apply", { ns: apptMgmtNamespace })}
                >
                    <div>
                        {/* ─── Appointment Status ─── */}
                        <FilterSection
                            label={t("filters.appointmentStatus", { ns: apptMgmtNamespace })}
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
                                                            "ring-1",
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
                            label={t("filters.paymentStatus", { ns: apptMgmtNamespace })}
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
                                                            "ring-1",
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
                            label={t("filters.appointmentDate", { ns: apptMgmtNamespace })}
                            count={(store.startDateValue || store.endDateValue) ? 1 : 0}
                            showtime={
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => store.setColumnDateToToday('apptDate', false)}
                                        className="text-xs text-primary hover:underline font-medium"
                                    >
                                        Today
                                    </button>
                                    <CheckboxItem
                                        id="use-appt-time"
                                        label={t("filters.setTime", { ns: apptMgmtNamespace })}
                                        checked={store.useApptTime}
                                        onCheckedChange={() => store.toggleUseApptTime(false)}
                                        className="scale-90"
                                    />
                                </div>
                            }
                        >
                            <div className="space-y-4">
                                <div className={cn(store.useApptTime ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-3")}>
                                    {/* Start Range */}
                                    <div className="space-y-1.5 font-sans">
                                        <Label className="text-xs font-medium text-secondary">
                                            {t("filters.startRange", { ns: apptMgmtNamespace })}
                                        </Label>
                                        <div className="flex gap-2">
                                            <DateInput
                                                className="flex-1"
                                                value={store.startDateValue}
                                                onDateChange={(date) => {
                                                    runInAction(() => {
                                                        store.startDateValue = date;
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
                                                placeholder={t("filters.dateFormatPlaceholder", { ns: apptMgmtNamespace })}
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
                                            {t("filters.endRange", { ns: apptMgmtNamespace })}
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
                                                placeholder={t("filters.dateFormatPlaceholder", { ns: apptMgmtNamespace })}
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
                                            {t("filters.appointmentDateAfterWarning", { ns: apptMgmtNamespace })}
                                        </p>
                                    </div>
                                )}

                                {!store.startDateValue && store.endDateValue && (
                                    <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                        <p className="text-xs font-medium tracking-wider">
                                            {t("filters.appointmentDateBeforeWarning", { ns: apptMgmtNamespace })}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </FilterSection>

                        {/* ─── Created Date Section ─── */}
                        <FilterSection
                            label={t("filters.createdDate", { ns: apptMgmtNamespace })}
                            count={(store.createdStartDateValue || store.createdEndDateValue) ? 1 : 0}
                            showtime={
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => store.setColumnDateToToday('created', false)}
                                        className="text-xs text-primary hover:underline font-medium"
                                    >
                                        Today
                                    </button>
                                    <CheckboxItem
                                        id="use-created-time"
                                        label={t("filters.setTime", { ns: apptMgmtNamespace })}
                                        checked={store.useCreatedTime}
                                        onCheckedChange={() => store.toggleUseCreatedTime(false)}
                                        className="scale-90"
                                    />
                                </div>
                            }
                        >
                            <div className={cn(store.useCreatedTime ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-3")}>
                                {/* From Date */}
                                <div className="space-y-1.5 font-sans">
                                    <Label className="text-xs font-medium text-secondary">
                                        {t("filters.startRange", { ns: apptMgmtNamespace })}
                                    </Label>
                                    <div className="flex gap-2">
                                        <DateInput
                                            className="flex-1"
                                            value={store.createdStartDateValue}
                                            onDateChange={(date) => {
                                                runInAction(() => {
                                                    store.createdStartDateValue = date;
                                                });

                                                let startDateTime = store.createdStartDateValue ? new Date(store.createdStartDateValue) : null;
                                                let endDateTime = store.createdEndDateValue ? new Date(store.createdEndDateValue) : null;

                                                if (startDateTime || endDateTime) {
                                                    // Apply time if enabled, otherwise default to start/end of day
                                                    if (startDateTime) {
                                                        if (store.useCreatedTime && store.createdStartTime) {
                                                            startDateTime.setHours(store.createdStartTime.hours, store.createdStartTime.minutes, 0, 0);
                                                        } else {
                                                            startDateTime.setHours(0, 0, 0, 0);
                                                        }
                                                    }

                                                    if (endDateTime) {
                                                        if (store.useCreatedTime && store.createdEndTime) {
                                                            endDateTime.setHours(store.createdEndTime.hours, store.createdEndTime.minutes, 0, 0);
                                                        } else {
                                                            endDateTime.setHours(23, 59, 59, 999);
                                                        }
                                                    }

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
                                            placeholder={t("filters.dateFormatPlaceholder", { ns: apptMgmtNamespace })}
                                        />
                                        {store.useCreatedTime && (
                                            <TimeInput
                                                className="w-[124px] flex-shrink-0"
                                                value={store.createdStartTime}
                                                onTimeChange={(time) => store.changeCreatedStartTime(time, false)}
                                            />
                                        )}
                                    </div>
                                </div>

                                {store.useCreatedTime && <div className="my-0.5" />}

                                {/* To Date */}
                                <div className="space-y-1.5 font-sans">
                                    <Label className="text-xs font-medium text-secondary">
                                        {t("filters.endRange", { ns: apptMgmtNamespace })}
                                    </Label>
                                    <div className="flex gap-2">
                                        <DateInput
                                            className="flex-1"
                                            value={store.createdEndDateValue}
                                            onDateChange={(date) => {
                                                runInAction(() => {
                                                    store.createdEndDateValue = date;
                                                });

                                                let startDateTime = store.createdStartDateValue ? new Date(store.createdStartDateValue) : null;
                                                let endDateTime = store.createdEndDateValue ? new Date(store.createdEndDateValue) : null;

                                                if (startDateTime || endDateTime) {
                                                    // Apply time if enabled, otherwise default to start/end of day
                                                    if (startDateTime) {
                                                        if (store.useCreatedTime && store.createdStartTime) {
                                                            startDateTime.setHours(store.createdStartTime.hours, store.createdStartTime.minutes, 0, 0);
                                                        } else {
                                                            startDateTime.setHours(0, 0, 0, 0);
                                                        }
                                                    }

                                                    if (endDateTime) {
                                                        if (store.useCreatedTime && store.createdEndTime) {
                                                            endDateTime.setHours(store.createdEndTime.hours, store.createdEndTime.minutes, 0, 0);
                                                        } else {
                                                            endDateTime.setHours(23, 59, 59, 999);
                                                        }
                                                    }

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
                                            placeholder={t("filters.dateFormatPlaceholder", { ns: apptMgmtNamespace })}
                                        />
                                        {store.useCreatedTime && (
                                            <TimeInput
                                                className="w-[124px] flex-shrink-0"
                                                value={store.createdEndTime}
                                                onTimeChange={(time) => store.changeCreatedEndTime(time, false)}
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {store.createdDateError && (
                                <p className="text-xs text-destructive mt-1">{store.createdDateError}</p>
                            )}

                            {store.createdStartDateValue && !store.createdEndDateValue && (
                                <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    <p className="text-xs font-medium tracking-wider">
                                        {t("filters.createdDateAfterWarning", { ns: apptMgmtNamespace })}
                                    </p>
                                </div>
                            )}

                            {!store.createdStartDateValue && store.createdEndDateValue && (
                                <div className="flex items-center gap-1.5 mt-1 text-amber-600">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    <p className="text-xs font-medium tracking-wider">
                                        {t("filters.createdDateBeforeWarning", { ns: apptMgmtNamespace })}
                                    </p>
                                </div>
                            )}
                        </FilterSection>

                        {/* ─── Patient Filter ─── */}
                        <FilterSection
                            label={t("filters.patientSearch", { ns: apptMgmtNamespace })}
                            count={store.patientIdFilters.length}
                        >
                            <PersonSelector<PatientListItem>
                                title={t("filters.selectPatients", { ns: apptMgmtNamespace })}
                                placeholder={t("filters.searchPatientsPlaceholder", { ns: apptMgmtNamespace })}
                                loadOptions={React.useCallback((query) => loadPatients(store.patientPageNumber, store.patientPageSize, query).then(res => {
                                    runInAction(() => {
                                        store.patientTotalItems = res.totalElements;
                                    });
                                    return res.content;
                                }), [store, store.patientPageNumber, store.patientPageSize])}
                                selectedIds={store.patientIdFilters}
                                labelCache={store.labelCache}
                                onLabelsLoaded={(labels) => store.updateLabels(labels)}
                                displayMode="list"
                                onSelectionChange={(ids) => {
                                    store.changePatientFilter(ids, false);
                                }}
                                maxSelection={PERSON_SELECTOR_MAX_LENGTH}
                                getKey={(p) => p.patientId}
                                getLabel={(p) => `${p.name} - ${p.phone}`}
                                initialMessage={t("filters.personSelectorInitialMessage", { ns: apptMgmtNamespace })}
                                pagination={{
                                    currentPage: store.patientPageNumber,
                                    pageSize: store.patientPageSize,
                                    totalItems: store.patientTotalItems,
                                    onPageChange: (page) => store.changePatientPageNumber(page),
                                    onPageSizeChange: (size) => store.changePatientPageSize(size),
                                }}
                            />
                        </FilterSection>

                        {/* ─── Doctor Filter ─── */}
                        {!isDoctor && (
                            <FilterSection
                                label={t("filters.doctorSearch", { ns: apptMgmtNamespace })}
                                count={store.doctorIdFilters.length}
                            >
                                <PersonSelector<StaffListItem>
                                    title={t("filters.selectDoctors", { ns: apptMgmtNamespace })}
                                    placeholder={t("filters.searchDoctorsPlaceholder", { ns: apptMgmtNamespace })}
                                    loadOptions={React.useCallback((query) => loadDoctors(store.doctorPageNumber, store.doctorPageSize, query).then(res => {
                                        runInAction(() => {
                                            store.doctorTotalItems = res.totalElements;
                                        });
                                        return res.content;
                                    }), [store, store.doctorPageNumber, store.doctorPageSize])}
                                    selectedIds={store.doctorIdFilters}
                                    labelCache={store.labelCache}
                                    onLabelsLoaded={(labels) => store.updateLabels(labels)}
                                    displayMode="list"
                                    onSelectionChange={(ids) => {
                                        store.changeDoctorFilter(ids, false);
                                    }}
                                    maxSelection={PERSON_SELECTOR_MAX_LENGTH}
                                    getKey={(d) => d.staffId}
                                    getLabel={(d) => formatFullName(d.firstName, d.lastName, d.salutation) + " "+"-"+" " + d.phone }
                                    initialMessage={t("filters.personSelectorInitialMessage", { ns: apptMgmtNamespace })}
                                    pagination={{
                                        currentPage: store.doctorPageNumber,
                                        pageSize: store.doctorPageSize,
                                        totalItems: store.doctorTotalItems,
                                        onPageChange: (page) => store.changeDoctorPageNumber(page),
                                        onPageSizeChange: (size) => store.changeDoctorPageSize(size),
                                    }}
                                />
                            </FilterSection>
                        )}


                        {/* ─── Clinical Category ─── */}
                        <FilterSection
                            label={t("filters.clinicalCategory", { ns: apptMgmtNamespace })}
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
                                                        ? "bg-background text-primary border-primary ring-1 ring-primary/30"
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
                            label={t("filters.appointmentType", { ns: apptMgmtNamespace })}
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
                                                        ? "bg-background text-primary border-primary ring-1 ring-primary/30"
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
                            label={t("filters.medicalReports", { ns: apptMgmtNamespace })}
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
                                                            "ring-1",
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
