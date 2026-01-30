import { toAppError } from "@/core/error/app-error-factory";
import { facilityConfig } from "@/core/config/facility-config";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import type { QueryBranchesReq } from "@/domain/facilitymgmt/models/branch-models";
import { queryBranches } from "@/domain/facilitymgmt/services/branch-service";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminBranchCreateRoute, adminBranchEditRoute, adminFacilityBranchCreateRoute, adminFacilityBranchEditRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { debounce } from '@/features/shared/utils/debounce';
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//#region Context and Hooks
// Code Review: COMPLETED
export const BranchListContext = createContext<BranchListStore | null>(null);

export function useBranchListStore() {
    const context = useContext(BranchListContext);
    if (!context) {
        throw new Error("useBranchListStore must be used within a BranchListContext.Provider");
    }
    return context;
}
//#endregion

//#region Types
// Code Review: COMPLETED
export type BranchListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    facilityIdFromUrl?: string; // For super admin - from URL params
};
//#endregion

//#region Store
// Code Review: COMPLETED
export class BranchListStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    facilityIdFromUrl?: string;

    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    private debounceLoadBranches: () => void;

    branchesListState: DataState<PagedRes<BranchListItem>> = DataState.init();

    constructor({ t, navigate, sessionStore, facilityIdFromUrl }: BranchListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.facilityIdFromUrl = facilityIdFromUrl;

        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,

            hasSearchOrFilters: computed,
            facilityId: computed,
            totalItems: computed,

            branchesListState: observable.ref,
        });
        this.debounceLoadBranches = debounce({ callback: () => this.loadBranches() });
    }

    mount() {
        if (this.branchesListState.isInit) {
            this.loadBranches();
        }
    }

    unmount() {
        // Cleanup logic if needed
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    /**
     * Get facilityId based on user role:
     * - Super Admin: From URL params
     * - App User: From facilityConfig
     */
    get facilityId(): string {
        if (this.actor.sessionRole.isSuperAdmin() && this.facilityIdFromUrl) {
            return this.facilityIdFromUrl;
        }
        return facilityConfig.facilityId;
    }

    //#region Search and Pagination
    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
            this.debounceLoadBranches();
        }, true);
    }

    changePageNumber(pageNumber: number) {
        this.currentPage = pageNumber;
        this.loadBranches();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }
    //#endregion

    //#region Data Loading
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceLoadBranches();
        } else {
            this.loadBranches();
        }
    }

    get branchListStateValue() {
        return this.branchesListState.value!;
    }

    get totalItems() {
        if(this.branchesListState.isLoaded) {
            return this.branchesListState.value.totalElements;
        }
        return 0;
    }

    get hasSearchOrFilters() {
        if (this.searchQuery) return true;
        return false;
    }

    async loadBranches() {
        try {
            runInAction(() => {
                this.branchesListState = DataState.loading();
            });
            const req: QueryBranchesReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
            };
            const branchListRes = (await queryBranches(this.facilityId, req)).getOrThrow();
            runInAction(() => {
                this.branchesListState = DataState.data(branchListRes);
            });
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.branchesListState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Navigation
    navigateToBranchEdit(branchId: string) {
        if (this.facilityIdFromUrl) {
            this.navigate(buildRouteUrl(adminFacilityBranchEditRoute, { pathParams: { facilityId: this.facilityId, branchId } }));
        } else {
            this.navigate(buildRouteUrl(adminBranchEditRoute, { pathParams: { branchId } }));
        }
    }

    navigateToNewBranch() {
        if (this.facilityIdFromUrl) {
            this.navigate(buildRouteUrl(adminFacilityBranchCreateRoute, { pathParams: { facilityId: this.facilityId } }));
        } else {
            this.navigate(adminBranchCreateRoute);
        }
    }
    //#endregion
}
//#endregion
