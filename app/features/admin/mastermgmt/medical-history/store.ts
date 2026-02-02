import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MedicalHistoryMasterItem, QueryMedicalHistoryMasterRes } from "@/domain/admin/medical-history-master/models";
import { deleteMedicalHistoryMaster, queryMedicalHistoryMaster, updateDisplayOrder } from "@/domain/admin/medical-history-master/services";
import { debounce } from "@/features/shared/utils/debounce";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";

export class MedicalHistoryStore {
    searchQuery: string = '';
    selectedCategories: string[] = [];
    selectedStatuses: ('Active' | 'Inactive')[] = [];
    currentPage: number = 0;
    pageSize: number = 10;
    listState: DataState<QueryMedicalHistoryMasterRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    upsertItemId: string | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingItemId: string | null = null;
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;

    constructor() {
        makeObservable(this, {
            searchQuery: observable,
            selectedCategories: observable,
            selectedStatuses: observable,
            currentPage: observable,
            pageSize: observable,
            listState: observable.ref,
            res: computed,
            items: computed,
            isUpsertDrawerOpen: observable,
            upsertItemId: observable,
            isDeleteConfirmationOpen: observable,
            deletingItemId: observable,
            isDeleteInProgress: observable,

            changeSearchQuery: action,
            changeCategories: action,
            changeStatuses: action,
            updateFiltersWithoutLoad: action,
            applyFilters: action,
            changePageSize: action,
            changePage: action,
            updateItemDisplayOrder: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadList() });
    }

    get res(): QueryMedicalHistoryMasterRes | null {
        return this.listState.value;
    }

    get items(): MedicalHistoryMasterItem[] {
        return this.res?.items ?? [];
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 0;
        this.debouncedLoadList();
    }

    changeCategories(categories: string[]) {
        this.selectedCategories = categories;
        this.currentPage = 0;
        this.loadList();
    }

    changeStatuses(statuses: ('Active' | 'Inactive')[]) {
        this.selectedStatuses = statuses;
        this.currentPage = 0;
        this.loadList();
    }

    updateFiltersWithoutLoad(filters: { categories?: string[]; statuses?: ('Active' | 'Inactive')[] }) {
        if (filters.categories !== undefined) this.selectedCategories = filters.categories;
        if (filters.statuses !== undefined) this.selectedStatuses = filters.statuses;
    }

    applyFilters() {
        this.currentPage = 0;
        this.loadList();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 0;
        this.loadList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadList();
    }

    async loadList() {
        try {
            runInAction(() => {
                this.listState = DataState.loading();
            });
            const res = (await queryMedicalHistoryMaster({
                page: this.currentPage + 1,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                categories: this.selectedCategories,
                statuses: this.selectedStatuses,
            })).getOrThrow();

            runInAction(() => {
                this.listState = DataState.data(res);
            });
        } catch (error) {
            logger.error("Failed to load medical history master list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.listState = DataState.error(appError);
            });
        }
    }

    openUpsertDrawer(id: string | null = null) {
        this.upsertItemId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.upsertItemId = null;
    }

    openDeleteConfirmation(id: string) {
        this.deletingItemId = id;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingItemId = null;
    }

    async deleteItem(id: string) {
        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });
            await deleteMedicalHistoryMaster(id).then(res => res.getOrThrow());
            successToast("Medical history item deleted successfully");
            this.closeDeleteConfirmation();
            this.loadList();
        } catch (error) {
            const appError = toAppError(error);
            logger.error("Failed to delete medical history item", error);
            errorToast(appError.message, {
                description: appError.description,
            });
        } finally {
            runInAction(() => {
                this.isDeleteInProgress = false;
            });
        }
    }

    async updateItemDisplayOrder(itemId: string, newOrder: number, category: string) {
        try {
            await updateDisplayOrder(itemId, newOrder, category).then(res => res.getOrThrow());
            successToast("Display order updated successfully");
            this.loadList();
        } catch (error) {
            const appError = toAppError(error);
            logger.error("Failed to update display order", error);
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }
}
