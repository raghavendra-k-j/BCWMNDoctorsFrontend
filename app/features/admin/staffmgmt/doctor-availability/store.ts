import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import { QueryDoctorAvailabilityReq, QueryDoctorAvailabilityRes } from "@/domain/availability/models/query-doctor-availability-models";
import { queryDoctorAvailabilities } from "@/domain/availability/services/doctor-availability-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { debounce } from "@/features/shared/utils/debounce";
import { ClientSidePagination } from "@/features/shared/utils/pagination";
import { parseApiError } from "@/infra/api/api-error-utils";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";

type DoctorAvailabilityStoreParams = {
    staffId: StaffId;
};

export class DoctorAvailabilityStore {
    staffId: StaffId;
    searchQuery: string = '';
    pagination = new ClientSidePagination<DoctorAvailability>();
    availabilityListState: DataState<QueryDoctorAvailabilityRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    upsertAvailabilityId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingAvailabilityId: number | null = null;
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;

    constructor({ staffId }: DoctorAvailabilityStoreParams) {
        this.staffId = staffId;
        makeObservable(this, {
            searchQuery: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,

            availabilityListState: observable.ref,

            isUpsertDrawerOpen: observable,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,

            isDeleteConfirmationOpen: observable,
            deletingAvailabilityId: observable,
            isDeleteInProgress: observable,

            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,

            items: computed,
            currentPage: computed,
            pageSize: computed,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadAvailabilityList() });
    }

    get res(): QueryDoctorAvailabilityRes {
        return this.availabilityListState.value!;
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

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.pagination.setFilter((item) => {
            if (!query) return true;
            const q = query.toLowerCase();
            return item.daysOfWeek.some(d =>
                d.label.toLowerCase().includes(q) ||
                d.shortLabel.toLowerCase().includes(q)
            );
        });
    }

    changePageSize(pageSize: number) {
        this.pagination.changePageSize(pageSize);
    }

    changePage(page: number) {
        this.pagination.changePage(page);
    }

    async loadAvailabilityList() {
        try {
            runInAction(() => {
                this.availabilityListState = DataState.loading();
            });
            // We pass search query to satisfy the API model, but we'll filter on client too
            const req = new QueryDoctorAvailabilityReq({
                page: 1,
                pageSize: 1000, // Fetch a large number for client side pagination
                searchQuery: this.searchQuery,
            });
            const res = (await queryDoctorAvailabilities(Object.assign({ doctorId: String(this.staffId) }, req))).getOrThrow();

            runInAction(() => {
                this.availabilityListState = DataState.data(res);
                this.pagination.setItems(res.items);
                // Apply current search filter
                this.changeSearchQuery(this.searchQuery);
            });
        }
        catch (error) {
            logger.error("Failed to load doctor availability list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.availabilityListState = DataState.error(appError);
            });
        }
    }

    openDeleteConfirmation(id: number) {
        this.deletingAvailabilityId = id;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingAvailabilityId = null;
    }

    openUpsertDrawer(id: number | null = null) {
        this.upsertAvailabilityId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.upsertAvailabilityId = null;
    }
}
