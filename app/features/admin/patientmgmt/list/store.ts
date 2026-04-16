import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { DateRange } from "@/core/types/date-range";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { SortCriteria, SortDirection } from "@/domain/common/models/sort-criteria";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import { deactivatePatient, queryPatients } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminPatientDetailsRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";


export type PatientSortField = "name" | "patientId" | "age" | "createdAt";

//region Context and Hook
export const PatientListContext = createContext<PatientListPageStore | null>(null);
export const usePatientListStore = () => {
    const store = useContext(PatientListContext);
    if (!store) {
        throw new Error("usePatientListStore must be used within a PatientListContext.Provider");
    }
    return store;
};
//endregion

//region Types
type PatientListPageStoreProps = {
    navigate: NavigateFunction;
    t: TFunction;
    sessionStore: SessionStore;
};

type AgeRange = {
    min: number | null;
    max: number | null;
};
//endregion

//region Store
export class PatientListPageStore {

    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    // Search, Pagination, Filters
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    statusFilter: boolean | null = true;
    riskFilter: boolean | null = null;
    ageRangeFilter: AgeRange | null = null;
    dateRangeFilter: DateRange | null = null;

    // Sorting — at most one active column at a time (single-sort model)
    nameSort: SortDirection | null = null;
    patientIdSort: SortDirection | null = null;
    ageSort: SortDirection | null = null;
    createdAtSort: SortDirection | null = null;

    // List State
    patientListState: DataState<PagedRes<PatientListItem>> = DataState.init();

    // Deactivate Modal
    deactivatingPatient: PatientListItem | null = null;

    private debouncedLoadPatients: () => void;

