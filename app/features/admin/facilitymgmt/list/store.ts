import { toAppError } from "@/core/error/app-error-factory";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { FacilityListItem } from "@/domain/facilitymgmt/models/facility-list-item";
import type { QueryFacilitiesReq } from "@/domain/facilitymgmt/models/facility-models";
import { queryFacilities } from "@/domain/facilitymgmt/services/facility-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { adminFacilityEditRoute, adminFacilityBranchListRoute, adminFacilityBranchCreateRoute, adminFacilityCreateRoute } from "@/features/shared/routes/admin-routes";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//#region Context and Hooks
// Code Review: COMPLETED
export const FacilityListContext = createContext<FacilityListStore | null>(null);

export function useFacilityListStore() {
    const context = useContext(FacilityListContext);
    if (!context) {
        throw new Error("useFacilityListStore must be used within a FacilityListContext.Provider");
    }
    return context;
}
//#endregion

//#region Types
// Code Review: COMPLETED
export type FacilityListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
};
//#endregion

//#region Store
// Code Review: COMPLETED
export class FacilityListStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    searchQuery: string = "";
    pageNumber: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    isActiveFilter: boolean | null = true;
    facilitiesListState: DataState<PagedRes<FacilityListItem>> = DataState.init();

    private debounceSearch: () => void;

    constructor({ t, navigate, sessionStore }: FacilityListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            searchQuery: observable,
            pageNumber: observable,
            pageSize: observable,
            isActiveFilter: observable,

            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,
            changeActiveStatus: action,

            hasSearchOrFilters: computed,
            facilitiesListState: observable.ref,
        });
        this.debounceSearch = debounce({ callback: () => this.loadFacilities() });
    }

    mount() {
        if (this.facilitiesListState.isInit) {
            this.loadFacilities();
        }
    }

    unmount() {

    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    //#region Search and Pagination
    get totalItems() {
        if(this.facilitiesListState.isLoaded) {
            return this.facilitiesListState.value.totalElements;
        }
        return 0;
    }

    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
            this.debounceSearch();
        }, true);
    }

    changePageNumber(pageNumber: number) {
        this.pageNumber = pageNumber;
        this.loadFacilities();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }

    changeActiveStatus(isActive: boolean | null) {
        this.resetPageAndLoad(() => {
            this.isActiveFilter = isActive;
        });
    }
    //#endregion

    //#region Data Loading
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.pageNumber = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceSearch();
        } else {
            this.loadFacilities();
        }
    }

    get hasSearchOrFilters() {
        return !!this.searchQuery || this.isActiveFilter !== null;
    }

    async loadFacilities() {
        try {
            runInAction(() => {
                this.facilitiesListState = DataState.loading();
            });
            const req: QueryFacilitiesReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.pageNumber,
                pageSize: this.pageSize,
                isActive: this.isActiveFilter ?? undefined,
            };
            const facilityListRes = (await queryFacilities(req)).getOrThrow();
            runInAction(() => {
                this.facilitiesListState = DataState.data(facilityListRes);
            });
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.facilitiesListState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Navigation
    navigateToFacilityEdit(facilityId: string) {
        const route = buildRouteUrl(adminFacilityEditRoute, { pathParams: { facilityId } });
        this.navigate(route);
    }

    navigateToViewBranches(facilityId: string) {
        const route = buildRouteUrl(adminFacilityBranchListRoute, { pathParams: { facilityId } });
        this.navigate(route);
    }

    navigateToCreateBranch(facilityId: string) {
        const route = buildRouteUrl(adminFacilityBranchCreateRoute, { pathParams: { facilityId } });
        this.navigate(route);
    }

    navigateToNewFacility() {
        const route = buildRouteUrl(adminFacilityCreateRoute);
        this.navigate(route);
    }
    //#endregion
}
//#endregion