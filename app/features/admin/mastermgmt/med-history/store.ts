import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { DeactivateEntityReqSchema } from "@/domain/common/models/deactivate-entity-req";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { MedHistoryMasterListItem } from "@/domain/medical-history/models/med-history-master";
import type { QueryMedHistoryReq } from "@/domain/medical-history/models/med-history-master-upsert";
import {
    deactivateMedHistoryMaster,
    queryMedHistoryMasters,
} from "@/domain/medical-history/services/med-history-master-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const MedHistoryMasterListContext = createContext<MedHistoryMasterListStore | null>(null);
export const useMedHistoryMasterListStore = () => {
    const context = useContext(MedHistoryMasterListContext);
    if (!context) {
        throw new Error("useMedHistoryMasterListStore must be used within a MedHistoryMasterListContext.Provider");
    }
    return context;
};
//endregion

//region Types
export type MedHistoryMasterListStoreProps = {
    sessionStore: SessionStore;
    t: TFunction;
};
//endregion

//region Store
export class MedHistoryMasterListStore {
    // Props
    readonly sessionStore: SessionStore;
    readonly t: TFunction;

    // Search & Pagination
    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // Sorting
    categorySort: SortDirection | null = null;
    nameSort: SortDirection | null = null;
    displayOrderSort: SortDirection | null = null;
    displayDefaultSort: SortDirection | null = null;
    isActiveSort: SortDirection | null = null;
    createdAtSort: SortDirection = 'DESC';

    // Filters
    selectedCategories: string[] = [];
    selectedIsActive: boolean | null = null;
    selectedDisplayDefault: boolean | null = null;

    // Data State
    listState: DataState<PagedRes<MedHistoryMasterListItem>> = DataState.init();

    // Dialog State
    deactivatingItem: MedHistoryMasterListItem | null = null;

    // Upsert Modal State
    upsertModalOpen: boolean = false;
    editingItemId: string | null = null;

    private debouncedLoadList: DebouncedFn | null = null;

    constructor({ sessionStore, t }: MedHistoryMasterListStoreProps) {
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable(this, {
            // Search & Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,

            // Sorting
            categorySort: observable,
            nameSort: observable,
            displayOrderSort: observable,
            displayDefaultSort: observable,
            isActiveSort: observable,
            createdAtSort: observable,
            changeSort: action,
            clearAllSorts: action,

            // Filters
            selectedCategories: observable,
            selectedIsActive: observable,
            selectedDisplayDefault: observable,
            setFilters: action,
            clearFilters: action,

            // Data State
            listState: observable.ref,

            // Dialog State
            deactivatingItem: observable.ref,

            // Upsert Modal State
            upsertModalOpen: observable,
            editingItemId: observable,
        });
    }

    //region Lifecycle
    mount() {
        this.debouncedLoadList = debounce({ callback: () => this.loadList() });
        if (this.listState.isInit) {
            this.loadList();
        }
    }

    unmount() {
        this.debouncedLoadList?.cancel();
    }
    //endregion

    //region Computed
    get actor() {
        return this.sessionStore.adminUser;
    }

    get listData() {
        return this.listState.value!;
    }

    get hasSearch(): boolean {
        return this.searchQuery.trim() !== '';
    }
    //endregion

