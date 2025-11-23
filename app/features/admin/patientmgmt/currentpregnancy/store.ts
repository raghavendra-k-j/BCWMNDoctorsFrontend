import { AppError } from "@/core/error/app-error";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { PregnancyListItem, QueryPregnanciesReq } from "./model";
import { queryPregnancies } from "./service";
// import type { PregnancyListItem, QueryPregnanciesReq } from "../models/pregnancy-models";
// import { queryPregnancies } from "../services/pregnancy-services";

//region Context and Hook
export const PregnanciesListContext = createContext<PregnanciesListStore | null>(null);

export const usePregnanciesListStore = () => {
    const store = useContext(PregnanciesListContext);
    if (!store) {
        throw new Error("usePregnanciesListStore must be used within a PregnanciesListContext.Provider");
    }
    return store;
};
//endregion

//region Types
export type UpsertPregnancyModalState = {
    isOpen: boolean;
    patientPregId: number | null;
    patientId: number | null;
    mode: PregnancyUpsertMode;
}

export enum PregnancyUpsertMode {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
}
//endregion

//region Store
export class PregnanciesListStore {
    // Pagination
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // States
    pregnanciesListState: DataState<PagedRes<PregnancyListItem>> = DataState.init();
    upsertModalState?: UpsertPregnancyModalState;

    sessionStore: SessionStore;

    constructor({ sessionStore }: { sessionStore: SessionStore }) {
        this.sessionStore = sessionStore;
        makeObservable(this, {
            // Pagination
            currentPage: observable,
            pageSize: observable,

            // State
            pregnanciesListState: observable.ref,
            upsertModalState: observable.ref,
        });
    }

    get pregnanciesRes(): PagedRes<PregnancyListItem> {
        return this.pregnanciesListState.value!;
    }

    get pregnanciesList() {
        return this.pregnanciesRes.content;
    }

    get currentActor() {
        return this.sessionStore.adminUser;
    }

    //region Pagination
    changePageSize(pageSize: number) {
        runInAction(() => {
            this.pageSize = pageSize;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadPregnanciesList();
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadPregnanciesList();
    }
    //endregion

    //region List Loading
    async loadPregnanciesList() {
        try {
            runInAction(() => {
                this.pregnanciesListState = DataState.loading();
            });
            
            const req: QueryPregnanciesReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
            };
            
            const res = (await queryPregnancies(req)).getOrThrow();
            
            runInAction(() => {
                this.pregnanciesListState = DataState.data(res);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.pregnanciesListState = DataState.error(appError);
            });
        }
    }

    async resetAndLoadPregnanciesList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        await this.loadPregnanciesList();
    }
    //endregion

    //region Modals
    closeUpsertModal(): void {
        runInAction(() => {
            this.upsertModalState = undefined;
        });
    }

    openPregnancyUpsertModal({ patientPregId, patientId }: { patientPregId?: number; patientId?: number } = {}): void {
        runInAction(() => {
            this.upsertModalState = {
                isOpen: true,
                patientPregId: patientPregId ?? null,
                patientId: patientId ?? null,
                mode: patientPregId ? PregnancyUpsertMode.UPDATE : PregnancyUpsertMode.CREATE,
            };
        });
    }
    //endregion
}
//endregion


