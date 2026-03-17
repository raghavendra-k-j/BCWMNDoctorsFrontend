import type { TimeValue } from "@/core/utils/date-input-format";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { toast } from "sonner";
import { ApptDerivedPaymentStatus, ApptDerivedStatus, ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { ApptPatientListTabStatus, type ApptListPagedRes, type ApptStatusCounts, type QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { queryApptList } from "@/domain/appt/services/apptmgmt-service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { DateRangeSortValue } from "@/features/shared/components/datatable";
import { PatientUploadReportsRoute, patientAppointmentDetailsRoute } from "@/features/shared/routes/patient-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { debounce } from '@/features/shared/utils/debounce';
import { DataState } from "@/ui/utils/data-state";
import type { DateRange } from "@/core/types/date-range";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import { validateDateFilterRange } from "@/domain/validation/date-filter-validations";
import { DateFilterType } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";

//#region Context, Hooks and Types
export const ApptListContext = createContext<ApptListStore | null>(null);

export function useApptListStore() {
    const context = useContext(ApptListContext);
    if (!context) {
        throw new Error("useApptListStore must be used within an ApptListContext.Provider");
    }
    return context;
}

export type ApptListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    patientId: string;
};
//#endregion

//#region Store
export class ApptListStore {
    // Dependencies
    readonly t: TFunction;
    readonly navigate: NavigateFunction;
    readonly patientId: string;

    // State: Search & Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State: Sorting
    doctorNameSort: SortDirection | null = null;
    apptDateSort: SortDirection | null = null;
    createdDateSort: SortDirection | null = null;

    // State: Filters
    startDateValue: Date | null = null;
    endDateValue: Date | null = null;
    createdStartDateValue: Date | null = null;
    createdEndDateValue: Date | null = null;
    apptDateRange: DateRange | null = null;
    createdDateRange: DateRange | null = null;
    apptUserStatusFilters: ApptDerivedUserStatus[] = [];
    apptDerivedPaymentStatuses: ApptPaymentDerivedUserStatus[] = [];
    medicalRecordsStatuses: MedicalRecordsStatus[] = [];
    clinicalCategoryFilters: string[] = [];
    apptTypeFilters: string[] = [];
    doctorIdFilters: string[] = [];
    doctorPageNumber: number = DEFAULT_PAGE_NUMBER;
    doctorPageSize: number = 10;
    doctorTotalItems: number = 0;

    useApptTime: boolean = false;
    apptStartTime: TimeValue | null = null;
    apptEndTime: TimeValue | null = null;

    useCreatedTime: boolean = false;
    createdStartTime: TimeValue | null = null;
    createdEndTime: TimeValue | null = null;
    labelCache: Record<string, string> = {};

    // Error States
    apptDateError: string | null = null;
    createdDateError: string | null = null;

    // State: Master Data
    apptTypes: ApptType[] = [];
    clinicalCategories: ClinicalCategory[] = [];
    masterDataState: DataState<void> = DataState.init();

    // State: Data
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();

    // State: Dialogs
    advancedFilterDrawerOpen: boolean = false;

    // State: Tabs
    activeTabStatus: ApptPatientListTabStatus = ApptPatientListTabStatus.ALL;
    selectedDateFilter: DateFilterType | null = null;

    private debounceLoadAppts: () => void;

    constructor({ t, navigate, patientId }: ApptListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.patientId = patientId;

        makeObservable(this, {
            // Search & Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,

            // Sorting
            doctorNameSort: observable,
            apptDateSort: observable,
            createdDateSort: observable,
            clearAllSorts: action,
            changeSort: action,

            // Filters
            startDateValue: observable,
            endDateValue: observable,
            createdStartDateValue: observable,
            createdEndDateValue: observable,
            apptDateRange: observable,
            createdDateRange: observable,
            apptUserStatusFilters: observable.shallow,
            apptDerivedPaymentStatuses: observable.shallow,
            medicalRecordsStatuses: observable.shallow,
            clinicalCategoryFilters: observable.shallow,
            apptTypeFilters: observable.shallow,
            doctorIdFilters: observable.shallow,

            useApptTime: observable,
            apptStartTime: observable.shallow,
            apptEndTime: observable.shallow,

            useCreatedTime: observable,
            createdStartTime: observable.shallow,
            createdEndTime: observable.shallow,

            apptDateError: observable,
            createdDateError: observable,

            changeDateFilter: action,
            changeApptUserStatusFilter: action,
            changePaymentStatusFilter: action,
            changeMedicalRecordsStatusFilter: action,
            changeClinicalCategoryFilter: action,
            changeApptTypeFilter: action,
            changeDoctorFilter: action,
            doctorPageNumber: observable,
            doctorPageSize: observable,
            doctorTotalItems: observable,
            changeDoctorPageNumber: action,
            changeDoctorPageSize: action,
            setDoctorTotalItems: action,

            toggleUseApptTime: action,
            changeApptStartTime: action,
            changeApptEndTime: action,

            toggleUseCreatedTime: action,
            changeCreatedStartTime: action,
            changeCreatedEndTime: action,

            setColumnDateToToday: action,
            clearAllFilters: action,
            hasSearchOrFilters: computed,
            filterCount: computed,
            statusCounts: computed,

            // Master Data
            apptTypes: observable.shallow,
            clinicalCategories: observable.shallow,
            masterDataState: observable.ref,

            // Data
            apptsListState: observable.ref,

            // Mobile pagination
            hasMorePages: computed,
            totalElements: computed,

            // Dialogs
            advancedFilterDrawerOpen: observable,
            setAdvancedFilterDrawerOpen: action,

            // Tabs
            activeTabStatus: observable,
            changeActiveTabStatus: action,
            selectedDateFilter: observable,
            changeSelectedDateFilter: action,
            syncDateFilterTabs: action,
            labelCache: observable.shallow,
            updateLabels: action,
        });

        this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
    }

    private hasValidationErrors(): boolean {
        return !!(this.apptDateError || this.createdDateError);
    }

    updateLabels(newLabels: Record<string, string>) {
        this.labelCache = { ...this.labelCache, ...newLabels };
    }

    //#region Lifecycle
    mount() {
        if (this.apptsListState.isInit) {
            this.loadAppts();
        }
        if (this.masterDataState.isInit) {
            this.loadMasterData();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Computed
    get apptListStateValue() {
        return this.apptsListState.value!;
    }

    get hasSearchOrFilters() {
        return this.filterCount > 0;
    }

    get filterCount() {
        let count = 0;
        if (this.searchQuery) count++;
        if (this.apptUserStatusFilters.length > 0) count++;
        if (this.apptDerivedPaymentStatuses.length > 0) count++;
        if (this.medicalRecordsStatuses.length > 0) count++;
        if (this.clinicalCategoryFilters.length > 0) count++;
        if (this.apptTypeFilters.length > 0) count++;

        if (this.startDateValue || this.endDateValue || this.apptDateRange?.startDate || this.apptDateRange?.endDate) count++;
        if (this.createdStartDateValue || this.createdEndDateValue || this.createdDateRange?.startDate || this.createdDateRange?.endDate) count++;
        if (this.doctorIdFilters.length > 0) count++;
        return count;
    }

    /**
     * Gets the status counts from the latest API response
     */
    get statusCounts(): ApptStatusCounts {
        if (this.apptsListState.isLoaded && this.apptsListState.value) {
            return this.apptsListState.value.statusCounts;
        }
        return {
            paymentPending: 0,
            reservationExpired: 0,
            confirmed: 0,
            cancelled: 0,
            completed: 0,
            expired: 0,
        };
    }

    /** Whether there are more pages to load (for mobile "Load More") */
    get hasMorePages(): boolean {
        if (!this.apptsListState.isLoaded) return false;
        const total = this.apptsListState.value.totalElements;
        const loaded = (this.currentPage + 1) * this.pageSize;
        return loaded < total;
    }

    /** Safe accessor for total elements count */
    get totalElements(): number {
        if (!this.apptsListState.isLoaded) return 0;
        return this.apptsListState.value.totalElements;
    }
    //#endregion

    //#region Actions: Search & Pagination
    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
            this.debounceLoadAppts();
        }, true);
    }

    changePageNumber(pageNumber: number) {
        this.currentPage = pageNumber;
        this.loadAppts();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }

    changeActiveTabStatus(status: ApptPatientListTabStatus) {
        this.activeTabStatus = status;

        // Sync with status filters
        if (status === ApptPatientListTabStatus.ALL) {
            this.apptUserStatusFilters = [];
        } else {
            const tabToUserStatusMap: Partial<Record<ApptPatientListTabStatus, ApptDerivedUserStatus>> = {
                [ApptPatientListTabStatus.PENDING_PAYMENT]: ApptDerivedUserStatus.PAYMENT_PENDING,
                [ApptPatientListTabStatus.CONFIRMED]: ApptDerivedUserStatus.CONFIRMED,
                [ApptPatientListTabStatus.COMPLETED]: ApptDerivedUserStatus.COMPLETED,
                [ApptPatientListTabStatus.CANCELLED]: ApptDerivedUserStatus.CANCELLED,
                [ApptPatientListTabStatus.EXPIRED]: ApptDerivedUserStatus.EXPIRED,
            };
            const userStatus = tabToUserStatusMap[status];
            if (userStatus) {
                this.apptUserStatusFilters = [userStatus];
            }
        }

        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    clearAllSorts() {
        this.doctorNameSort = null;
        this.apptDateSort = null;
        this.createdDateSort = null;
    }

    changeSort(field: 'doctorName' | 'apptStartsAt' | 'createdAt', direction: SortDirection | null) {
        this.clearAllSorts();
        if (field === 'doctorName') {
            this.doctorNameSort = direction;
        } else if (field === 'apptStartsAt') {
            this.apptDateSort = direction;
        } else if (field === 'createdAt') {
            this.createdDateSort = direction;
        }
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change date filter for a specific column.
     * Scalable to support multiple date columns (e.g., 'apptDate', 'created')
     */
    changeDateFilter(
        column: 'apptDate' | 'created',
        result: { dateRange: DateRange | null; sort: SortDirection | null } | null,
        load: boolean = true
    ) {
        if (column === 'apptDate') {
            if (result === null) {
                this.apptDateRange = null;
                this.apptDateSort = null;
            } else {
                this.apptDateRange = result.dateRange;
                this.apptDateSort = result.sort as SortDirection | null;
            }
            this.syncDateFilterTabs();
        } else if (column === 'created') {
            if (result === null) {
                this.createdDateRange = null;
                this.createdDateSort = null;
            } else {
                this.createdDateRange = result.dateRange;
                this.createdDateSort = result.sort as SortDirection | null;
            }
        }
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change appointment user-status filter.
     */
    changeApptUserStatusFilter(statuses: ApptDerivedUserStatus[], load: boolean = true) {
        this.apptUserStatusFilters = statuses;

        // Sync with active tab status
        if (statuses.length === 1) {
            const userStatusToTabMap: Record<ApptDerivedUserStatus, ApptPatientListTabStatus> = {
                [ApptDerivedUserStatus.PAYMENT_PENDING]: ApptPatientListTabStatus.PENDING_PAYMENT,
                [ApptDerivedUserStatus.CONFIRMED]: ApptPatientListTabStatus.CONFIRMED,
                [ApptDerivedUserStatus.COMPLETED]: ApptPatientListTabStatus.COMPLETED,
                [ApptDerivedUserStatus.CANCELLED]: ApptPatientListTabStatus.CANCELLED,
                [ApptDerivedUserStatus.EXPIRED]: ApptPatientListTabStatus.EXPIRED,
            };
            this.activeTabStatus = userStatusToTabMap[statuses[0]] ?? ApptPatientListTabStatus.ALL;
        } else {
            this.activeTabStatus = ApptPatientListTabStatus.ALL;
        }

        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change payment status filter.
     */
    changePaymentStatusFilter(statuses: ApptPaymentDerivedUserStatus[] | null, load: boolean = true) {
        this.apptDerivedPaymentStatuses = statuses ?? [];
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change medical records status filter.
     */
    changeMedicalRecordsStatusFilter(statuses: MedicalRecordsStatus[] | null, load: boolean = true) {
        this.medicalRecordsStatuses = statuses ?? [];
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change clinical category filter (display names used as labels).
     */
    changeClinicalCategoryFilter(categories: string[], load: boolean = true) {
        this.clinicalCategoryFilters = categories;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change appointment type filter (display names used as labels).
     */
    changeApptTypeFilter(types: string[], load: boolean = true) {
        this.apptTypeFilters = types;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change doctor filter (IDs).
     */
    changeDoctorFilter(ids: string[], load: boolean = true) {
        this.doctorIdFilters = ids;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeDoctorPageNumber(pageNumber: number) {
        this.doctorPageNumber = pageNumber;
    }

    changeDoctorPageSize(pageSize: number) {
        this.doctorPageSize = pageSize;
        this.doctorPageNumber = DEFAULT_PAGE_NUMBER;
    }

    setDoctorTotalItems(total: number) {
        this.doctorTotalItems = total;
    }

    toggleUseApptTime(load: boolean = true) {
        this.useApptTime = !this.useApptTime;
        if (this.useApptTime) {
            if (!this.apptStartTime) this.apptStartTime = { hours: 0, minutes: 0 };
            if (!this.apptEndTime) this.apptEndTime = { hours: 23, minutes: 59 };
        }
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeApptStartTime(time: TimeValue | null, load: boolean = true) {
        this.apptStartTime = time;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeApptEndTime(time: TimeValue | null, load: boolean = true) {
        this.apptEndTime = time;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    toggleUseCreatedTime(load: boolean = true) {
        this.useCreatedTime = !this.useCreatedTime;
        if (this.useCreatedTime) {
            if (!this.createdStartTime) this.createdStartTime = { hours: 0, minutes: 0 };
            if (!this.createdEndTime) this.createdEndTime = { hours: 23, minutes: 59 };
        }
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeCreatedStartTime(time: TimeValue | null, load: boolean = true) {
        this.createdStartTime = time;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeCreatedEndTime(time: TimeValue | null, load: boolean = true) {
        this.createdEndTime = time;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    setColumnDateToToday(column: 'apptDate' | 'created', load: boolean = true) {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        if (column === 'apptDate') {
            this.startDateValue = todayStart;
            this.endDateValue = todayEnd;
            this.apptDateRange = { startDate: todayStart, endDate: todayEnd };
            this.syncDateFilterTabs();
        } else if (column === 'created') {
            this.createdStartDateValue = todayStart;
            this.createdEndDateValue = todayEnd;
            this.createdDateRange = { startDate: todayStart, endDate: todayEnd };
        }

        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeSelectedDateFilter(type: DateFilterType) {
        this.selectedDateFilter = type === this.selectedDateFilter ? null : type;

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        if (this.selectedDateFilter === DateFilterType.TODAY) {
            this.apptDateRange = { startDate: todayStart, endDate: todayEnd };
            this.startDateValue = todayStart;
            this.endDateValue = todayEnd;
        } else if (this.selectedDateFilter === DateFilterType.UPCOMING) {
            const tomorrowStart = new Date(todayStart);
            tomorrowStart.setDate(tomorrowStart.getDate() + 1);
            this.apptDateRange = { startDate: tomorrowStart, endDate: null as any };
            this.startDateValue = tomorrowStart;
            this.endDateValue = null;
        } else if (this.selectedDateFilter === DateFilterType.PAST) {
            const yesterdayEnd = new Date(todayStart);
            yesterdayEnd.setMilliseconds(-1);
            this.apptDateRange = { startDate: null as any, endDate: yesterdayEnd };
            this.startDateValue = null;
            this.endDateValue = yesterdayEnd;
        } else {
            this.apptDateRange = null;
            this.startDateValue = null;
            this.endDateValue = null;
        }

        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    clearAllFilters(load: boolean = true) {
        this.searchQuery = "";
        this.startDateValue = null;
        this.endDateValue = null;
        this.createdStartDateValue = null;
        this.createdEndDateValue = null;
        this.apptDateRange = null;
        this.createdDateRange = null;
        this.apptUserStatusFilters = [];
        this.activeTabStatus = ApptPatientListTabStatus.ALL;
        this.apptDerivedPaymentStatuses = [];
        this.medicalRecordsStatuses = [];
        this.clinicalCategoryFilters = [];
        this.apptTypeFilters = [];
        this.doctorIdFilters = [];
        this.selectedDateFilter = null;

        this.useApptTime = false;
        this.apptStartTime = null;
        this.apptEndTime = null;

        this.useCreatedTime = false;
        this.createdStartTime = null;
        this.createdEndTime = null;

        this.apptDateError = null;
        this.createdDateError = null;
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    syncDateFilterTabs() {
        if (!this.startDateValue && !this.endDateValue) {
            this.selectedDateFilter = null;
            return;
        }

        const now = new Date();
        const todayTime = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

        const startTime = this.startDateValue ? new Date(this.startDateValue.getFullYear(), this.startDateValue.getMonth(), this.startDateValue.getDate()).getTime() : null;
        const endTime = this.endDateValue ? new Date(this.endDateValue.getFullYear(), this.endDateValue.getMonth(), this.endDateValue.getDate()).getTime() : null;

        // Strict Today: both must be today
        if (startTime === todayTime && endTime === todayTime) {
            this.selectedDateFilter = DateFilterType.TODAY;
            return;
        }

        // If start is in past and end is in future, don't select any tabs
        if (startTime !== null && endTime !== null && startTime < todayTime && endTime > todayTime) {
            this.selectedDateFilter = null;
            return;
        }

        // Prioritize end date for tab selection (PAST/UPCOMING)
        if (endTime !== null) {
            if (endTime === todayTime) {
                // Already checked if both are today, so if only end is today, clear tab
                this.selectedDateFilter = null;
            } else if (endTime < todayTime) {
                this.selectedDateFilter = DateFilterType.PAST;
            } else {
                this.selectedDateFilter = DateFilterType.UPCOMING;
            }
        } else if (startTime !== null) {
            // If only start date is present
            if (startTime === todayTime) {
                this.selectedDateFilter = null;
            } else if (startTime < todayTime) {
                this.selectedDateFilter = DateFilterType.PAST;
            } else {
                this.selectedDateFilter = DateFilterType.UPCOMING;
            }
        }
    }
    //#endregion

    //#region Actions: Data Loading
    private buildSortCriteria() {
        const sortCriteria: { field: string; direction: "ASC" | "DESC" }[] = [];

        if (this.doctorNameSort) {
            sortCriteria.push({ field: "doctorName", direction: this.doctorNameSort });
        }
        if (this.apptDateSort) {
            sortCriteria.push({ field: "apptStartsAt", direction: this.apptDateSort as "ASC" | "DESC" });
        }
        if (this.createdDateSort) {
            sortCriteria.push({ field: "createdAt", direction: this.createdDateSort as "ASC" | "DESC" });
        }

        return sortCriteria.length > 0 ? sortCriteria : null;
    }

    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceLoadAppts();
        } else {
            this.loadAppts();
        }
    }

    async loadAppts(): Promise<boolean> {
        if (this.hasValidationErrors()) {
            toast.error("Please fix validation errors before applying filters");
            return false;
        }
        try {
            runInAction(() => {
                this.apptsListState = DataState.loading();
            });

            // Map Tab Status to API Status Filters
            let mappedStatusFilters: ApptDerivedStatus[] | null = null;
            if (this.activeTabStatus !== ApptPatientListTabStatus.ALL) {
                switch (this.activeTabStatus) {
                    case ApptPatientListTabStatus.PENDING_PAYMENT:
                        mappedStatusFilters = [ApptDerivedStatus.PAYMENT_PENDING];
                        break;
                    case ApptPatientListTabStatus.CONFIRMED:
                        mappedStatusFilters = [ApptDerivedStatus.CONFIRMED];
                        break;
                    case ApptPatientListTabStatus.COMPLETED:
                        mappedStatusFilters = [ApptDerivedStatus.COMPLETED];
                        break;
                    case ApptPatientListTabStatus.CANCELLED:
                        mappedStatusFilters = [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED];
                        break;
                    case ApptPatientListTabStatus.EXPIRED:
                        mappedStatusFilters = [ApptDerivedStatus.EXPIRED];
                        break;
                }
            } else if (this.apptUserStatusFilters.length > 0) {
                // Map user-facing status to API derived status
                const userToDerived: Record<ApptDerivedUserStatus, ApptDerivedStatus[]> = {
                    [ApptDerivedUserStatus.PAYMENT_PENDING]: [ApptDerivedStatus.PAYMENT_PENDING],
                    [ApptDerivedUserStatus.CONFIRMED]: [ApptDerivedStatus.CONFIRMED],
                    [ApptDerivedUserStatus.COMPLETED]: [ApptDerivedStatus.COMPLETED],
                    [ApptDerivedUserStatus.CANCELLED]: [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED],
                    [ApptDerivedUserStatus.EXPIRED]: [ApptDerivedStatus.EXPIRED],
                };
                mappedStatusFilters = this.apptUserStatusFilters.flatMap((s) => userToDerived[s]);
            }

            const req: QueryApptListReq = {
                query: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                derivedStatuses: mappedStatusFilters,
                derivedPaymentStatuses: this.apptDerivedPaymentStatuses.length > 0 ? this.apptDerivedPaymentStatuses.flatMap(s => {
                    if (s === ApptPaymentDerivedUserStatus.CANCELLED) {
                        return [ApptDerivedPaymentStatus.CANCELLED, ApptDerivedPaymentStatus.RESERVATION_EXPIRED];
                    }
                    return [s as unknown as ApptDerivedPaymentStatus];
                }) : null,
                sortCriteria: this.buildSortCriteria(),
                patientIds: [this.patientId],
                doctorIds: this.doctorIdFilters.length > 0 ? this.doctorIdFilters : null,
                createdByIds: null,
                clinicalCategoryIds: this.clinicalCategoryFilters.length > 0 ? this.clinicalCategoryFilters : null,
                apptTypeIds: this.apptTypeFilters.length > 0 ? this.apptTypeFilters : null,
                medicalRecordsStatuses: this.medicalRecordsStatuses.length > 0 ? this.medicalRecordsStatuses : null,
                apptDateTimeFrom: this.getCombinedDateTime(this.apptDateRange?.startDate, this.apptStartTime, this.useApptTime),
                apptDateTimeTo: this.getCombinedDateTime(this.apptDateRange?.endDate, this.apptEndTime, this.useApptTime),
                apptDateFrom: !this.useApptTime ? (this.apptDateRange?.startDate ?? null) : null,
                apptDateTo: !this.useApptTime ? (this.apptDateRange?.endDate ?? null) : null,
                createdFrom: this.getCombinedDateTime(this.createdDateRange?.startDate, this.createdStartTime, this.useCreatedTime),
                createdTo: this.getCombinedDateTime(this.createdDateRange?.endDate, this.createdEndTime, this.useCreatedTime),
            };
            const apptListRes = (await queryApptList(req)).getOrThrow();
            runInAction(() => {
                this.apptsListState = DataState.data(apptListRes);
            });
            return true;
        }
        catch (error) {
            logger.error("Error loading appointments", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
            return false;
        }
    }
    //#endregion

    //#region Actions: Master Data Loading
    async loadMasterData() {
        try {
            runInAction(() => {
                this.masterDataState = DataState.loading();
            });
            const [apptTypesRes, clinicalCategoriesRes] = await Promise.all([
                getApptTypes(),
                getClinicalCategories(),
            ]);
            runInAction(() => {
                this.apptTypes = apptTypesRes.getOrThrow();
                this.clinicalCategories = clinicalCategoriesRes.getOrThrow();
                this.masterDataState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Error loading master data for filters", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.masterDataState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Actions: Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(buildRouteUrl(patientAppointmentDetailsRoute, { pathParams: { apptId } }));
    }

    navigateToUploadReport(apptId: string) {
        this.navigate(buildRouteUrl(PatientUploadReportsRoute, { pathParams: { apptId: apptId } }));
    }

    setAdvancedFilterDrawerOpen(open: boolean) {
        this.advancedFilterDrawerOpen = open;
    }

    private getCombinedDateTime(date: Date | undefined | null, time: TimeValue | null, useTime: boolean): Date | null {
        if (!date) return null;
        if (!useTime || !time) return date;

        const combined = new Date(date);
        combined.setHours(time.hours, time.minutes, 0, 0);
        return combined;
    }
    //#endregion
}
//#endregion
