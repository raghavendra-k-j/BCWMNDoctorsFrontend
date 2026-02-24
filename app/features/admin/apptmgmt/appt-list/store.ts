import type { TimeValue } from "@/core/utils/date-input-format";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ApptDerivedPaymentStatus, ApptDerivedStatus, ApptDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { ApptStaffListTabStatus, type ApptListPagedRes, type ApptStatusCounts, type QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { queryApptList } from "@/domain/appt/services/apptmgmt-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminAppointmentDetailsRoute, adminAppointmentReportUploadRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { DateRange } from "@/core/types/date-range";
import { DateRangeSortValue } from "@/features/shared/components/datatable";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import type { NavigateFunction } from "react-router";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { queryStaff } from "@/domain/usermgmt/services/staffs-service";
import type { QueryStaffReq } from "@/domain/usermgmt/models/query-staff-models";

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
    apptDateSort: DateRangeSortValue = DateRangeSortValue.NONE;
    createdDateSort: DateRangeSortValue = DateRangeSortValue.NONE;

    // State: Filters
    apptDateRange: DateRange | null = null;
    createdDateRange: DateRange | null = null;
    apptUserStatusFilters: ApptDerivedUserStatus[] = [];
    apptDerivedPaymentStatuses: ApptDerivedPaymentStatus[] = [];
    medicalRecordsStatuses: MedicalRecordsStatus[] = [];
    clinicalCategoryFilters: string[] = [];
    apptTypeFilters: string[] = [];
    patientIds: string[] = [];
    doctorIds: string[] = [];
    useApptTime: boolean = false;
    apptStartTime: TimeValue | null = null;
    apptEndTime: TimeValue | null = null;

    // State: Master Data
    apptTypes: ApptType[] = [];
    clinicalCategories: ClinicalCategory[] = [];
    patients: PatientListItem[] = [];
    doctors: StaffListItem[] = [];
    masterDataState: DataState<void> = DataState.init();
    patientSearchQuery: string = "";
    doctorSearchQuery: string = "";
    patientPage: number = 0;
    doctorPage: number = 0;
    patientTotalCount: number = 0;
    doctorTotalCount: number = 0;
    isPatientsLoading: boolean = false;
    isDoctorsLoading: boolean = false;

    // State: Data
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();

    // State: Selection & Dialogs
    cancelDialogOpen: boolean = false;
    rescheduleDialogOpen: boolean = false;
    selectedApptId: string | null = null;
    advancedFilterDrawerOpen: boolean = false;

    // State: Tabs
    activeTabStatus: ApptStaffListTabStatus = ApptStaffListTabStatus.ALL;

    private debounceLoadAppts: () => void;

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
            apptDateRange: observable,
            createdDateRange: observable,
            apptUserStatusFilters: observable.shallow,
            apptDerivedPaymentStatuses: observable.shallow,
            medicalRecordsStatuses: observable.shallow,
            clinicalCategoryFilters: observable.shallow,
            apptTypeFilters: observable.shallow,
            patientIds: observable.shallow,
            doctorIds: observable.shallow,
            useApptTime: observable,
            apptStartTime: observable.shallow,
            apptEndTime: observable.shallow,
            changeDateFilter: action,
            changeApptUserStatusFilter: action,
            changePaymentStatusFilter: action,
            changeMedicalRecordsStatusFilter: action,
            changeClinicalCategoryFilter: action,
            changeApptTypeFilter: action,
            changePatientFilter: action,
            changeDoctorFilter: action,
            toggleUseApptTime: action,
            changeApptStartTime: action,
            changeApptEndTime: action,
            clearAllFilters: action,
            hasSearchOrFilters: computed,
            statusCounts: computed,

            // Master Data
            apptTypes: observable.shallow,
            clinicalCategories: observable.shallow,
            patients: observable.shallow,
            doctors: observable.shallow,
            masterDataState: observable.ref,
            patientSearchQuery: observable,
            doctorSearchQuery: observable,
            changePatientSearchQuery: action,
            changeDoctorSearchQuery: action,
            loadPatients: action,
            loadDoctors: action,

            patientPage: observable,
            doctorPage: observable,
            patientTotalCount: observable,
            doctorTotalCount: observable,
            isPatientsLoading: observable,
            isDoctorsLoading: observable,
            changePatientPage: action,
            changeDoctorPage: action,

            // Data
            apptsListState: observable.ref,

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
        });

        this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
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
        if (this.patientIds.length > 0) count++;
        if (this.doctorIds.length > 0) count++;
        if (this.apptDateRange?.startDate || this.apptDateRange?.endDate) count++;
        if (this.createdDateRange?.startDate || this.createdDateRange?.endDate) count++;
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
        };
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
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    clearAllSorts() {
        this.patientNameSort = null;
        this.doctorNameSort = null;
    }

    changeSort(field: 'patientName' | 'doctorName', direction: SortDirection | null) {
        this.clearAllSorts();
        if (field === 'patientName') {
            this.patientNameSort = direction;
        } else if (field === 'doctorName') {
            this.doctorNameSort = direction;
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
        result: { dateRange: DateRange | null; sort: DateRangeSortValue } | null
    ) {
        if (column === 'apptDate') {
            if (result === null) {
                this.apptDateRange = null;
                this.apptDateSort = DateRangeSortValue.NONE;
            } else {
                this.apptDateRange = result.dateRange;
                this.apptDateSort = result.sort;
            }
        } else if (column === 'created') {
            if (result === null) {
                this.createdDateRange = null;
                this.createdDateSort = DateRangeSortValue.NONE;
            } else {
                this.createdDateRange = result.dateRange;
                this.createdDateSort = result.sort;
            }
        }
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change appointment user-status filter (from the filter drawer, active on ALL tab).
     * Maps ApptDerivedUserStatus → ApptDerivedStatus[] internally in loadAppts.
     */
    changeApptUserStatusFilter(statuses: ApptDerivedUserStatus[]) {
        this.apptUserStatusFilters = statuses;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change payment status filter.
     */
    changePaymentStatusFilter(statuses: ApptDerivedPaymentStatus[] | null) {
        this.apptDerivedPaymentStatuses = statuses ?? [];
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change medical records status filter.
     */
    changeMedicalRecordsStatusFilter(statuses: MedicalRecordsStatus[] | null) {
        this.medicalRecordsStatuses = statuses ?? [];
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change clinical category filter (display names used as labels).
     */
    changeClinicalCategoryFilter(categories: string[]) {
        this.clinicalCategoryFilters = categories;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change appointment type filter (display names used as labels).
     */
    changeApptTypeFilter(types: string[]) {
        this.apptTypeFilters = types;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    /**
     * Change patient filter.
     */
    changePatientFilter(patientIds: string[]) {
        this.patientIds = patientIds;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    changePatientPage(page: number) {
        this.patientPage = page;
        this.loadPatients();
    }

    changePatientSearchQuery(query: string) {
        this.patientSearchQuery = query;
        this.patientPage = 0;
        this.loadPatients();
    }

    /**
     * Change doctor filter.
     */
    changeDoctorFilter(doctorIds: string[]) {
        this.doctorIds = doctorIds;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    changeDoctorPage(page: number) {
        this.doctorPage = page;
        this.loadDoctors();
    }

    changeDoctorSearchQuery(query: string) {
        this.doctorSearchQuery = query;
        this.doctorPage = 0;
        this.loadDoctors();
    }

    toggleUseApptTime() {
        this.useApptTime = !this.useApptTime;
        if (this.useApptTime) {
            if (!this.apptStartTime) this.apptStartTime = { hours: 0, minutes: 0 };
            if (!this.apptEndTime) this.apptEndTime = { hours: 23, minutes: 59 };
        }
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    changeApptStartTime(time: TimeValue | null) {
        this.apptStartTime = time;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    changeApptEndTime(time: TimeValue | null) {
        this.apptEndTime = time;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    clearAllFilters() {
        this.searchQuery = "";
        this.apptDateRange = null;
        this.createdDateRange = null;
        this.apptUserStatusFilters = [];
        this.apptDerivedPaymentStatuses = [];
        this.medicalRecordsStatuses = [];
        this.clinicalCategoryFilters = [];
        this.apptTypeFilters = [];
        this.patientIds = [];
        this.doctorIds = [];
        this.useApptTime = false;
        this.apptStartTime = null;
        this.apptEndTime = null;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }
    //#endregion

    //#region Actions: Data Loading
    private buildSortCriteria() {
        const sortCriteria: { field: string; direction: "ASC" | "DESC" }[] = [];

        if (this.patientNameSort) {
            sortCriteria.push({ field: "patientName", direction: this.patientNameSort });
        }
        if (this.doctorNameSort) {
            sortCriteria.push({ field: "doctorName", direction: this.doctorNameSort });
        }
        if (this.apptDateSort !== DateRangeSortValue.NONE) {
            sortCriteria.push({ field: "apptStartsAt", direction: this.apptDateSort as "ASC" | "DESC" });
        }
        if (this.createdDateSort !== DateRangeSortValue.NONE) {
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

    async loadAppts() {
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
                }
            } else if (this.apptUserStatusFilters.length > 0) {
                // Map user-facing status to API derived status
                const userToDerived: Record<ApptDerivedUserStatus, ApptDerivedStatus[]> = {
                    [ApptDerivedUserStatus.PAYMENT_PENDING]: [ApptDerivedStatus.PAYMENT_PENDING],
                    [ApptDerivedUserStatus.CONFIRMED]: [ApptDerivedStatus.CONFIRMED],
                    [ApptDerivedUserStatus.COMPLETED]: [ApptDerivedStatus.COMPLETED],
                    [ApptDerivedUserStatus.CANCELLED]: [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED],
                };
                mappedStatusFilters = this.apptUserStatusFilters.flatMap((s) => userToDerived[s]);
            }

            // If current user is a doctor, filter appointments for that doctor only
            const isAdminDoctor = this.actor.sessionRole.type.isDoctor;
            const doctorIdFilter = isAdminDoctor
                ? [this.actor.staffId]
                : this.doctorIds.length > 0
                    ? this.doctorIds
                    : null;

            const req: QueryApptListReq = {
                query: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                derivedStatuses: mappedStatusFilters,
                derivedPaymentStatuses: this.apptDerivedPaymentStatuses.length > 0 ? this.apptDerivedPaymentStatuses : null,
                sortCriteria: this.buildSortCriteria(),
                patientIds: this.patientIds.length > 0 ? this.patientIds : null,
                doctorIds: doctorIdFilter,
                createdByIds: null,
                clinicalCategoryIds: this.clinicalCategoryFilters.length > 0 ? this.clinicalCategoryFilters : null,
                apptTypeIds: this.apptTypeFilters.length > 0 ? this.apptTypeFilters : null,
                medicalRecordsStatuses: this.medicalRecordsStatuses.length > 0 ? this.medicalRecordsStatuses : null,
                apptDateTimeFrom: this.getCombinedDateTime(this.apptDateRange?.startDate, this.apptStartTime),
                apptDateTimeTo: this.getCombinedDateTime(this.apptDateRange?.endDate, this.apptEndTime),
                createdFrom: this.createdDateRange?.startDate ?? null,
                createdTo: this.createdDateRange?.endDate ?? null,
            };
            const apptListRes = (await queryApptList(req)).getOrThrow();
            runInAction(() => {
                this.apptsListState = DataState.data(apptListRes);
            });
        }
        catch (error) {
            logger.error("Error loading appointments", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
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

            // Load patients and doctors for filter selectors
            await Promise.all([this.loadPatients(), this.loadDoctors()]);
        } catch (error) {
            logger.error("Error loading master data for filters", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.masterDataState = DataState.error(appError);
            });
        }
    }

    async loadPatients() {
        try {
            runInAction(() => { this.isPatientsLoading = true; });
            const req: QueryPatientsReq = {
                pageNumber: this.patientPage,
                pageSize: 5,
                searchQuery: this.patientSearchQuery,
                isActive: true,
                hasRisks: null,
            };
            const res = (await queryPatients(req)).getOrThrow();
            runInAction(() => {
                this.patients = res.content;
                this.patientTotalCount = res.totalElements;
            });
        } catch (error) {
            logger.error("Error loading patients for filter", error);
        } finally {
            runInAction(() => { this.isPatientsLoading = false; });
        }
    }

    async loadDoctors() {
        try {
            runInAction(() => { this.isDoctorsLoading = true; });
            const req: QueryStaffReq = {
                pageNumber: this.doctorPage,
                pageSize: 5,
                searchQuery: this.doctorSearchQuery,
                isActive: true,
                roleIds: ["2"], // All staff roles
            };
            const res = (await queryStaff(req)).getOrThrow();
            runInAction(() => {
                this.doctors = res.content;
                this.doctorTotalCount = res.totalElements;
            });
        } catch (error) {
            logger.error("Error loading doctors for filter", error);
        } finally {
            runInAction(() => { this.isDoctorsLoading = false; });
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
        this.setApptRescheduleDialogOpen(null);
        this.loadAppts();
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
    private getCombinedDateTime(date: Date | undefined | null, time: TimeValue | null): Date | null {
        if (!date) return null;
        if (!this.useApptTime || !time) return date;

        const combined = new Date(date);
        combined.setHours(time.hours, time.minutes, 0, 0);
        return combined;
    }
    //#endregion
}
//#endregion