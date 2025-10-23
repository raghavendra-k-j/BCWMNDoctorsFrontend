import { AppError } from "@/core/error/app-error";
import type { UserId } from "@/domain/common/types/user-id";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { getUserDetailById } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

export class AdminUserDetailsStore {

    userId: UserId;
    userDetailState: DataState<UserDetails> = DataState.init();

    constructor({ userId }: { userId: UserId }) {
        this.userId = userId;
        makeObservable(this, {
            userDetailState: observable.ref,
        });
    }

    get userDetails(): UserDetails {
        return this.userDetailState.value!;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userDetailState = DataState.loading();
            });

            const result = (await getUserDetailById(this.userId)).getOrThrow();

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

    updateUserDetails(userDetails: UserDetails) {
        runInAction(() => {
            this.userDetailState = DataState.data(userDetails);
        });
    }
}