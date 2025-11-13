import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { QueryPatientsReq } from "@/domain/patientmgmt/models/query-patients-models";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

export class PatientLookupModalStore {
    onPatientSelect: (patient: PatientListItem) => void;
    onClose: () => void;

    searchQuery: string = "";
    currentPage: number = 0; // 0-based for consistency with patient list
    pageSize: number = 10;
    patientsListState: DataState<PagedRes<PatientListItem>> = DataState.init();
    selectedPatient: PatientListItem | null = null;

    private debouncedLoadPatients: () => void;

    constructor({
        onPatientSelect,
        onClose
    }: {
        onPatientSelect: (patient: PatientListItem) => void;
        onClose: () => void;
    }) {
        this.onPatientSelect = onPatientSelect;
        this.onClose = onClose;

        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            patientsListState: observable.ref,
            selectedPatient: observable.ref,
            changeSearchQuery: action,
            changePage: action,
            selectPatient: action,
            clearSelection: action,
        });

        this.debouncedLoadPatients = debounce({
            callback: () => this.loadPatients()
        });
    }

    get patientsQueryRes(): PagedRes<PatientListItem> {
        return this.patientsListState.value!;
    }

    get patientsList(): PatientListItem[] {
        return this.patientsQueryRes.content;
    }

    get totalItems(): number {
        return this.patientsQueryRes.totalElements;
    }

    get totalPages(): number {
        return Math.ceil(this.patientsQueryRes.totalElements / this.pageSize);
    }

    changeSearchQuery(query: string): void {
        this.searchQuery = query;
        this.currentPage = 0;
        this.debouncedLoadPatients();
    }

    changePage(page: number): void {
        this.currentPage = page;
        this.loadPatients();
    }

    selectPatient(patient: PatientListItem): void {
        this.selectedPatient = patient;
        this.onPatientSelect(patient);
    }

    clearSelection(): void {
        this.selectedPatient = null;
    }

    async loadPatients(): Promise<void> {
        try {
            runInAction(() => {
                this.patientsListState = DataState.loading();
            });

            const req: QueryPatientsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery.trim() || null,
                isActive: null, // Include all patients for lookup
            };

            const res = (await queryPatients(req)).getOrThrow();

            runInAction(() => {
                this.patientsListState = DataState.data(res);
            });
        } catch (error) {
            logger.error("Error loading patients for lookup:", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.patientsListState = DataState.error(appError);
            });
        }
    }
}