    constructor({ t, navigate, sessionStore }: PatientListPageStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            // Search, Pagination, Filters
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            statusFilter: observable,
            riskFilter: observable,
            ageRangeFilter: observable.ref,
            dateRangeFilter: observable.ref,
            changeSearchQuery: action,
            changeStatusFilter: action,
            changePageSize: action,
            changePage: action,
            hasSearchOrFilters: computed,

            // Sorting
            nameSort: observable,
            patientIdSort: observable,
            ageSort: observable,
            createdAtSort: observable,
            changeSort: action,
            clearAllSorts: action,

            // New batch update methods
            updateFiltersWithoutLoad: action,
            applyFilters: action,

            // List State
            patientListState: observable.ref,

            // Deactivate Modal
            deactivatingPatient: observable.ref,
            setDeactivateModalOpen: action,
        });
        this.debouncedLoadPatients = debounce({
            callback: () => this.loadPatientsList(),
        });
    }

    //region Batch Filter Updates
    updateFiltersWithoutLoad(updates: {
        searchQuery?: string;
        statusFilter?: boolean | null;
        riskFilter?: boolean | null;
        ageRangeFilter?: AgeRange | null;
        dateRangeFilter?: DateRange | null;
    }) {
        if (updates.searchQuery !== undefined) {
            this.searchQuery = updates.searchQuery;
        }

        if (updates.statusFilter !== undefined) {
            this.statusFilter = updates.statusFilter;
        }

        if (updates.riskFilter !== undefined) {
            this.riskFilter = updates.riskFilter;
        }

        if (updates.ageRangeFilter !== undefined) {
            this.ageRangeFilter = updates.ageRangeFilter;
        }

        if (updates.dateRangeFilter !== undefined) {
            this.dateRangeFilter = updates.dateRangeFilter;
        }
    }

    applyFilters() {
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadPatientsList();
    }
    //endregion

    //region Search, Filter, Pagination Actions
    get hasSearchOrFilters() {
        if (this.searchQuery) return true;
        if (this.statusFilter !== null) return true;
        if (this.riskFilter !== null) return true;
        if (this.ageRangeFilter) return true;
        if (this.dateRangeFilter) return true;
        return false;
    }

    changeSearchQuery(query: string) {
        this.resetPageAndLoad(() => { this.searchQuery = query; this.debouncedLoadPatients(); }, true);
    }

    changeStatusFilter(status: boolean | null) {
        this.resetPageAndLoad(() => { this.statusFilter = status; });
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadPatientsList();
    }

    /**
     * Cycles the sort direction for a single column.
     * Clears all other columns first (single-sort model — consistent with apptmgmt).
     * Passing null direction clears the sort entirely.
     */
    changeSort(field: PatientSortField, direction: SortDirection | null) {
        this.clearAllSorts();
        switch (field) {
            case "name":      this.nameSort = direction;      break;
            case "patientId": this.patientIdSort = direction; break;
            case "age":       this.ageSort = direction;       break;
            case "createdAt": this.createdAtSort = direction; break;
        }
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadPatientsList();
    }

    /**
     * Clears all column sorts without triggering a load.
     * Called internally before applying a new sort, and on full reset.
     */
    clearAllSorts() {
        this.nameSort = null;
        this.patientIdSort = null;
        this.ageSort = null;
        this.createdAtSort = null;
    }

    /**
     * Builds the sortCriteria array for the API request.
     * Returns null when no sort is active (API omits the field).
     */
    private buildSortCriteria(): SortCriteria[] | null {
        const criteria: SortCriteria[] = [];
        if (this.nameSort)      criteria.push({ field: "name",      direction: this.nameSort });
        if (this.patientIdSort) criteria.push({ field: "patientId", direction: this.patientIdSort });
        if (this.ageSort)       criteria.push({ field: "age",       direction: this.ageSort });
        if (this.createdAtSort) criteria.push({ field: "createdAt", direction: this.createdAtSort });
        return criteria.length > 0 ? criteria : null;
    }
    //endregion

    //region Load Patients
    get patientsQueryRes(): PagedRes<PatientListItem> {
        return this.patientListState.value!;
    }

    get patientsList() {
        return this.patientListState.value.content;
    }

    async loadPatientsList() {
        try {
            runInAction(() => {
                this.patientListState = DataState.loading();
            });

            const req: QueryPatientsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.statusFilter,
                hasRisks: this.riskFilter,
                sortCriteria: this.buildSortCriteria(),
            };

            // Add age range filter
            if (this.ageRangeFilter) {
                if (this.ageRangeFilter.min !== null) {
                    req.minAge = this.ageRangeFilter.min;
                }
                if (this.ageRangeFilter.max !== null) {
                    req.maxAge = this.ageRangeFilter.max;
                }
            }

            // Add date range filter
            if (this.dateRangeFilter) {
                if (this.dateRangeFilter.startDate) {
                    req.fromDate = this.dateRangeFilter.startDate.toISOString().split("T")[0];
                }
                if (this.dateRangeFilter.endDate) {
                    req.toDate = this.dateRangeFilter.endDate.toISOString().split("T")[0];
                }
            }

            const res = (await queryPatients(req)).getOrThrow();
            runInAction(() => {
                this.patientListState = DataState.data(res);
            });
        } catch (error) {
            logger.error("Failed to load patients list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.patientListState = DataState.error(appError);
            });
        }
    }

    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debouncedLoadPatients();
        }
        else {
            this.loadPatientsList();
        }
    }

    resetAndLoadPatientsList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            this.statusFilter = true;
            this.riskFilter = null;
            this.ageRangeFilter = null;
            this.dateRangeFilter = null;
            this.clearAllSorts();
        });
        this.loadPatientsList();
    }
    //endregion

    //region Deactivate Patient
    setDeactivateModalOpen(patient: PatientListItem | null) {
        this.deactivatingPatient = patient;
    }

    async deactivatePatient(patientId: string, reason: string): Promise<ResEither<AppError, void>> {
        try {
            const res = await deactivatePatient(patientId, {
                reason: reason,
            });
            return ResEither.data(undefined);
        }
        catch (error) {
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
    //endregion

    // Navigation
    navigateToPatientDetails(patientId: string): void {
        this.navigate(replaceRouteParams(adminPatientDetailsRoute, { patientId: patientId }));
    }
}
//endregion