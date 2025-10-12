import { AppError } from "@/core/error/app-error";
import type { UserId } from "@/domain/common/types/user-id";
import type { UserDetail } from "@/domain/usermgmt/models/user-detail";
// import { getUserDetailById, queryUsers } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";



export class AdminUserDetailStore {

    userId: UserId;
    userState: DataState<UserDetail> = DataState.init();

    constructor({ userId }: { userId: UserId }) {
        this.userId = userId;
        makeObservable(this, {
            userState: observable.ref,
        });
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userState = DataState.loading();
            });
            // const res = (await getUserDetailById({ userId: this.userId })).getOrThrow();
            const res: any = null;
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