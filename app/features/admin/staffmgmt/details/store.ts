import { toAppError } from "@/core/error/app-error-factory";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { getStaffDetailsById } from "@/domain/usermgmt/services/staffs-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { ProfileViewMode } from "./types";

export class StaffDetailsStore {

    staffId: number;
    staffDetailsState: DataState<StaffDetails> = DataState.init();
    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ staffId }: { staffId: number }) {
        this.staffId = staffId;
        makeObservable(this, {
            staffDetailsState: observable.ref,
            profileViewMode: observable,
        });
    }

    get staffDetails(): StaffDetails {
        return this.staffDetailsState.value!;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.staffDetailsState = DataState.loading();
            });
            const result = (await getStaffDetailsById(this.staffId)).getOrThrow();
            runInAction(() => {
                this.staffDetailsState = DataState.data(result);
            });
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


}
