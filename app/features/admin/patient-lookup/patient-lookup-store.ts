import { AppError } from "@/core/error/app-error";
import { PatientsLookupReq, PatientsLookupRes } from "@/domain/patientmgmt/models/lookup-patient-models";
import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { lookupPatients } from "@/domain/patientmgmt/services/patients-service";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

export class PatientLookupStore {

    onPatientSelect: (patient: PatientLookupItem) => void;
    onClose: () => void;

    searchQuery: string = "";
    currentPage: number = 1;
    pageSize: number = 10;
    patientsListState: DataState<PatientsLookupRes> = DataState.init();
    selectedPatient: PatientLookupItem | null = null;

    private debouncedLoadPatients: () => void;

    constructor({ onPatientSelect, onClose }: { onPatientSelect: (patient: PatientLookupItem) => void; onClose: () => void; }) {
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
        this.debouncedLoadPatients = debounce({ callback: () => this.loadPatients() });
    }

    get patientsQueryRes(): PatientsLookupRes {
        return this.patientsListState.value!;
    }

    get patientsList() {
        return this.patientsQueryRes.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadPatients();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadPatients();
    }

    selectPatient(patient: PatientLookupItem) {
        this.selectedPatient = patient;
        this.onPatientSelect(patient);
    }

    clearSelection() {
        this.selectedPatient = null;
    }

    async loadPatients() {
        try {
            runInAction(() => {
                this.patientsListState = DataState.loading();
            });
            const req = new PatientsLookupReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery.trim()
            });
            const res = (await lookupPatients(req)).getOrThrow();
            runInAction(() => {
                this.patientsListState = DataState.data(res);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.patientsListState = DataState.error(appError);
            });
        }
    }
}