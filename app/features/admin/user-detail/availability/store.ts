import { AppError } from "@/core/error/app-error";
import type { UserId } from "@/domain/common/types/user-id";
import { DayOfWeek } from "@/domain/usermgmt/models/availability-models";
import {
    QueryAvailabilityReq,
    QueryAvailabilityRes,
} from "@/domain/usermgmt/models/query-availability-models";
import {
    QueryNonWorkingDaysReq,
    QueryNonWorkingDaysRes,
    type NonWorkingDayId,
} from "@/domain/usermgmt/models/non-working-day-models";
import {
    queryAvailability,
    queryNonWorkingDays,
} from "@/domain/availability/services/availability-service";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { AdminUserDetailStore } from "../store";

export class UserAvailabilityStore {
    parentStore: AdminUserDetailStore;

    // Availability
    availabilityState: DataState<QueryAvailabilityRes> = DataState.init();
    availabilityDayFilter: DayOfWeek | null = null;
    availabilityStatusFilter: boolean | null = null;
    availabilityCurrentPage: number = 1;
    availabilityPageSize: number = 10;

    // Non-working days
    nonWorkingDaysState: DataState<QueryNonWorkingDaysRes> = DataState.init();
    nonWorkingDaysCurrentPage: number = 1;
    nonWorkingDaysPageSize: number = 10;

    // Unavailability drawer state
    isUnavailabilityDrawerOpen: boolean = false;
    unavailabilityId: NonWorkingDayId | null = null;

    constructor({ parentStore }: { parentStore: AdminUserDetailStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            availabilityState: observable.ref,
            availabilityDayFilter: observable.ref,
            availabilityStatusFilter: observable.ref,
            availabilityCurrentPage: observable,
            availabilityPageSize: observable,
            nonWorkingDaysState: observable.ref,
            nonWorkingDaysCurrentPage: observable,
            nonWorkingDaysPageSize: observable,
            isUnavailabilityDrawerOpen: observable,
            userId: computed,
            availabilityItems: computed,
            availabilityPageInfo: computed,
            nonWorkingDaysItems: computed,
            nonWorkingDaysPageInfo: computed,
            changeAvailabilityDayFilter: action,
            changeAvailabilityStatusFilter: action,
            changeAvailabilityPage: action,
            changeAvailabilityPageSize: action,
            changeNonWorkingDaysPage: action,
            changeNonWorkingDaysPageSize: action,
            loadAvailability: action,
            loadNonWorkingDays: action,
            openUnavailabilityDrawer: action,
            closeUnavailabilityDrawer: action,
        });

        // Load data initially
        this.loadAvailability();
        this.loadNonWorkingDays();
    }

    get userId(): UserId {
        return this.parentStore.userId;
    }

    get availabilityItems() {
        if (!this.availabilityState.isLoaded) return [];
        return this.availabilityState.value.items;
    }

    get availabilityPageInfo() {
        if (!this.availabilityState.isLoaded) return null;
        return this.availabilityState.value.pageInfo;
    }

    get nonWorkingDaysItems() {
        if (!this.nonWorkingDaysState.isLoaded) return [];
        return this.nonWorkingDaysState.value.items;
    }

    get nonWorkingDaysPageInfo() {
        if (!this.nonWorkingDaysState.isLoaded) return null;
        return this.nonWorkingDaysState.value.pageInfo;
    }

    // Availability actions
    changeAvailabilityDayFilter(day: DayOfWeek | null) {
        this.availabilityDayFilter = day;
        this.availabilityCurrentPage = 1;
        this.loadAvailability();
    }

    changeAvailabilityStatusFilter(status: boolean | null) {
        this.availabilityStatusFilter = status;
        this.availabilityCurrentPage = 1;
        this.loadAvailability();
    }

    changeAvailabilityPage(page: number) {
        this.availabilityCurrentPage = page;
        this.loadAvailability();
    }

    changeAvailabilityPageSize(pageSize: number) {
        this.availabilityPageSize = pageSize;
        this.availabilityCurrentPage = 1;
        this.loadAvailability();
    }

    async loadAvailability() {
        try {
            runInAction(() => {
                this.availabilityState = DataState.loading();
            });

            const req = new QueryAvailabilityReq({
                userId: this.userId,
                page: this.availabilityCurrentPage,
                pageSize: this.availabilityPageSize,
                dayOfWeek: this.availabilityDayFilter,
                isActive: this.availabilityStatusFilter,
            });

            const res = (await queryAvailability(req)).getOrThrow();

            runInAction(() => {
                this.availabilityState = DataState.data(res);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.availabilityState = DataState.error(appError);
            });
        }
    }

    // Non-working days actions
    changeNonWorkingDaysPage(page: number) {
        this.nonWorkingDaysCurrentPage = page;
        this.loadNonWorkingDays();
    }

    changeNonWorkingDaysPageSize(pageSize: number) {
        this.nonWorkingDaysPageSize = pageSize;
        this.nonWorkingDaysCurrentPage = 1;
        this.loadNonWorkingDays();
    }

    async loadNonWorkingDays() {
        try {
            runInAction(() => {
                this.nonWorkingDaysState = DataState.loading();
            });

            const req = new QueryNonWorkingDaysReq({
                userId: this.userId,
                page: this.nonWorkingDaysCurrentPage,
                pageSize: this.nonWorkingDaysPageSize,
                type: null,
                fromDate: null,
                toDate: null,
            });

            const res = (await queryNonWorkingDays(req)).getOrThrow();

            runInAction(() => {
                this.nonWorkingDaysState = DataState.data(res);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.nonWorkingDaysState = DataState.error(appError);
            });
        }
    }

    onClickEdit(id: NonWorkingDayId) {
        this.openUnavailabilityDrawer(id);
    }

    onClickDelete(id: NonWorkingDayId) {
        console.log("Delete user unavailability clicked for id:", id);
    }

    openUnavailabilityDrawer(id: NonWorkingDayId | null = null) {
        this.unavailabilityId = id;
        this.isUnavailabilityDrawerOpen = true;
    }

    closeUnavailabilityDrawer() {
        this.isUnavailabilityDrawerOpen = false;
        this.unavailabilityId = null;
    }
}
