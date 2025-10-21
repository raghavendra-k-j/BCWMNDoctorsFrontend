import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { makeObservable, observable, runInAction } from "mobx";
import type { AdminUserDetailStore } from "../../store";

export class AdminUserProfileStore {
    parentStore: AdminUserDetailStore;
    isEditMode: boolean = false;

    constructor({ parentStore }: { parentStore: AdminUserDetailStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            isEditMode: observable,
        });
    }

    get userDetail(): UserDetails {
        return this.parentStore.userDetail!;
    }

    enterEditMode() {
        runInAction(() => {
            this.isEditMode = true;
        });
    }

    exitEditMode() {
        runInAction(() => {
            this.isEditMode = false;
        });
    }
}
