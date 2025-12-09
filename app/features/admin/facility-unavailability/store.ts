import { AppError } from "@/core/error/app-error";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { queryFacilityUnavailabilities, deleteFacilityUnavailability } from "@/domain/availability/services/availability-service";
import { logger } from "@/core/utils/logger";
import { toast } from "@/ui/components/toast";

export class FacilityUnavailabilityStore {
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    unavailabilityListState: DataState<QueryFacilityUnavailabilityRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    unavailabilityHolidayId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingHolidayId: number | null = null;
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;

    constructor() {
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            unavailabilityListState: observable.ref,
            isUpsertDrawerOpen: observable,
            unavailabilityHolidayId: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,

            isDeleteConfirmationOpen: observable,
            deletingHolidayId: observable,
            isDeleteInProgress: observable,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadUnavailabilityList() });
    }

    get res(): QueryFacilityUnavailabilityRes {
        return this.unavailabilityListState.value!;
    }

    get items() {
        return this.res.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadList();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadUnavailabilityList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadUnavailabilityList();
    }

    async loadUnavailabilityList() {
        try {
            runInAction(() => {
                this.unavailabilityListState = DataState.loading();
            });
            const req: QueryFacilityUnavailabilityReq = new QueryFacilityUnavailabilityReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryFacilityUnavailabilities(req)).getOrThrow();
            runInAction(() => {
                this.unavailabilityListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.unavailabilityListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(holidayId: number) {
        this.openUpsertDrawer(holidayId);
    }

    onClickDelete(holidayId: number) {
        this.openDeleteConfirmation(holidayId);
    }

    openDeleteConfirmation(holidayId: number) {
        this.deletingHolidayId = holidayId;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingHolidayId = null;
    }

    async deleteUnavailability(holidayId: number) {
        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });
            
            // Call the actual delete API
            const result = await deleteFacilityUnavailability(holidayId);
            
            if (result.isError()) {
                throw result.error;
            }
            
            toast.success("Offline hours deleted successfully");
            
            // Close the confirmation dialog
            this.closeDeleteConfirmation();
            
            // Reload the list after successful deletion
            await this.loadUnavailabilityList();
        }
        catch (error) {
            logger.error("Failed to delete facility unavailability", error);
            const appError = AppError.fromAny(error);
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

    openUpsertDrawer(holidayId: number | null = null) {
        this.unavailabilityHolidayId = holidayId;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.unavailabilityHolidayId = null;
    }
}