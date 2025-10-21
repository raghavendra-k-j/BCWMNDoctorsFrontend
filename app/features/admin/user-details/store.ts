import { AppError } from "@/core/error/app-error";
import type { UserId } from "@/domain/common/types/user-id";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { getUserDetailById } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

export class AdminUserDetailsStore {
    userId: UserId;
    userState: DataState<UserDetails> = DataState.init();
    editMode: boolean = false;

    constructor({ userId }: { userId: UserId }) {
        this.userId = userId;

        makeObservable(this, {
            userState: observable.ref,
            editMode: observable,
        });

        this.loadUserDetail();
    }

    get userDetail(): UserDetails | null {
        return this.userState.value || null;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userState = DataState.loading();
            });

            const result = (await getUserDetailById({ userId: this.userId })).getOrThrow();

            runInAction(() => {
                this.userState = DataState.data(result);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userState = DataState.error(appError);
            });
        }
    }

    enterEditMode() {
        runInAction(() => {
            this.editMode = true;
        });
    }

    exitEditMode() {
        runInAction(() => {
            this.editMode = false;
        });
    }
}