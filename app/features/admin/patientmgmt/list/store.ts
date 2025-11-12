import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import type { PatientId } from "@/domain/common/types/patient-id";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { createContext, useContext } from "react";

//region Context and Hook
export const PatientListPageContext = createContext<PatientListPageStore | null>(null);

export const usePatientListPageStore = () => {
    const store = useContext(PatientListPageContext);
    if (!store) {
        throw new Error("usePatientListPageStore must be used within a PatientListPageContext.Provider");
    }
    return store;
};
//endregion

//region Types
type PatientListPageStoreProps = {
    navigate: NavigateFunction;
};
//endregion

//region Store
export class PatientListPageStore {
    navigate: NavigateFunction;
    searchQuery: string = "";
    filterIsActive: boolean | null = true;
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    patientListState: DataState<PagedRes<PatientListItem>> = DataState.init();

    private debouncedLoadPatients: () => void;

    constructor({ navigate }: PatientListPageStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            searchQuery: observable,
            filterIsActive: observable,
            currentPage: observable,
            pageSize: observable,
            patientListState: observable.ref,
            changeSearchQuery: action,
            changeActiveStatus: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadPatients = debounce({
            callback: () => this.loadPatientsList(),
        });
    }

    get patientsQueryRes(): PagedRes<PatientListItem> {
        return this.patientListState.value!;
    }

    get patientsList() {
        return this.patientListState.value.content;
    }

    changeSearchQuery(query: string) {
        runInAction(() => {
            this.searchQuery = query;
            this.currentPage = 0;
        });
        this.debouncedLoadPatients();
    }

    changeActiveStatus(status: boolean | null) {
        runInAction(() => {
            this.filterIsActive = status;
            this.currentPage = 0;
        });
        this.loadPatientsList();
    }

    changePageSize(pageSize: number) {
        runInAction(() => {
            this.pageSize = pageSize;
            this.currentPage = 0;
        });
        this.loadPatientsList();
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadPatientsList();
    }

    async loadPatientsList() {
        try {
            runInAction(() => {
                this.patientListState = DataState.loading();
            });
            const req: QueryPatientsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery || null,
                isActive: this.filterIsActive,
            };
            const res = (await queryPatients(req)).getOrThrow();
            runInAction(() => {
                this.patientListState = DataState.data(res);
            });
        } catch (error) {
            logger.error("Error loading patients list:", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.patientListState = DataState.error(appError);
            });
        }
    }

    resetAndLoadPatientsList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            this.filterIsActive = true;
        });
        this.loadPatientsList();
    }

    navigateToPatientDetails(id: PatientId): void {
        this.navigate(`/admin/patients/${id}`);
    }
}
//endregion