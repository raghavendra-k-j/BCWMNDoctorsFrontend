import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientId } from "@/domain/common/types/patient-id";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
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

    searchQuery: string = "";
    statusFilter: boolean | null = true;
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    patientListState: DataState<PagedRes<PatientListItem>> = DataState.init();
    deactivatingPatient: PatientListItem | null = null;

    private debouncedLoadPatients: () => void;

    constructor({ t, navigate, sessionStore }: PatientListPageStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            searchQuery: observable,
            statusFilter: observable,
            currentPage: observable,
            pageSize: observable,
            patientListState: observable.ref,
            deactivatingPatient: observable.ref,
            changeSearchQuery: action,
            changeStatusFilter: action,
            changePageSize: action,
            changePage: action,
            setDeactivateModalOpen: action,
            hasSearchOrFilters: computed,
        });
        this.debouncedLoadPatients = debounce({
            callback: () => this.loadPatientsList(),
        });
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    get patientsQueryRes(): PagedRes<PatientListItem> {
        return this.patientListState.value!;
    }

    get patientsList() {
        return this.patientListState.value.content;
    }

    get hasSearchOrFilters() {
        if (this.searchQuery) return true;
        if (this.statusFilter !== null) return true;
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

    async loadPatientsList() {
        try {
            runInAction(() => {
                this.patientListState = DataState.loading();
            });
            const req: QueryPatientsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery || null,
                isActive: this.statusFilter,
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
        });
        this.loadPatientsList();
    }

    setDeactivateModalOpen(isOpen: boolean, patient?: PatientListItem) {
        runInAction(() => {
            this.deactivatingPatient = isOpen ? patient || null : null;
        });
    }

    async deactivatePatient(id: PatientId, reason: string) {
        try {
            // TODO: call service to update patient isActive status and set reason
            return ResEither.data<void, AppError>(undefined);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            return ResEither.error<AppError, void>(appError);
        }
    }

    navigateToPatientDetails(id: PatientId): void {
        this.navigate(`/admin/patients/${id}`);
    }
}
//endregion