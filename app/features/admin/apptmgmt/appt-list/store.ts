import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { TimeValue } from "@/core/utils/date-input-format";
import { logger } from "@/core/utils/logger";
import { ApptDerivedPaymentStatus, ApptDerivedStatus, ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import type { ExpiredApptReminderStatus } from "@/domain/appt/models/expired-appt-reminder-status";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import { ApptStaffListTabStatus, type ApptListPagedRes, type ApptStatusCounts, type QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { getExpiredApptReminderStatus, getMeetingRealtimeStatus, queryApptList } from "@/domain/appt/services/apptmgmt-service";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import { type DateFilterErrors } from "@/domain/validation/date-filter-validations";
import { DateFilterType } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { clearExpiredApptReminderLastClosedAt, getExpiredApptReminderLastClosedAt, setExpiredApptReminderLastClosedAt } from "@/features/common/apptmgmt/appt-list/expired-appt-reminder-storage";
import { buildApptDateQueryRange, buildCreatedQueryRange, getPresetDateRange, isPresetDateFilter } from "@/features/common/apptmgmt/appt-list/query-range-builder";
import { APPT_LIST_LIVE_STATUS_POLL_INTERVAL } from "@/features/common/apptmgmt/core/constants";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminAppointmentDetailsRoute, adminAppointmentReportUploadRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { errorToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";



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
    sessionStore: SessionStore;
};



//#endregion

//#region Store
export class ApptListStore {
    // Dependencies
    readonly t: TFunction;
    readonly navigate: NavigateFunction;
    readonly sessionStore: SessionStore;

    // State: Search & Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State: Sorting
    patientNameSort: SortDirection | null = null;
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
    patientIdFilters: string[] = [];
    doctorIdFilters: string[] = [];
    doctorPageNumber: number = DEFAULT_PAGE_NUMBER;
    doctorPageSize: number = DEFAULT_PAGE_SIZE;
    doctorTotalItems: number = 0;
    patientPageNumber: number = DEFAULT_PAGE_NUMBER;
    patientPageSize: number = DEFAULT_PAGE_SIZE;
    patientTotalItems: number = 0;

    useApptTime: boolean = false;
    apptStartTime: TimeValue | null = null;
    apptEndTime: TimeValue | null = null;

    useCreatedTime: boolean = false;
    createdStartTime: TimeValue | null = null;
    createdEndTime: TimeValue | null = null;
    labelCache: Record<string, string> = {};

    // Error States
    apptDateError: DateFilterErrors | null = null;
    createdDateError: DateFilterErrors | null = null;

    // State: Master Data
    apptTypes: ApptType[] = [];
    clinicalCategories: ClinicalCategory[] = [];
    masterDataState: DataState<void> = DataState.init();
    // State: Data
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();

    // State: Meeting Live Status
    meetingLiveStatusMap: Map<string, boolean> = new Map();

    // State: Selection & Dialogs
    cancelDialogOpen: boolean = false;
    rescheduleDialogOpen: boolean = false;
    selectedApptId: string | null = null;
    advancedFilterDrawerOpen: boolean = false;

    // State: Tabs
    activeTabStatus: ApptStaffListTabStatus = ApptStaffListTabStatus.ALL;
    selectedDateFilter: DateFilterType | null = null;
    expiredReminderOpen: boolean = false;
    expiredReminderStatus: ExpiredApptReminderStatus | null = null;
    isRefreshingExpiredReminderStatus: boolean = false;

    private expiredReminderPollIntervalId: number | null = null;
    private expiredReminderFocusHandler: (() => void) | null = null;
    private expiredReminderVisibilityHandler: (() => void) | null = null;
    private debounceLoadAppts: () => void;
    private meetingStatusPollTimerId: ReturnType<typeof setInterval> | null = null;

    constructor({ t, navigate, sessionStore }: ApptListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            // Search & Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,

            // Sorting
            patientNameSort: observable,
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
            patientIdFilters: observable.shallow,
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
            changePatientFilter: action,
            changeDoctorFilter: action,
            doctorPageNumber: observable,
            doctorPageSize: observable,
            doctorTotalItems: observable,
            changeDoctorPageNumber: action,
            changeDoctorPageSize: action,
            setDoctorTotalItems: action,
            patientPageNumber: observable,
            patientPageSize: observable,
            patientTotalItems: observable,
            changePatientPageNumber: action,
            changePatientPageSize: action,
            setPatientTotalItems: action,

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
            expiredApptCount: computed,
            displayedPatientNameSort: computed,
            displayedDoctorNameSort: computed,
            displayedApptDateSort: computed,
            displayedCreatedDateSort: computed,

            // Master Data
            apptTypes: observable.shallow,
            clinicalCategories: observable.shallow,
            masterDataState: observable.ref,


            // Data
            apptsListState: observable.ref,
            meetingLiveStatusMap: observable.shallow,

            // Selection & Dialogs
            cancelDialogOpen: observable,
            rescheduleDialogOpen: observable,
            selectedApptId: observable,
            setApptCancelDialogOpen: action,
            setApptRescheduleDialogOpen: action,
            advancedFilterDrawerOpen: observable,
            setAdvancedFilterDrawerOpen: action,

            // Tabs
            activeTabStatus: observable,
            changeActiveTabStatus: action,
            selectedDateFilter: observable,
            changeSelectedDateFilter: action,
            syncDateFilterTabs: action,
            expiredReminderOpen: observable,
            expiredReminderStatus: observable.ref,
            isRefreshingExpiredReminderStatus: observable,
            dismissExpiredReminder: action,
            viewExpiredAppointmentsFromReminder: action,
            labelCache: observable.shallow,
            updateLabels: action,
        });


        this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
    }

    private hasValidationErrors(): boolean {
        return !!(this.apptDateError || this.createdDateError);
    }

    //#region Lifecycle
    mount() {
        if (this.apptsListState.isInit) {
            this.changeSelectedDateFilter(DateFilterType.TODAY);
        }
        if (this.masterDataState.isInit) {
            this.loadMasterData();
        }
        this.startExpiredReminderLifecycle();
    }

    unmount() {
        this.stopExpiredReminderLifecycle();
        this.stopMeetingStatusPolling();
    }
    //#endregion

    //#region Computed
    get actor() {
        return this.sessionStore.adminUser;
    }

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
        if (this.patientIdFilters.length > 0) count++;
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

    get expiredApptCount(): number {
        return this.expiredReminderStatus?.count ?? 0;
    }

    private getExpiredReminderStorageContext() {
        return {
            facilityId: facilityConfig.facilityId,
            staffId: this.actor.staffId,
        };
    }

    private shouldOpenExpiredReminder(status: ExpiredApptReminderStatus): boolean {
        if (status.count <= 0) return false;
        if (status.reminderIntervalMinutes <= 0) return false;
        if (this.activeTabStatus === ApptStaffListTabStatus.EXPIRED) return false;

        const { facilityId, staffId } = this.getExpiredReminderStorageContext();
        const lastClosedAt = getExpiredApptReminderLastClosedAt(facilityId, staffId);
        if (lastClosedAt == null) return true;

        const reminderIntervalMs = status.reminderIntervalMinutes * 60 * 1000;
        return Date.now() - lastClosedAt >= reminderIntervalMs;
    }

    private startExpiredReminderLifecycle() {
        if (typeof window === "undefined") return;

        void this.refreshExpiredReminderStatus();

        this.expiredReminderFocusHandler = () => {
            void this.refreshExpiredReminderStatus();
        };
        this.expiredReminderVisibilityHandler = () => {
            if (document.visibilityState === "visible") {
                void this.refreshExpiredReminderStatus();
            }
        };

        window.addEventListener("focus", this.expiredReminderFocusHandler);
        document.addEventListener("visibilitychange", this.expiredReminderVisibilityHandler);

        this.expiredReminderPollIntervalId = window.setInterval(() => {
            if (document.visibilityState === "visible") {
                void this.refreshExpiredReminderStatus();
            }
        }, 5 * 60 * 1000);
    }

    private stopExpiredReminderLifecycle() {
        if (typeof window === "undefined") return;

        if (this.expiredReminderPollIntervalId != null) {
            window.clearInterval(this.expiredReminderPollIntervalId);
            this.expiredReminderPollIntervalId = null;
        }
        if (this.expiredReminderFocusHandler) {
            window.removeEventListener("focus", this.expiredReminderFocusHandler);
            this.expiredReminderFocusHandler = null;
        }
        if (this.expiredReminderVisibilityHandler) {
            document.removeEventListener("visibilitychange", this.expiredReminderVisibilityHandler);
            this.expiredReminderVisibilityHandler = null;
        }
    }

    async refreshExpiredReminderStatus(options?: { showModalIfEligible?: boolean }): Promise<boolean> {
        if (this.isRefreshingExpiredReminderStatus) return false;

        const showModalIfEligible = options?.showModalIfEligible ?? true;

        try {
            runInAction(() => {
                this.isRefreshingExpiredReminderStatus = true;
            });

            const status = (await getExpiredApptReminderStatus()).getOrThrow();

            runInAction(() => {
                this.expiredReminderStatus = status;
            });

            const { facilityId, staffId } = this.getExpiredReminderStorageContext();
            if (status.count <= 0) {
                clearExpiredApptReminderLastClosedAt(facilityId, staffId);
                runInAction(() => {
                    this.expiredReminderOpen = false;
                });
                return true;
            }

            if (status.reminderIntervalMinutes <= 0) {
                runInAction(() => {
                    this.expiredReminderOpen = false;
                });
                return true;
            }

            if (showModalIfEligible && this.shouldOpenExpiredReminder(status)) {
                runInAction(() => {
                    this.expiredReminderOpen = true;
                });
            }
            return true;
        } catch (error) {
            logger.error("Failed to refresh expired appointment reminder status", error);
            return false;
        } finally {
            runInAction(() => {
                this.isRefreshingExpiredReminderStatus = false;
            });
        }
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

    changeActiveTabStatus(status: ApptStaffListTabStatus) {
        this.activeTabStatus = status;
        if (status === ApptStaffListTabStatus.EXPIRED) {
            this.expiredReminderOpen = false;
        }

        // Sync with status filters
        if (status === ApptStaffListTabStatus.ALL) {
            this.apptUserStatusFilters = [];
        } else {
            const tabToUserStatusMap: Partial<Record<ApptStaffListTabStatus, ApptDerivedUserStatus>> = {
                [ApptStaffListTabStatus.PENDING_PAYMENT]: ApptDerivedUserStatus.PAYMENT_PENDING,
                [ApptStaffListTabStatus.CONFIRMED]: ApptDerivedUserStatus.CONFIRMED,
                [ApptStaffListTabStatus.COMPLETED]: ApptDerivedUserStatus.COMPLETED,
                [ApptStaffListTabStatus.CANCELLED]: ApptDerivedUserStatus.CANCELLED,
                [ApptStaffListTabStatus.EXPIRED]: ApptDerivedUserStatus.EXPIRED,
            };
            const userStatus = tabToUserStatusMap[status];
            if (userStatus) {
                this.apptUserStatusFilters = [userStatus];
            }
        }

        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    dismissExpiredReminder() {
        const status = this.expiredReminderStatus;
        if (status?.count && status.count > 0) {
            const { facilityId, staffId } = this.getExpiredReminderStorageContext();
            setExpiredApptReminderLastClosedAt(facilityId, staffId, Date.now());
        }
        this.expiredReminderOpen = false;
    }

    viewExpiredAppointmentsFromReminder() {
        this.dismissExpiredReminder();
        this.clearAllFilters(false);
        this.changeActiveTabStatus(ApptStaffListTabStatus.EXPIRED);
    }

    clearAllSorts() {
        this.patientNameSort = null;
        this.doctorNameSort = null;
        this.apptDateSort = null;
        this.createdDateSort = null;
    }

    changeSort(field: 'patientName' | 'doctorName' | 'apptStartsAt' | 'createdAt', direction: SortDirection | null) {
        this.clearAllSorts();
        if (field === 'patientName') {
            this.patientNameSort = direction;
        } else if (field === 'doctorName') {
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
            if (isPresetDateFilter(this.selectedDateFilter)) {
                this.clearAllSorts();
            }
        } else if (column === 'created') {
            if (result === null) {
                this.createdDateRange = null;
                this.createdDateSort = null;
            } else {
                this.createdDateRange = result.dateRange;
                this.createdDateSort = result.sort;
            }
        }
        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    /**
     * Change appointment user-status filter (from the filter drawer, active on ALL tab).
     * Maps ApptDerivedUserStatus → ApptDerivedStatus[] internally in loadAppts.
     */
    changeApptUserStatusFilter(statuses: ApptDerivedUserStatus[], load: boolean = true) {
        this.apptUserStatusFilters = statuses;

        // Sync with active tab status
        if (statuses.length === 1) {
            const userStatusToTabMap: Record<ApptDerivedUserStatus, ApptStaffListTabStatus> = {
                [ApptDerivedUserStatus.PAYMENT_PENDING]: ApptStaffListTabStatus.PENDING_PAYMENT,
                [ApptDerivedUserStatus.CONFIRMED]: ApptStaffListTabStatus.CONFIRMED,
                [ApptDerivedUserStatus.COMPLETED]: ApptStaffListTabStatus.COMPLETED,
                [ApptDerivedUserStatus.CANCELLED]: ApptStaffListTabStatus.CANCELLED,
                [ApptDerivedUserStatus.EXPIRED]: ApptStaffListTabStatus.EXPIRED,
            };
            this.activeTabStatus = userStatusToTabMap[statuses[0]] ?? ApptStaffListTabStatus.ALL;
        } else {
            this.activeTabStatus = ApptStaffListTabStatus.ALL;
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
     * Change patient filter (IDs).
     */
    changePatientFilter(ids: string[], load: boolean = true) {
        this.patientIdFilters = ids;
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

    changePatientPageNumber(pageNumber: number) {
        this.patientPageNumber = pageNumber;
    }

    changePatientPageSize(pageSize: number) {
        this.patientPageSize = pageSize;
        this.patientPageNumber = DEFAULT_PAGE_NUMBER;
    }

    setPatientTotalItems(total: number) {
        this.patientTotalItems = total;
    }



    toggleUseApptTime(load: boolean = true) {
        this.useApptTime = !this.useApptTime;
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
        const todayRange = getPresetDateRange(DateFilterType.TODAY);

        if (column === 'apptDate') {
            this.startDateValue = todayRange?.startDate ?? null;
            this.endDateValue = todayRange?.endDate ?? null;
            this.apptDateRange = todayRange;
            this.syncDateFilterTabs();
            this.clearAllSorts();
        } else if (column === 'created') {
            this.createdStartDateValue = todayRange?.startDate ?? null;
            this.createdEndDateValue = todayRange?.endDate ?? null;
            this.createdDateRange = todayRange;
        }

        if (load) {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.loadAppts();
        }
    }

    changeSelectedDateFilter(type: DateFilterType) {
        const nextFilter = type === this.selectedDateFilter ? null : type;
        this.selectedDateFilter = nextFilter;
        if (isPresetDateFilter(nextFilter)) {
            this.clearAllSorts();
        }

        const presetRange = getPresetDateRange(nextFilter);
        this.apptDateRange = presetRange;
        this.startDateValue = presetRange?.startDate ?? null;
        this.endDateValue = presetRange?.endDate ?? null;

        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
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

    updateLabels(newLabels: Record<string, string>) {
        this.labelCache = { ...this.labelCache, ...newLabels };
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
        this.activeTabStatus = ApptStaffListTabStatus.ALL;
        this.apptDerivedPaymentStatuses = [];
        this.medicalRecordsStatuses = [];
        this.clinicalCategoryFilters = [];
        this.apptTypeFilters = [];
        this.patientIdFilters = [];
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
    //#endregion

    //#region Actions: Data Loading
    private getDefaultSortCriteriaForDateFilter(): { field: string; direction: "ASC" | "DESC" }[] | null {
        if (!isPresetDateFilter(this.selectedDateFilter)) {
            return null;
        }

        if (this.actor.sessionRole.type.isDoctor) {
            return [{
                field: "apptStartsAt",
                direction: this.selectedDateFilter === DateFilterType.PAST ? "DESC" : "ASC",
            }];
        }

        return [{ field: "createdAt", direction: "DESC" }];
    }

    private buildExplicitSortCriteria() {
        const sortCriteria: { field: string; direction: "ASC" | "DESC" }[] = [];

        if (this.patientNameSort) {
            sortCriteria.push({ field: "patientName", direction: this.patientNameSort });
        }
        if (this.doctorNameSort) {
            sortCriteria.push({ field: "doctorName", direction: this.doctorNameSort });
        }
        if (this.apptDateSort) {
            sortCriteria.push({ field: "apptStartsAt", direction: this.apptDateSort as "ASC" | "DESC" });
        }
        if (this.createdDateSort) {
            sortCriteria.push({ field: "createdAt", direction: this.createdDateSort as "ASC" | "DESC" });
        }

        return sortCriteria;
    }

    private getDisplayedPrimarySort(): { field: string; direction: "ASC" | "DESC" } | null {
        return this.buildExplicitSortCriteria()[0]
            ?? this.getDefaultSortCriteriaForDateFilter()?.[0]
            ?? null;
    }

    get displayedPatientNameSort(): SortDirection | null {
        const sort = this.getDisplayedPrimarySort();
        return sort?.field === "patientName" ? sort.direction : null;
    }

    get displayedDoctorNameSort(): SortDirection | null {
        const sort = this.getDisplayedPrimarySort();
        return sort?.field === "doctorName" ? sort.direction : null;
    }

    get displayedApptDateSort(): SortDirection | null {
        const sort = this.getDisplayedPrimarySort();
        return sort?.field === "apptStartsAt" ? sort.direction : null;
    }

    get displayedCreatedDateSort(): SortDirection | null {
        const sort = this.getDisplayedPrimarySort();
        return sort?.field === "createdAt" ? sort.direction : null;
    }

    private buildSortCriteria() {
        const sortCriteria = this.buildExplicitSortCriteria();
        return sortCriteria.length > 0 ? sortCriteria : this.getDefaultSortCriteriaForDateFilter();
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
            errorToast("Please fix validation errors before applying filters");
            return false;
        }
        try {
            runInAction(() => {
                this.apptsListState = DataState.loading();
            });

            // Map Tab Status to API Status Filters
            let mappedStatusFilters: ApptDerivedStatus[] | null = null;
            if (this.activeTabStatus !== ApptStaffListTabStatus.ALL) {
                switch (this.activeTabStatus) {
                    case ApptStaffListTabStatus.PENDING_PAYMENT:
                        mappedStatusFilters = [ApptDerivedStatus.PAYMENT_PENDING];
                        break;
                    case ApptStaffListTabStatus.CONFIRMED:
                        mappedStatusFilters = [ApptDerivedStatus.CONFIRMED];
                        break;
                    case ApptStaffListTabStatus.COMPLETED:
                        mappedStatusFilters = [ApptDerivedStatus.COMPLETED];
                        break;
                    case ApptStaffListTabStatus.CANCELLED:
                        mappedStatusFilters = [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED];
                        break;
                    case ApptStaffListTabStatus.EXPIRED:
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

            // If current user is a doctor, filter appointments for that doctor only
            const isAdminDoctor = this.actor.sessionRole.type.isDoctor;
            const doctorIdFilter = isAdminDoctor
                ? [this.actor.staffId]
                : null;

            const apptDateRange = buildApptDateQueryRange({
                startDate: this.apptDateRange?.startDate ?? null,
                endDate: this.apptDateRange?.endDate ?? null,
                useTime: this.useApptTime,
                startTime: this.apptStartTime,
                endTime: this.apptEndTime,
            });

            const createdDateRange = buildCreatedQueryRange({
                startDate: this.createdDateRange?.startDate ?? null,
                endDate: this.createdDateRange?.endDate ?? null,
                useTime: this.useCreatedTime,
                startTime: this.createdStartTime,
                endTime: this.createdEndTime,
            });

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
                patientIds: this.patientIdFilters.length > 0 ? this.patientIdFilters : null,
                doctorIds: this.doctorIdFilters.length > 0 ? this.doctorIdFilters : doctorIdFilter,
                createdByIds: null,
                clinicalCategoryIds: this.clinicalCategoryFilters.length > 0 ? this.clinicalCategoryFilters : null,
                apptTypeIds: this.apptTypeFilters.length > 0 ? this.apptTypeFilters : null,
                medicalRecordsStatuses: this.medicalRecordsStatuses.length > 0 ? this.medicalRecordsStatuses : null,
                ...apptDateRange,
                ...createdDateRange,
            };
            const apptListRes = (await queryApptList(req)).getOrThrow();
            runInAction(() => {
                this.apptsListState = DataState.data(apptListRes);
            });
            this.startMeetingStatusPolling();
            return true;
        }
        catch (error) {
            logger.error("Error loading appointments", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
            this.stopMeetingStatusPolling();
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

    //#region Actions: Dialogs
    setApptCancelDialogOpen(apptId: string | null) {
        runInAction(() => {
            if (apptId) {
                this.selectedApptId = apptId;
                this.cancelDialogOpen = true;
            } else {
                this.cancelDialogOpen = false;
                this.selectedApptId = null;
            }
        });
    }

    onAppointmentCancelled() {
        this.setApptCancelDialogOpen(null);
        this.loadAppts();
        void this.refreshExpiredReminderStatus({ showModalIfEligible: false });
    }

    setApptRescheduleDialogOpen(apptId: string | null) {
        runInAction(() => {
            if (apptId) {
                this.selectedApptId = apptId;
                this.rescheduleDialogOpen = true;
            } else {
                this.rescheduleDialogOpen = false;
                this.selectedApptId = null;
            }
        });
    }


    onAppointmentRescheduled() {
        logger.debug("onAppointmentRescheduled called");
        this.setApptRescheduleDialogOpen(null);
        this.loadAppts();
        void this.refreshExpiredReminderStatus({ showModalIfEligible: false });
    }

    setAdvancedFilterDrawerOpen(open: boolean) {
        this.advancedFilterDrawerOpen = open;
    }
    //#endregion

    //#region Actions: Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(buildRouteUrl(adminAppointmentDetailsRoute, { pathParams: { apptId } }));
    }

    navigateToUploadReport(apptId: string) {
        this.navigate(buildRouteUrl(adminAppointmentReportUploadRoute, { pathParams: { apptId: apptId } }));
    }
    //#endregion

    //#region Meeting Live Status Polling
    isApptLive(apptId: string): boolean {
        return this.meetingLiveStatusMap.get(apptId) ?? false;
    }

    private async fetchMeetingLiveStatus() {
        if (!this.apptsListState.isLoaded || !this.apptsListState.value?.content?.length) return;

        const apptIds = this.apptsListState.value.content.map(a => a.apptId);
        if (apptIds.length === 0) return;

        try {
            const res = await getMeetingRealtimeStatus(apptIds);
            if (res.isData()) {
                const newMap = new Map<string, boolean>();
                for (const item of res.data.contents) {
                    newMap.set(item.apptId, item.isLive);
                }
                runInAction(() => {
                    this.meetingLiveStatusMap = newMap;
                });
            }
        } catch (error) {
            logger.error("Error fetching meeting live status", error);
        }
    }

    private startMeetingStatusPolling() {
        this.stopMeetingStatusPolling();
        void this.fetchMeetingLiveStatus();
        this.meetingStatusPollTimerId = setInterval(() => {
            void this.fetchMeetingLiveStatus();
        }, APPT_LIST_LIVE_STATUS_POLL_INTERVAL);
    }

    private stopMeetingStatusPolling() {
        if (this.meetingStatusPollTimerId != null) {
            clearInterval(this.meetingStatusPollTimerId);
            this.meetingStatusPollTimerId = null;
        }
        if (this.meetingLiveStatusMap.size > 0) {
            runInAction(() => {
                this.meetingLiveStatusMap = new Map();
            });
        }
    }
    //#endregion
}
//#endregion
