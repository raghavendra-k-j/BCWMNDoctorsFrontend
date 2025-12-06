import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { QueryDoctorAvailabilityReq, QueryDoctorAvailabilityRes } from "@/domain/availability/models/query-doctor-availability-models";
import { deleteDoctorAvailability, queryDoctorAvailabilities } from "@/domain/availability/services/doctor-availability-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { debounce } from "@/features/shared/utils/debounce";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

type DoctorAvailabilityStoreParams = {
    staffId: StaffId;
};

export class DoctorAvailabilityStore {
    staffId: StaffId;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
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
            currentPage: observable,
            pageSize: observable,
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
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadAvailabilityList() });
    }

    get res(): QueryDoctorAvailabilityRes {
        return this.availabilityListState.value!;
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
        this.loadAvailabilityList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadAvailabilityList();
    }

    async loadAvailabilityList() {
        try {
            runInAction(() => {
                this.availabilityListState = DataState.loading();
            });
            const req = new QueryDoctorAvailabilityReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryDoctorAvailabilities(Object.assign({ doctorId: String(this.staffId) }, req))).getOrThrow();

            runInAction(() => {
                this.availabilityListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Failed to load doctor availability list", error);
            const appError = AppError.fromAny(error);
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

    async deleteAvailability(id: number) {
        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });
            await deleteDoctorAvailability(id).then(res => res.getOrThrow());
            toast.success("Availability deleted successfully");
            this.closeDeleteConfirmation();
            this.loadAvailabilityList();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            logger.error("Failed to delete doctor availability", error);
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