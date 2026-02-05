import { AppError } from "@/core/error/app-error";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { queryFacilityUnavailabilities, deleteFacilityUnavailability } from "@/domain/availability/services/availability-service";
import { logger } from "@/core/utils/logger";
import { errorToast, successToast } from "@/ui/components/toast";
import type { TFunction } from "i18next";

export class FacilityUnavailabilityStore {
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    unavailabilityListState: DataState<QueryFacilityUnavailabilityRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    unavailabilityTransId: number | null = null;

    isDeleteConfirmationOpen: boolean = false;
    deletingTransId: number | null = null;
    isDeleteInProgress: boolean = false;

    private debouncedLoadList: () => void;
    private t: TFunction;

    constructor(t: TFunction) {
        this.t = t;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            unavailabilityListState: observable.ref,
            isUpsertDrawerOpen: observable,
            unavailabilityTransId: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,

            isDeleteConfirmationOpen: observable,
            deletingTransId: observable,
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

    onClickEdit(transId: number) {
        const item = this.items.find((i) => i.transId === transId);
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
            const appError = AppError.fromAny(error);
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