    //region Actions
    changeSearchQuery(query: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = query;
        }, true);
    }

    setFilters(categories: string[], isActive: boolean | null, displayDefault: boolean | null) {
        runInAction(() => {
            this.selectedCategories = categories;
            this.selectedIsActive = isActive;
            this.selectedDisplayDefault = displayDefault;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadList();
    }

    clearFilters() {
        runInAction(() => {
            this.selectedCategories = [];
            this.selectedIsActive = null;
            this.selectedDisplayDefault = null;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadList();
    }

    get hasActiveFilters(): boolean {
        return this.selectedCategories.length > 0 || this.selectedIsActive !== null || this.selectedDisplayDefault !== null;
    }

    clearAllSorts() {
        this.categorySort = null;
        this.nameSort = null;
        this.displayOrderSort = null;
        this.displayDefaultSort = null;
        this.isActiveSort = null;
    }

    changeSort(field: 'category' | 'name' | 'displayOrder' | 'displayDefault' | 'isActive' | 'createdAt', direction: SortDirection | null) {
        if (field === 'createdAt') {
            // createdAt can't be cleared, always has a direction
            this.createdAtSort = direction ?? 'DESC';
        } else {
            this.clearAllSorts();
            if (field === 'category') {
                this.categorySort = direction;
            } else if (field === 'name') {
                this.nameSort = direction;
            } else if (field === 'displayOrder') {
                this.displayOrderSort = direction;
            } else if (field === 'displayDefault') {
                this.displayDefaultSort = direction;
            } else if (field === 'isActive') {
                this.isActiveSort = direction;
            }
        }
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadList();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => {
            this.pageSize = pageSize;
        });
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadList();
    }

    setDeactivatingItem(item: MedHistoryMasterListItem | null) {
        runInAction(() => {
            this.deactivatingItem = item;
        });
    }

    async deactivateItem(id: string, reason: string): Promise<ResEither<AppError, void>> {
        try {
            const req = DeactivateEntityReqSchema.parse({ reason });
            await deactivateMedHistoryMaster(id, req);
            return ResEither.data(undefined);
        } catch (error) {
            logger.error("Error deactivating medical history master", error);
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }

    async loadList() {
        try {
            runInAction(() => {
                this.listState = DataState.loading();
            });
            const req: QueryMedHistoryReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                categories: this.selectedCategories.length > 0 ? this.selectedCategories : undefined,
                isActive: this.selectedIsActive ?? undefined,
                displayDefault: this.selectedDisplayDefault ?? undefined,
            };
            if (this.searchQuery.trim()) {
                req.searchQuery = this.searchQuery.trim();
            }

            // Build sort criteria
            const sortCriteria: { field: string; direction: 'ASC' | 'DESC' }[] = [];
            if (this.categorySort) {
                sortCriteria.push({ field: 'category', direction: this.categorySort });
            }
            if (this.nameSort) {
                sortCriteria.push({ field: 'name', direction: this.nameSort });
            }
            if (this.displayOrderSort) {
                sortCriteria.push({ field: 'displayOrder', direction: this.displayOrderSort });
            }
            if (this.displayDefaultSort) {
                sortCriteria.push({ field: 'displayDefault', direction: this.displayDefaultSort });
            }
            if (this.isActiveSort) {
                sortCriteria.push({ field: 'isActive', direction: this.isActiveSort });
            }
            sortCriteria.push({ field: 'createdAt', direction: this.createdAtSort });

            req.sortCriteria = sortCriteria.length > 0 ? sortCriteria : null;

            const result = (await queryMedHistoryMasters(req)).getOrThrow();
            runInAction(() => {
                this.listState = DataState.data(result);
            });
        } catch (error) {
            logger.error("Failed to load medical history master list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.listState = DataState.error(appError);
            });
        }
    }

    async resetAndLoadList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            // Reset sorts to defaults
            this.categorySort = null;
            this.nameSort = null;
            this.displayOrderSort = null;
            this.displayDefaultSort = null;
            this.isActiveSort = null;
            this.createdAtSort = 'DESC';
            // Reset filters
            this.selectedCategories = [];
            this.selectedIsActive = null;
            this.selectedDisplayDefault = null;
        });
        await this.loadList();
    }

    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        runInAction(() => {
            callback();
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        if (useDebounce) {
            this.debouncedLoadList?.();
        } else {
            this.loadList();
        }
    }


    //region Upsert Modal
    openCreateModal() {
        runInAction(() => {
            this.editingItemId = null;
            this.upsertModalOpen = true;
        });
    }

    openEditModal(item: MedHistoryMasterListItem) {
        runInAction(() => {
            this.editingItemId = item.medHistoryMasterId;
            this.upsertModalOpen = true;
        });
    }

    closeUpsertModal() {
        runInAction(() => {
            this.upsertModalOpen = false;
            this.editingItemId = null;
        });
    }

    onUpsertSaved() {
        this.closeUpsertModal();
        this.loadList();
    }
    //endregion
    //endregion
}
//endregion
