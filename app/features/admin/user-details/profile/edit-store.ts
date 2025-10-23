import { makeObservable, observable } from "mobx";
import type { UpsertUserStore } from "../../upsert-user/store";
import type { UserDetailsProfileStore } from "./store";

export class EditUserProfileStore {

    profileStore: UserDetailsProfileStore;
    upsertUserStore: UpsertUserStore;
    showConfirmExitEditModal: boolean = false;

    constructor({ profileStore, upsertUserStore }: { profileStore: UserDetailsProfileStore; upsertUserStore: UpsertUserStore }) {
        this.profileStore = profileStore;
        this.upsertUserStore = upsertUserStore;
        makeObservable(this, {
            showConfirmExitEditModal: observable,
        });
    }

    async save() {
        const userId = await this.upsertUserStore.saveUserDetails();
        if (userId) {
            this.profileStore.exitEditMode();
        }
    }

    exitEditMode(): void {
        this.showConfirmExitEditModal = true;
    }

    confirmExitEditMode(): void {
        this.profileStore.exitEditMode();
    }
}