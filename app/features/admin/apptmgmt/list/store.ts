import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { PagedRes } from '@/domain/common/models/paged-res';
import type { QueryApptsReq } from '@/domain/appt/models/query-appt-models';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { queryAppts } from '@/domain/appt/services/apptmgmt-service';
import { DataState } from '@/ui/utils/data-state';
import { debounce } from '@/features/shared/utils/debounce';
import { action, makeObservable, observable, runInAction } from 'mobx';
import type { NavigateFunction } from 'react-router';
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from '@/features/shared/const/pagination-const';
import { createContext, useContext } from 'react';
import type { SessionStore } from '@/features/session/store';

//region Context and Hook
export const ApptsListPageContext = createContext<ApptsListPageStore | null>(null);

export const useApptsListPageStore = () => {
    const store = useContext(ApptsListPageContext);
    if (!store) {
        throw new Error("useApptsListPageStore must be used within an ApptsListPageContext.Provider");
    }
    return store;
};
//endregion

//region Types
export type ApptsListPageStoreProps = {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
};
//endregion

export class ApptsListPageStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    apptListState: DataState<PagedRes<ApptListItem>> = DataState.init();

    private debouncedLoadAppts: () => void;

    constructor({ navigate, sessionStore }: ApptsListPageStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            apptListState: observable.ref,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadAppts = debounce({ callback: () => this.loadAppointments() });
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    get apptsQueryRes(): PagedRes<ApptListItem> {
        return this.apptListState.value!;
    }

    get apptsList() {
        return this.apptListState.value.content;
    }

    changeSearchQuery(query: string) {
        runInAction(() => {
            this.searchQuery = query;
            this.currentPage = 0;
        });
        this.debouncedLoadAppts();
    }

    changePageSize(pageSize: number) {
        runInAction(() => {
            this.pageSize = pageSize;
            this.currentPage = 0;
        });
        this.loadAppointments();
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadAppointments();
    }

    async loadAppointments() {
        try {
            runInAction(() => {
                this.apptListState = DataState.loading();
            });
            const req: QueryApptsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery || null,
            } as any; // cast to any to match zod-generated type shape
            const res = (await queryAppts(req)).getOrThrow();
            runInAction(() => {
                this.apptListState = DataState.data(res as PagedRes<ApptListItem>);
            });
        }
        catch (error) {
            logger.error('Error loading appointment list:', error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.apptListState = DataState.error(appError);
            });
        }
    }

    resetAndLoadAppointments() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
        });
        this.loadAppointments();
    }

    navigateToAppointmentDetails(id: string): void {
        this.navigate(`/admin/appointments/${id}`);
    }
}
