import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { getStaffDetailsById } from "@/domain/usermgmt/services/staffs-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { StaffListRouteType } from "../route-type";

//Code Review: COMPLETED
export class StaffDetailsStore {

    staffId: string;
    sessionStore: SessionStore;
    routeType: StaffListRouteType;
    t: TFunction;

    staffDetailsState: DataState<StaffDetails> = DataState.init();

    constructor({ staffId, sessionStore, routeType, t }: { staffId: string; sessionStore: SessionStore; routeType: StaffListRouteType; t: TFunction }) {
        this.staffId = staffId;
        this.sessionStore = sessionStore;
        this.routeType = routeType;
        this.t = t;
        makeObservable(this, {
            staffDetailsState: observable.ref,
            staffDetails: computed,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.staffDetailsState.isInit) {
            this.loadStaffDetails();
        }
    }

    unmount() {
    }
    //#endregion

    //#region Common Getters
    get actor() {
        return this.sessionStore.adminUser;
    }

    get staffDetails(): StaffDetails {
        return this.staffDetailsState.value!;
    }
    //#endregion

    //#region Loading Staff Details
    async loadStaffDetails() {
        try {
            runInAction(() => {
                this.staffDetailsState = DataState.loading();
            });
            const result = (await getStaffDetailsById(this.staffId)).getOrThrow();
            this.updateStaffDetails(result);
        }
        catch (error) {
            logger.error("Failed to load staff details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.staffDetailsState = DataState.error(appError);
            });
        }
    }

    updateStaffDetails(staffDetails: StaffDetails) {
        runInAction(() => {
            this.staffDetailsState = DataState.data(staffDetails);
        });
    }
    //#endregion

}
