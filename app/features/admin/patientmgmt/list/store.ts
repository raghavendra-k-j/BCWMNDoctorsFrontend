import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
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
//endregion

//region Store
export class PatientListPageStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    // Search, Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // Existing Filter
    statusFilter: boolean | null = true;

    // NEW FILTERS -------------------------
    ageFrom: number | null = null;
    ageTo: number | null = null;

    riskFilter: boolean | null = null;

    dateFrom: Date | null = null;
    dateTo: Date | null = null;
    // -------------------------------------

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
            ageFrom: observable,
            ageTo: observable,
            riskFilter: observable,
            dateFrom: observable,
            dateTo: observable,

            changeSearchQuery: action,
            changeStatusFilter: action,
            changeAgeFrom: action,
            changeAgeTo: action,
            changeRiskFilter: action,
            changeDateFrom: action,
            changeDateTo: action,

            clearAllFilters: action,

            changePageSize: action,
            changePage: action,
            hasSearchOrFilters: computed,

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

    //region Search, Filter, Pagination Actions
    get hasSearchOrFilters() {
        return (
            !!this.searchQuery ||
            this.statusFilter !== null ||
            this.riskFilter !== null ||
            this.ageFrom !== null ||
            this.ageTo !== null ||
            this.dateFrom !== null ||
            this.dateTo !== null
        );
    }

    changeSearchQuery(query: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = query;
            this.debouncedLoadPatients();
        }, true);
    }

    changeStatusFilter(status: boolean | null) {
        this.resetPageAndLoad(() => {
            this.statusFilter = status;
        });
    }

    changeAgeFrom(value: number | null) {
        this.resetPageAndLoad(() => {
            this.ageFrom = value;
        });
    }

    changeAgeTo(value: number | null) {
        this.resetPageAndLoad(() => {
            this.ageTo = value;
        });
    }

    changeRiskFilter(value: boolean | null) {
        this.resetPageAndLoad(() => {
            this.riskFilter = value;
        });
    }

    changeDateFrom(date: Date | null) {
        this.resetPageAndLoad(() => {
            this.dateFrom = date;
        });
    }

    changeDateTo(date: Date | null) {
        this.resetPageAndLoad(() => {
            this.dateTo = date;
        });
    }

    clearAllFilters() {
        this.statusFilter = null;
        this.ageFrom = null;
        this.ageTo = null;
        this.riskFilter = null;
        this.dateFrom = null;
        this.dateTo = null;
        this.searchQuery = "";

        this.resetPageAndLoad(() => {});
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => {
            this.pageSize = pageSize;
        });
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadPatientsList();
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
            // REMOVED: hasRisks from server request - we'll filter client-side
        };

        const res = (await queryPatients(req)).getOrThrow();

        // Apply client-side filters for age, date, and risk
        let filteredContent = res.content;

        // Filter by age range
        if (this.ageFrom !== null || this.ageTo !== null) {
            filteredContent = filteredContent.filter(patient => {
                const age = patient.age;
                if (this.ageFrom !== null && age < this.ageFrom) return false;
                if (this.ageTo !== null && age > this.ageTo) return false;
                return true;
            });
        }

        // Filter by date range (createdAt)
        if (this.dateFrom !== null || this.dateTo !== null) {
            filteredContent = filteredContent.filter(patient => {
                const createdAt = new Date(patient.createdAt);
                if (this.dateFrom !== null && createdAt < this.dateFrom) return false;
                if (this.dateTo !== null && createdAt > this.dateTo) return false;
                return true;
            });
        }

        // Filter by risk (client-side only)
        if (this.riskFilter !== null) {
            filteredContent = filteredContent.filter(patient => {
                return patient.hasRisks === this.riskFilter;
            });
        }

        // Update the response with filtered content
        const filteredRes = {
            ...res,
            content: filteredContent,
            totalElements: filteredContent.length,
        };

        runInAction(() => {
            this.patientListState = DataState.data(filteredRes);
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

        if (useDebounce) this.debouncedLoadPatients();
        else this.loadPatientsList();
    }

    resetAndLoadPatientsList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = "";
            this.statusFilter = true;

            this.ageFrom = null;
            this.ageTo = null;
            this.riskFilter = null;
            this.dateFrom = null;
            this.dateTo = null;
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
            const res = await deactivatePatient(patientId, { reason });
            return ResEither.data(undefined);
        } catch (error) {
            return ResEither.error(toAppError(error));
        }
    }
    //endregion

    navigateToPatientDetails(patientId: string) {
        this.navigate(replaceRouteParams(adminPatientDetailsRoute, { patientId }));
    }
}
//endregion