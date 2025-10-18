import { AppError } from "@/core/error/app-error";
import type { QueryPatientsReq, QueryPatientsRes } from "@/domain/patientmgmt/models/query-patients-models";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import type { PatientId } from "@/domain/common/types/patient-id";
import { adminPatientDetailRoute } from "@/features/shared/utils/patient-mgmnt-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

type AdminPatientsListStoreProps = {
    navigate: NavigateFunction;
}

export class AdminPatientsListStore {

    navigate: NavigateFunction;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    patientListState: DataState<QueryPatientsRes> = DataState.init();

    private debouncedLoadPatients: () => void;

    constructor({ navigate }: AdminPatientsListStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            patientListState: observable.ref,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadPatients = debounce({ callback: () => this.loadPatientsList() });
    }

    get patientsQueryRes(): QueryPatientsRes {
        return this.patientListState.value!;
    }

    get patientsList() {
        return this.patientListState.value.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadPatients();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadPatientsList();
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
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery || undefined,
            };
            const res = (await queryPatients(req)).getOrThrow();
            runInAction(() => {
                this.patientListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.patientListState = DataState.error(appError);
            });
        }
    }

    navigateToPatientDetail(id: PatientId): void {
        this.navigate(replaceRouteParams(adminPatientDetailRoute, { patientId: id.toString() }));
    }

}