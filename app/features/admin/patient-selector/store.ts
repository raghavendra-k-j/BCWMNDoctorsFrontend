import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { calculateTotalPages } from "@/core/utils/pagination";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";


//#region Context and Hooks
export const PatientSelectorContext = createContext<PatientSelectorStore | null>(null);
export const usePatientSelectorStore = (): PatientSelectorStore => {
    const store = useContext(PatientSelectorContext);
    if (!store) {
        throw new Error("usePatientSelectorStore must be used within a PatientSelectorContext.Provider");
    }
    return store;
};
//#endregion


//#region Types
export type PatientSelectorProps = {
    onPatientSelect: (patient: PatientListItem) => void;
    onClose: () => void;
    onNewPatient?: () => void;
};
//#endregion


//#region PatientSelectorStore
export class PatientSelectorStore {

    // Input Callbacks
    onPatientSelect: (patient: PatientListItem) => void;
    onClose: () => void;
    onNewPatient?: () => void;

    // Search and Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State
    patientsListState: DataState<PagedRes<PatientListItem>> = DataState.init();

    private debouncedLoadPatients: DebouncedFn | null = null;

    constructor({ onPatientSelect, onClose, onNewPatient }: PatientSelectorProps) {
        // Input Callbacks
        this.onPatientSelect = onPatientSelect;
        this.onClose = onClose;
        this.onNewPatient = onNewPatient;

        makeObservable(this, {
            // Search and Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePage: action,
            changePageSize: action,
            totalItems: computed,
            totalPages: computed,

            // State
            patientsListState: observable.ref,
        });
    }

    //#region Lifecycle
    mount() {
        this.debouncedLoadPatients = debounce({ callback: () => this.loadPatients() });
        if (this.patientsListState.isInit) {
            this.loadPatients();
        }
    }

    unmount() {
        if (this.debouncedLoadPatients) {
            this.debouncedLoadPatients.cancel();
            this.debouncedLoadPatients = null;
        }
    }
    //#endregion

    get patientsQueryRes(): PagedRes<PatientListItem> {
        return this.patientsListState.value!;
    }

    get patientsList(): PatientListItem[] {
        return this.patientsQueryRes.content;
    }


    //region Search and Pagination Actions
    get totalItems(): number {
        return this.patientsQueryRes.totalElements;
    }

    get totalPages(): number {
        return calculateTotalPages({ totalItems: this.totalItems, pageSize: this.pageSize });
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.debouncedLoadPatients?.();
    }

    changePage(page: number): void {
        this.currentPage = page;
        this.loadPatients();
    }


    changePageSize(size: number): void {
        this.pageSize = size;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadPatients();
    }
    //endregion



    setSelectedPatient(patient: PatientListItem): void {
        this.onPatientSelect(patient);
    }

    //region Loading Patients
    async loadPatients(): Promise<void> {
        try {
            runInAction(() => {
                this.patientsListState = DataState.loading();
            });
            const req: QueryPatientsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery.trim(),
                isActive: true,
            };
            const res = (await queryPatients(req)).getOrThrow();
            runInAction(() => {
                this.patientsListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading patients list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.patientsListState = DataState.error(appError);
            });
        }
    }
    //endregion
}