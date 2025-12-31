import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { queryMedicalHistoryMaster, deleteMedicalHistoryMaster } from "@/domain/admin/medical-history-master/services";
import type { QueryMedicalHistoryMasterRes, MedicalHistoryMasterItem } from "@/domain/admin/medical-history-master/models";
import { debounce } from "@/features/shared/utils/debounce";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

export class MedicalHistoryStore {
    searchQuery: string = '';
    selectedCategory: string = 'All';
    selectedStatus: 'Active' | 'Inactive' | 'All' = 'All';
    currentPage: number = 1;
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
            selectedCategory: observable,
            selectedStatus: observable,
            currentPage: observable,
            pageSize: observable,
            listState: observable.ref,
            isUpsertDrawerOpen: observable,
            upsertItemId: observable,
            isDeleteConfirmationOpen: observable,
            deletingItemId: observable,
            isDeleteInProgress: observable,

            changeSearchQuery: action,
            changeCategory: action,
            changeStatus: action,
            updateFiltersWithoutLoad: action,
            applyFilters: action,
            changePageSize: action,
            changePage: action,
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
        this.currentPage = 1;
        this.debouncedLoadList();
    }

    changeCategory(category: string) {
        this.selectedCategory = category;
        this.currentPage = 1;
        this.loadList();
    }

    changeStatus(status: 'Active' | 'Inactive' | 'All') {
        this.selectedStatus = status;
        this.currentPage = 1;
        this.loadList();
    }

    updateFiltersWithoutLoad(filters: { category?: string; status?: 'Active' | 'Inactive' | 'All' }) {
        if (filters.category !== undefined) this.selectedCategory = filters.category;
        if (filters.status !== undefined) this.selectedStatus = filters.status;
    }

    applyFilters() {
        this.currentPage = 1;
        this.loadList();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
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
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                category: this.selectedCategory,
                status: this.selectedStatus,
            })).getOrThrow();

            runInAction(() => {
                this.listState = DataState.data(res);
            });
        } catch (error) {
            logger.error("Failed to load medical history master list", error);
            const appError = AppError.fromAny(error);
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
            toast.success("Medical history item deleted successfully");
            this.closeDeleteConfirmation();
            this.loadList();
        } catch (error) {
            const appError = AppError.fromAny(error);
            logger.error("Failed to delete medical history item", error);
            toast.error(appError.message, {
                description: appError.description,
            });
        } finally {
            runInAction(() => {
                this.isDeleteInProgress = false;
            });
        }
    }
}
