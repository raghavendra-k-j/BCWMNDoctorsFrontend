import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";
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
    apptDateSort: DateRangeSortValue = DateRangeSortValue.NONE;
    createdDateSort: DateRangeSortValue = DateRangeSortValue.NONE;

    // State: Filters
    apptDateRange: DateRange | null = null;
    createdDateRange: DateRange | null = null;
    apptDerivedPaymentStatuses: ApptDerivedPaymentStatus[] = [];
    medicalRecordsStatuses: MedicalRecordsStatus[] = [];

    // State: Data
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();

    // State: Tabs
    activeTabStatus: ApptPatientListTabStatus = ApptPatientListTabStatus.ALL;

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
            apptDateRange: observable,
            createdDateRange: observable,
            apptDerivedPaymentStatuses: observable.shallow,
            medicalRecordsStatuses: observable.shallow,
            changeDateFilter: action,
            changePaymentStatusFilter: action,
            changeMedicalRecordsStatusFilter: action,
            hasSearchOrFilters: computed,
            statusCounts: computed,

            // Data
            apptsListState: observable.ref,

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
        return (
            !!this.searchQuery ||
            this.apptDerivedPaymentStatuses.length > 0 ||
            this.medicalRecordsStatuses.length > 0 ||
            this.apptDateRange !== null ||
            this.createdDateRange !== null
        );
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

    changeActiveTabStatus(status: ApptPatientListTabStatus) {
        this.activeTabStatus = status;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }

    clearAllSorts() {
        this.doctorNameSort = null;
    }

    changeSort(field: 'doctorName', direction: SortDirection | null) {
        this.clearAllSorts();
        if (field === 'doctorName') {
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
    //#endregion

    //#region Actions: Data Loading
    private buildSortCriteria() {
        const sortCriteria: { field: string; direction: "ASC" | "DESC" }[] = [];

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
                }
            }

            const req: QueryApptListReq = {
                query: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                derivedStatuses: mappedStatusFilters,
                derivedPaymentStatuses: this.apptDerivedPaymentStatuses.length > 0 ? this.apptDerivedPaymentStatuses : null,
                sortCriteria: this.buildSortCriteria(),
                patientIds: [this.patientId], // Filter by logged-in patient
                doctorIds: null,
                createdByIds: null,
                clinicalCategoryIds: null,
                apptTypeIds: null,
                medicalRecordsStatuses: this.medicalRecordsStatuses.length > 0 ? this.medicalRecordsStatuses : null,
                apptDateFrom: null,
                apptDateTo: null,
                apptDateTimeFrom: this.apptDateRange?.startDate ?? null,
                apptDateTimeTo: this.apptDateRange?.endDate ?? null,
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

    //#region Actions: Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(buildRouteUrl(patientAppointmentDetailsRoute, { pathParams: { apptId } }));
    }

    navigateToUploadReport(apptId: string) {
        this.navigate(buildRouteUrl(PatientUploadReportsRoute, { pathParams: { apptId: apptId } }));
    }
    //#endregion
}
//#endregion
