import { AppError } from "@/core/error/app-error";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { getStaffDetailsById } from "@/domain/usermgmt/services/staffs-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

export class AdminUserDetailsStore {

    userId: StaffId;
    userDetailState: DataState<StaffDetails> = DataState.init();

    constructor({ userId }: { userId: StaffId }) {
        this.userId = userId;
        makeObservable(this, {
            userDetailState: observable.ref,
        });
    }

    get userDetails(): StaffDetails {
        return this.userDetailState.value!;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userDetailState = DataState.loading();
            });

            const result = (await getStaffDetailsById(this.userId)).getOrThrow();

            runInAction(() => {
                this.userDetailState = DataState.data(result);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userDetailState = DataState.error(appError);
            });
        }
    }

    updateUserDetails(userDetails: StaffDetails) {
        runInAction(() => {
            this.userDetailState = DataState.data(userDetails);
        });
    }
}