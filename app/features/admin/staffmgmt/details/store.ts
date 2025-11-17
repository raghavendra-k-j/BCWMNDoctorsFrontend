import { toAppError } from "@/core/error/app-error-factory";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { getStaffDetailsById } from "@/domain/usermgmt/services/staffs-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { ProfileViewMode } from "./types";

export class StaffDetailsStore {

    staffId: string;
    sessionStore: SessionStore;
    staffDetailsState: DataState<StaffDetails> = DataState.init();
    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ staffId, sessionStore }: { staffId: string; sessionStore: SessionStore }) {
        this.staffId = staffId;
        this.sessionStore = sessionStore;
        makeObservable(this, {
            staffDetailsState: observable.ref,
            profileViewMode: observable,
            staffDetails: computed,
        });
    }

    get currentActor() {
        return this.sessionStore.adminUser;
    }

    get staffDetails(): StaffDetails {
        return this.staffDetailsState.value!;
    }

    //region Loading Staff Details
    async loadStaffDetails() {
        try {
            runInAction(() => {
                this.staffDetailsState = DataState.loading();
            });
            const result = (await getStaffDetailsById(this.staffId)).getOrThrow();
            this.updateStaffDetails(result);
        }
        catch (error) {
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
    //endregion

    //region Toggle Profile Modes
    enterEditMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.EDIT;
        });
    }

    enterViewMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.VIEW;
        });
    }

    toggleProfileMode() {
        runInAction(() => {
            if (this.profileViewMode === ProfileViewMode.VIEW) {
                this.profileViewMode = ProfileViewMode.EDIT;
            } else {
                this.profileViewMode = ProfileViewMode.VIEW;
            }
        });
    }
    //endregion

}
