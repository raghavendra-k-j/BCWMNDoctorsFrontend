import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { QueryDoctorUnavailabilityReq, QueryDoctorUnavailabilityRes } from "@/domain/availability/models/query-doctor-unavailability-models";
import { deleteDoctorUnavailability, queryDoctorUnavailabilities } from "@/domain/availability/services/doctor-availability-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { debounce } from "@/features/shared/utils/debounce";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

type DoctorUnavailabilityStoreParams = {
    userId: StaffId;
};

export class DoctorUnavailabilityStore {
    userId: StaffId;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    unavailabilityListState: DataState<QueryDoctorUnavailabilityRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    unavailabilityId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingUnavailabilityId: number | null = null;
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;

    constructor({ userId: doctorId }: DoctorUnavailabilityStoreParams) {
        this.userId = doctorId;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,

            unavailabilityListState: observable.ref,

            isUpsertDrawerOpen: observable,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,


            isDeleteConfirmationOpen: observable,
            deletingUnavailabilityId: observable,
            isDeleteInProgress: observable,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadUnavailabilityList() });
    }

    get res(): QueryDoctorUnavailabilityRes {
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
            const req: QueryDoctorUnavailabilityReq = new QueryDoctorUnavailabilityReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryDoctorUnavailabilities(req)).getOrThrow();
            runInAction(() => {
                this.unavailabilityListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Failed to load doctor unavailability list", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.unavailabilityListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(id: number) {
        this.openUpsertDrawer(id);
    }

    onClickDelete(id: number) {
        this.openDeleteConfirmation(id);
    }

    openDeleteConfirmation(id: number) {
        this.deletingUnavailabilityId = id;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingUnavailabilityId = null;
    }

    openUpsertDrawer(id: number | null = null) {
        this.unavailabilityId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.unavailabilityId = null;
    }

    async deleteUnavailability(id: number) {
        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });
            const res = (await deleteDoctorUnavailability(id)).getOrThrow();
            toast.success("Offline hours deleted successfully");
        }
        catch (error) {
            logger.error("Failed to delete doctor unavailability", error);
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

}
