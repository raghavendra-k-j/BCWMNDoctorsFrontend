import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import type { QueryBranchesReq } from "@/domain/facilitymgmt/models/branch-models";
import { deactivateBranch, queryBranches } from "@/domain/facilitymgmt/services/branch-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { canCreateBranch, canDeactivateBranch, canEditBranch } from "@/features/shared/permissions/common-permissions";
import { adminBranchCreateRoute, adminBranchEditRoute, adminFacilityBranchCreateRoute, adminFacilityBranchEditRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//#region Context and Hooks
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
export type BranchListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    facilityId: string;
    isFromFacilityContext: boolean;
};
//#endregion

//#region Store
export class BranchListStore {
    readonly t: TFunction;
    readonly navigate: NavigateFunction;
    readonly sessionStore: SessionStore;
    readonly facilityId: string;
    readonly isFromFacilityContext: boolean;

    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    isActiveFilter: boolean | null = true;
    deactivatingBranch: BranchListItem | null = null;

    branchesListState: DataState<PagedRes<BranchListItem>> = DataState.init();

    private debounceLoadBranches: () => void;

    constructor({ t, navigate, sessionStore, facilityId, isFromFacilityContext }: BranchListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.facilityId = facilityId;
        this.isFromFacilityContext = isFromFacilityContext;

        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            isActiveFilter: observable,
            deactivatingBranch: observable.ref,
            branchesListState: observable.ref,

            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,
            changeActiveStatus: action,
            setDeactivatingBranch: action,

            hasSearchOrFilters: computed,
            totalItems: computed,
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

    //#region Getters
    get actor() {
        return this.sessionStore.adminUser;
    }

    get canCreateBranch() {
        return canCreateBranch(this.actor.sessionRole);
    }

    get canEditBranch() {
        return canEditBranch(this.actor.sessionRole);
    }

    get canDeactivateBranch() {
        return canDeactivateBranch(this.actor.sessionRole);
    }

    get branchListStateValue() {
        return this.branchesListState.value!;
    }

    get totalItems() {
        if (this.branchesListState.isLoaded) {
            return this.branchesListState.value.totalElements;
        }
        return 0;
    }

    get hasSearchOrFilters() {
        return !!this.searchQuery || this.isActiveFilter !== null;
    }
    //#endregion

    //#region Search, Pagination, Filters
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        runInAction(() => {
            callback();
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        if (useDebounce) {
            this.debounceLoadBranches();
        } else {
            this.loadBranches();
        }
    }

    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
        }, true);
    }

    changePageNumber(pageNumber: number) {
        runInAction(() => {
            this.currentPage = pageNumber;
        });
        this.loadBranches();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => {
            this.pageSize = pageSize;
        });
    }

    changeActiveStatus(isActive: boolean | null) {
        this.resetPageAndLoad(() => {
            this.isActiveFilter = isActive;
        });
    }
    //#endregion

    //#region Data Loading
    async loadBranches() {
        try {
            runInAction(() => {
                this.branchesListState = DataState.loading();
            });
            const req: QueryBranchesReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                isActive: this.isActiveFilter ?? undefined,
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

    resetAndLoadBranches() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadBranches();
    }
    //#endregion

    //#region Branch Operations
    setDeactivatingBranch(branch: BranchListItem | null) {
        runInAction(() => {
            this.deactivatingBranch = branch;
        });
    }

    async deactivateBranch(branchId: string, reason: string): Promise<ResEither<AppError, void>> {
        try {
            await deactivateBranch(this.facilityId, branchId, { reason });
            return ResEither.data(undefined);
        }
        catch (error) {
            logger.error("Error deactivating branch:", error);
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
    //#endregion

    //#region Navigation
    navigateToBranchEdit(branchId: string) {
        if (this.isFromFacilityContext) {
            this.navigate(buildRouteUrl(adminFacilityBranchEditRoute, { pathParams: { facilityId: this.facilityId, branchId } }));
        } else {
            this.navigate(buildRouteUrl(adminBranchEditRoute, { pathParams: { branchId } }));
        }
    }

    navigateToNewBranch() {
        if (this.isFromFacilityContext) {
            this.navigate(buildRouteUrl(adminFacilityBranchCreateRoute, { pathParams: { facilityId: this.facilityId } }));
        } else {
            this.navigate(adminBranchCreateRoute);
        }
    }
    //#endregion
}
//#endregion

