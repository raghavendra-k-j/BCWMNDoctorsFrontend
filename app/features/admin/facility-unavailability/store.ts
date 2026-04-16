import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction, computed } from "mobx";
import { queryFacilityUnavailabilities, deleteFacilityUnavailability } from "@/domain/availability/services/availability-service";
import { logger } from "@/core/utils/logger";
import { errorToast, successToast } from "@/ui/components/toast";
import type { TFunction } from "i18next";
import { ClientSidePagination } from "@/features/shared/utils/pagination";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { toAppError } from "@/core/error/app-error-factory";
import type { SortDirection } from "@/domain/common/models/sort-criteria";

export type FacilityUnavailabilitySortField = 'startDate' | 'reason';

export class FacilityUnavailabilityStore {
    searchQuery: string = '';
    pagination = new ClientSidePagination<FacilityUnavailability>();
    unavailabilityListState: DataState<QueryFacilityUnavailabilityRes> = DataState.init();

    // Sort state — only one field active at a time (single-sort model)
    startDateSort: SortDirection | null = null;
    reasonSort: SortDirection | null = null;

    // Original unsorted items, kept so we can re-sort without re-fetching
    private _originalItems: FacilityUnavailability[] = [];

    isUpsertDrawerOpen: boolean = false;
    unavailabilityTransId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingTransId: number | null = null;
    isDeleteInProgress: boolean = false;

    private t: TFunction;

    constructor(t: TFunction) {
        this.t = t;
        makeObservable(this, {
            searchQuery: observable,
            unavailabilityListState: observable.ref,
            isUpsertDrawerOpen: observable,
            unavailabilityTransId: observable,
            startDateSort: observable,
            reasonSort: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            changeSort: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,

            isDeleteConfirmationOpen: observable,
            deletingTransId: observable,
            isDeleteInProgress: observable,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,

            items: computed,
            currentPage: computed,
            pageSize: computed,
            totalItems: computed,
        });
    }

    get res(): QueryFacilityUnavailabilityRes {
        return this.unavailabilityListState.value!;
    }

    get items() {
        return this.pagination.pagedItems;
    }

    get currentPage() {
        return this.pagination.currentPage;
    }

    get pageSize() {
        return this.pagination.pageSize;
    }

    get totalItems() {
        return this.pagination.totalItems;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.pagination.setFilter((item) => {
            if (!query) return true;
            return item.reason.toLowerCase().includes(query.toLowerCase());
        });
    }

    changePageSize(pageSize: number) {
        this.pagination.changePageSize(pageSize);
    }

    changePage(page: number) {
        this.pagination.changePage(page);
    }

    changeSort(field: FacilityUnavailabilitySortField, direction: SortDirection | null) {
        // Single-sort model: reset all sort fields first
        this.startDateSort = null;
        this.reasonSort = null;
        switch (field) {
            case 'startDate':
                this.startDateSort = direction;
                break;
            case 'reason':
                this.reasonSort = direction;
                break;
        }
        this.applySortToPagination();
    }

    private applySortToPagination() {
        const sorted = this.getSortedItems(this._originalItems);
        this.pagination.setItems(sorted);
        // Re-apply current search filter so the visible page remains consistent
        this.pagination.setFilter((item) => {
            if (!this.searchQuery) return true;
            return item.reason.toLowerCase().includes(this.searchQuery.toLowerCase());
        });
    }

    private getSortedItems(items: FacilityUnavailability[]): FacilityUnavailability[] {
        if (this.startDateSort) {
            const mult = this.startDateSort === 'ASC' ? 1 : -1;
            return [...items].sort((a, b) => mult * (a.startDate.getTime() - b.startDate.getTime()));
        }
        if (this.reasonSort) {
            const mult = this.reasonSort === 'ASC' ? 1 : -1;
            return [...items].sort((a, b) => mult * a.reason.localeCompare(b.reason));
        }
        return items;
    }

    async loadUnavailabilityList() {
        try {
            runInAction(() => {
                this.unavailabilityListState = DataState.loading();
            });
            const req: QueryFacilityUnavailabilityReq = new QueryFacilityUnavailabilityReq({
                page: 1,
                pageSize: 1000,
                searchQuery: '',
            });
            const res = (await queryFacilityUnavailabilities(req)).getOrThrow();
            runInAction(() => {
                this.unavailabilityListState = DataState.data(res);
                this._originalItems = res.items;
                // Apply sort (if any) before handing to pagination, then re-apply search filter
                this.applySortToPagination();
            });
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.unavailabilityListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(transId: number) {
        const item = this.res.items.find((i) => i.transId === transId);
        if (item) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const endDate = new Date(item.endDate);
            endDate.setHours(0, 0, 0, 0);

            if (endDate < today) {
                errorToast(this.t("facilityHolidayListPage.edit.notAllowedPast"));
                return;
            }
        }
        this.openUpsertDrawer(transId);
    }

    onClickDelete(transId: number) {
        this.openDeleteConfirmation(transId);
    }

    openDeleteConfirmation(transId: number) {
        this.deletingTransId = transId;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingTransId = null;
    }

    async deleteUnavailability(transId: number) {
        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });

            // Call the actual delete API
            const result = await deleteFacilityUnavailability(transId);

            if (result.isError()) {
                throw result.error;
            }

            successToast(this.t("facilityHolidayListPage.delete.success"));

            // Close the confirmation dialog
            this.closeDeleteConfirmation();

            // Reload the list after successful deletion
            await this.loadUnavailabilityList();
        }
        catch (error) {
            logger.error("Failed to delete facility unavailability", error);
            const appError = toAppError(error);
            errorToast(appError.message, {
                description: appError.description,
            });
        }
        finally {
            runInAction(() => {
                this.isDeleteInProgress = false;
            });
        }
    }

    openUpsertDrawer(transId: number | null = null) {
        this.unavailabilityTransId = transId;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.unavailabilityTransId = null;
    }
}