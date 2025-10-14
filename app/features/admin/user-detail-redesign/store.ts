import { AppError } from "@/core/error/app-error";
import type { UserId } from "@/domain/common/types/user-id";
import type { UserDetail } from "@/domain/usermgmt/models/user-detail";
import { getUserDetailById } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

export class AdminUserDetailStore {

    userId: UserId;
    userState: DataState<UserDetail> = DataState.init();

    navigate?: NavigateFunction;

    constructor({ userId, navigate }: { userId: UserId; navigate?: NavigateFunction }) {
        this.userId = userId;
        this.navigate = navigate;
        makeObservable(this, {
            userState: observable.ref,
        });
    }

    get userDetail() {
        return this.userState.value!;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userState = DataState.loading();
            });
            const res = (await getUserDetailById({ userId: this.userId })).getOrThrow();
            runInAction(() => {
                this.userState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userState = DataState.error(appError);
            });
        }
    }

}
