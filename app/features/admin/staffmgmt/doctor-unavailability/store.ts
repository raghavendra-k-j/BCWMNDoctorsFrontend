import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { logger } from "@/core/utils/logger";
import { QueryDoctorUnavailabilityNewReq, QueryDoctorUnavailabilityNewRes } from "@/domain/availability/models/query-doctor-unavailability-new-models";
import { deleteDoctorUnavailabilityNew, queryDoctorUnavailabilitiesNew } from "@/domain/availability/services/doctor-unavailability-new-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { debounce } from "@/features/shared/utils/debounce";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction, computed } from "mobx";
import { ClientSidePagination } from "@/features/shared/utils/pagination";
import type { DoctorUnavailabilityNew } from "@/domain/availability/models/doctor-unavailability-new";

type DoctorUnavailabilityStoreParams = {
    staffId: StaffId
};

type DeletingItem = {
    id: number;
    batchId: number;
};

export class DoctorUnavailabilityStore {
    staffId: StaffId;
    searchQuery: string = '';
    pagination = new ClientSidePagination<DoctorUnavailabilityNew>();
    unavailabilityListState: DataState<QueryDoctorUnavailabilityNewRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    unavailabilityBatchId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingItem: DeletingItem | null = null;  // Changed to store both id and batchId
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;

    constructor({ staffId }: DoctorUnavailabilityStoreParams) {
        this.staffId = staffId;
        makeObservable(this, {
            searchQuery: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,

            unavailabilityListState: observable.ref,

            isUpsertDrawerOpen: observable,
            unavailabilityBatchId: observable,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,

            isDeleteConfirmationOpen: observable,
            deletingItem: observable,
            isDeleteInProgress: observable,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,

            items: computed,
            currentPage: computed,
            pageSize: computed,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadUnavailabilityList() });
    }

    get res(): QueryDoctorUnavailabilityNewRes {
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

    // For backward compatibility with the component
    get deletingUnavailabilityId(): number | null {
        return this.deletingItem?.id ?? null;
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

    async loadUnavailabilityList() {
        try {
            runInAction(() => {
                this.unavailabilityListState = DataState.loading();
            });
            const req = new QueryDoctorUnavailabilityNewReq({
                userId: this.staffId,
                page: 1,
                pageSize: 1000, // Fetch a large number for client side pagination
                searchQuery: this.searchQuery,
            });
            const res = (await queryDoctorUnavailabilitiesNew({
                doctorId: String(this.staffId),
                ...req
            })).getOrThrow();
            runInAction(() => {
                this.unavailabilityListState = DataState.data(res);
                this.pagination.setItems(res.items);
                // Apply current search filter
                this.changeSearchQuery(this.searchQuery);
            });
        }
        catch (error) {
            logger.error("Failed to load doctor unavailability list", error);
            const appError = parseApiError(error);
            runInAction(() => {
                this.unavailabilityListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(batchId: number) {
        if (this.unavailabilityListState.isLoaded) {
            const item = this.res.items.find(i => i.batchId === batchId);
            if (item) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const endDateOnly = new Date(item.endDate);
                endDateOnly.setHours(0, 0, 0, 0);

                if (endDateOnly < today) {
                    toast.error("Holiday has already ended and cannot be edited.");
                    return;
                }
            }
        }
        this.openUpsertDrawer(batchId);
    }

    onClickDelete(id: number, batchId: number) {
        this.openDeleteConfirmation(id, batchId);
    }

    openDeleteConfirmation(id: number, batchId: number) {
        this.deletingItem = { id, batchId };
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingItem = null;
    }

    openUpsertDrawer(batchId: number | null = null) {
        this.unavailabilityBatchId = batchId;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.unavailabilityBatchId = null;
    }

    async deleteUnavailability(id: number) {
        if (!this.deletingItem) {
            logger.error("Attempted to delete without deletingItem set");
            return;
        }

        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });

            await deleteDoctorUnavailabilityNew(
                String(this.staffId),
                this.deletingItem.batchId
            );

            toast.success("Unavailability deleted successfully");
            this.closeDeleteConfirmation();
            await this.loadUnavailabilityList();
        }
        catch (error) {
            logger.error("Failed to delete doctor unavailability", error);
            const appError = parseApiError(error);
            toast.error(appError.message, {
                description: appError.description,
            });
        }
        finally {
            runInAction(() => {
                this.isDeleteInProgress = false;
            });
        }
    }
}
