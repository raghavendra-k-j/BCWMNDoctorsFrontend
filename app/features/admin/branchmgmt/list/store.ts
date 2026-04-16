import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import type { QueryBranchesReq } from "@/domain/facilitymgmt/models/branch-models";
import { deactivateBranch, queryBranches } from "@/domain/facilitymgmt/services/branch-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { canCreateBranch, canDeactivateBranch, canEditBranch } from "@/features/shared/permissions";
import { adminBranchCreateRoute, adminBranchEditRoute, adminFacilityBranchCreateRoute, adminFacilityBranchEditRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

export type BranchListSortField = 'branchId' | 'name' | 'createdAt' | 'isActive';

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

    // Client-side sort state — only one field active at a time (single-sort model).
    // Applied in-memory on the currently-loaded page of branches.
    branchIdSort: SortDirection | null = null;
    nameSort: SortDirection | null = null;
    createdAtSort: SortDirection | null = null;
    isActiveSort: SortDirection | null = null;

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
            branchIdSort: observable,
            nameSort: observable,
            createdAtSort: observable,
            isActiveSort: observable,

            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,
            changeActiveStatus: action,
            changeSort: action,
            setDeactivatingBranch: action,

            hasSearchOrFilters: computed,
            totalItems: computed,
            sortedBranches: computed,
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

    get sortedBranches(): BranchListItem[] {
        const content = this.branchesListState.value?.content ?? [];
        if (this.branchIdSort) {
            const mult = this.branchIdSort === 'ASC' ? 1 : -1;
            // branchId is a string; use numeric compare when both are numeric, else localeCompare
            return [...content].sort((a, b) => {
                const aId = a.branchId ?? '';
                const bId = b.branchId ?? '';
                const aNum = Number(aId);
                const bNum = Number(bId);
                if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) {
                    return mult * (aNum - bNum);
                }
                return mult * aId.localeCompare(bId);
            });
        }
        if (this.nameSort) {
            const mult = this.nameSort === 'ASC' ? 1 : -1;
            return [...content].sort((a, b) => mult * (a.name ?? '').localeCompare(b.name ?? ''));
        }
        if (this.createdAtSort) {
            const mult = this.createdAtSort === 'ASC' ? 1 : -1;
            return [...content].sort((a, b) => {
                const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return mult * (aTime - bTime);
            });
        }
        if (this.isActiveSort) {
            const mult = this.isActiveSort === 'ASC' ? 1 : -1;
            return [...content].sort((a, b) => mult * ((a.isActive ? 1 : 0) - (b.isActive ? 1 : 0)));
        }
        return content;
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

    changeSort(field: BranchListSortField, direction: SortDirection | null) {
        // Single-sort model: clear every sort field first
        this.branchIdSort = null;
        this.nameSort = null;
        this.createdAtSort = null;
        this.isActiveSort = null;
        switch (field) {
            case 'branchId':
                this.branchIdSort = direction;
                break;
            case 'name':
                this.nameSort = direction;
                break;
            case 'createdAt':
                this.createdAtSort = direction;
                break;
            case 'isActive':
                this.isActiveSort = direction;
                break;
        }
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

